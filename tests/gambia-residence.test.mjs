import assert from "node:assert/strict"
import test from "node:test"
import defaults from "../data/training-defaults.js"
import { GAMBIA_RESIDENCE_LOCATIONS, RESIDENCE_LOCATIONS, RESIDENCE_LOCATIONS_BY_COUNTRY, residencesForSite, siteCountry } from "../data/residence-locations.js"
import { validateTrainingSites } from "../lib/training-eligibility.js"
import { candidatureErrors, candidaturePayload, changeCandidature, initialCandidature, phoneCountry } from "../app/odc/candidatures/form-model.js"

const sites = [
  { code: "dakar", name: "Dakar", status: "active", countryCode: "SN" },
  { code: "thies", name: "Thiès", status: "active", countryCode: "SN" },
  { code: "gambie", name: "Gambie", status: "active", countryCode: "GM" },
  { code: "campus-two", name: "Second campus", status: "active", countryCode: "GM" },
]
const trainings = [{ ...defaults.find((item) => item.code === "dev-data"), siteIds: sites.map((site) => site.code) }]
const today = new Date("2026-11-18T12:00:00Z")
const valid = { ...initialCandidature(), firstName: "Modou", lastName: "Jallow", email: "modou@example.org",
  phoneCountry: "GM", phone: "870123456", birthDate: "2000-01-01", birthPlace: "Banjul", gender: "male",
  idType: "passport", idNumber: "AB1234567", nationality: "Gambienne", region: "Kanifing", trainingSite: "gambie",
  formation: "dev-data", education: "bts", computer_skills: true, isWorking: false, isAvailable: true, acceptTerms: true }
const change = (values, name, value) => changeCandidature(values, name, value, trainings, RESIDENCE_LOCATIONS, sites, RESIDENCE_LOCATIONS_BY_COUNTRY)
const errors = (values) => candidatureErrors(values, trainings, {}, RESIDENCE_LOCATIONS, sites, today, RESIDENCE_LOCATIONS_BY_COUNTRY)

test("Gambian residence choices include all eight LGAs while historical Senegal choices stay intact", () => {
  assert.deepEqual(GAMBIA_RESIDENCE_LOCATIONS, ["Banjul", "Kanifing", "Brikama", "Mansakonko", "Kerewan", "Kuntaur", "Janjanbureh", "Basse"])
  assert.equal(RESIDENCE_LOCATIONS.length, 15)
  assert.ok(RESIDENCE_LOCATIONS.includes("Dakar"))
  assert.ok(RESIDENCE_LOCATIONS.includes("Diamniadio"))
  assert.ok(RESIDENCE_LOCATIONS.includes("Thiès"))
  assert.ok(!GAMBIA_RESIDENCE_LOCATIONS.includes("Dakar"))
  assert.equal(RESIDENCE_LOCATIONS_BY_COUNTRY.SN, RESIDENCE_LOCATIONS)
})

test("Explicit site country metadata wins and legacy Gambia names and aliases remain recognised", () => {
  for (const site of ["gambie", "ODC Gambia", { code: "campus", name: "The Gambia" }, { code: "campus", name: "Campus", aliases: ["GAMBIE"] }]) {
    assert.equal(siteCountry(site), "GM")
  }
  assert.equal(siteCountry({ code: "gambie", name: "Gambie", countryCode: "SN" }), "SN")
  assert.equal(siteCountry({ code: "campus", countryCode: "GM" }), "GM")
  assert.equal(siteCountry({ code: "dakar", name: "Dakar" }), "SN")
  assert.equal(siteCountry(undefined), "SN")
  assert.equal(siteCountry("gambian-example"), "SN", "Inference matches complete Gambie/Gambia tokens")
})

test("Country-specific catalogue choices override fallbacks without mixing countries or changing source arrays", () => {
  const metadata = { SN: ["Thiès"], GM: ["Banjul", "Kanifing"] }
  const before = structuredClone(metadata)
  assert.deepEqual(residencesForSite(sites[2], metadata, ["Dakar"]), ["Banjul", "Kanifing"])
  assert.deepEqual(residencesForSite(sites[0], metadata, ["Dakar"]), ["Thiès"])
  assert.deepEqual(residencesForSite(sites[2], {}, ["Dakar"]), GAMBIA_RESIDENCE_LOCATIONS)
  assert.deepEqual(residencesForSite(sites[0], {}, ["Dakar"]), ["Dakar"])
  assert.deepEqual(residencesForSite(sites[2], { GM: [] }), GAMBIA_RESIDENCE_LOCATIONS)
  assert.deepEqual(metadata, before)
})

test("Site metadata accepts Senegal and Gambia plus old sites without a country, rejecting unsupported country values", () => {
  const legacy = { code: "legacy", name: "Legacy", status: "active" }
  assert.deepEqual(validateTrainingSites([...sites, legacy]), [...sites, legacy])
  for (const countryCode of ["FR", "gm", "", null, 1]) {
    assert.throws(() => validateTrainingSites([{ ...sites[2], countryCode }]), /indisponibles/)
  }
})

test("Choosing a Gambia site defaults to +220 and clears stale Senegal residence and phone without losing identity", () => {
  const current = { ...valid, trainingSite: "dakar", phoneCountry: "SN", phone: "771234567", region: "Dakar" }
  const before = structuredClone(current)
  const changed = change(current, "trainingSite", "gambie")
  assert.equal(changed.phoneCountry, "GM")
  assert.equal(phoneCountry(changed).code, "+220")
  assert.equal(changed.phone, "")
  assert.equal(changed.region, "")
  assert.equal(changed.formation, current.formation)
  assert.equal(changed.email, current.email)
  assert.equal(changed.firstName, current.firstName)
  assert.deepEqual(current, before)
  assert.equal(change({ ...initialCandidature(), phone: "771234567" }, "trainingSite", "gambie").phoneCountry, "GM")
})

test("Changing sites within one country preserves valid contact values; changing country resets only country-scoped contact values", () => {
  const sameCountry = change(valid, "trainingSite", "campus-two")
  assert.equal(sameCountry.phoneCountry, "GM")
  assert.equal(sameCountry.phone, valid.phone)
  assert.equal(sameCountry.region, "Kanifing")
  const senegal = change(sameCountry, "trainingSite", "dakar")
  assert.equal(phoneCountry(senegal).code, "+221")
  assert.equal(senegal.phone, "")
  assert.equal(senegal.region, "")
  const betweenSenegalSites = change({ ...senegal, phone: "771234567", region: "Thiès" }, "trainingSite", "thies")
  assert.equal(betweenSenegalSites.phone, "771234567")
  assert.equal(betweenSenegalSites.region, "Thiès")
})

test("Gambian signup validates the selected site's residences while keeping international phone choice independent", () => {
  assert.deepEqual(errors(valid), {})
  assert.ok(errors({ ...valid, region: "Dakar" }).region)
  assert.ok(errors({ ...valid, trainingSite: "dakar" }).region)
  assert.deepEqual(errors({ ...valid, trainingSite: "dakar", region: "Dakar", phoneCountry: "SN", phone: "771234567" }), {})
  assert.deepEqual(errors({ ...valid, phoneCountry: "SN", phone: "771234567" }), {}, "A person in The Gambia may choose their actual international phone country")
  assert.equal(change(valid, "phoneCountry", "SN").phone, "")
  assert.ok(errors({ ...valid, phone: "123" }).phone)
  assert.equal(errors({ ...valid, phone: "7012345" }).phone, undefined, "Existing seven-digit Gambian numbers remain valid")
})

test("The English display flow retains canonical Gambian residence, site, nationality and +220 payload values", () => {
  const before = structuredClone(valid)
  const payload = candidaturePayload(valid)
  assert.equal(payload.training_site, "gambie")
  assert.equal(payload.region_of_residence, "Kanifing")
  assert.equal(payload.nationality, "Gambienne")
  assert.equal(payload.desired_training, "dev-data")
  assert.equal(payload.phone, "+220 870123456")
  assert.equal(payload.gender, "male")
  assert.equal(payload.education_level, "bts")
  assert.equal(payload.is_working, false)
  assert.deepEqual(valid, before)
})
