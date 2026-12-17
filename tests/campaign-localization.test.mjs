import assert from "node:assert/strict"
import test from "node:test"
import { applyCandidatureStatusToSlides } from "../lib/home-content-defaults.js"
import { formatCampaignDate } from "../lib/campaign-localization.js"

const slide = { slotKey: "candidature", title: "Appel à candidature", summary: "Annonce", linkUrl: "/odc/candidatures" }
const campaign = { title: "Appel à la  candidature", promotion: "Promotion 2027",
  startAt: "2026-11-09T00:00:00", endAt: "2026-12-08T23:59:59" }

test("A campaign uses complete FR/EN sentences and localized dates instead of partial string replacement", () => {
  const status = { isOpen: true, lifecycleStatus: "open", campaign }
  const original = structuredClone(status)
  const [french] = applyCandidatureStatusToSlides([slide], status, "fr")
  const [english] = applyCandidatureStatusToSlides([slide], status, "en")
  assert.equal(french.title, "Appel à candidatures | Promotion 2027")
  assert.equal(french.summary, "Du 09 novembre 2026 au 08 décembre 2026, les candidatures sont ouvertes.")
  assert.equal(english.title, "Call for applications | 2027 cohort")
  assert.equal(english.summary, "Applications are open from 9 November 2026 to 8 December 2026.")
  assert.equal(english.linkLabel, "Apply")
  assert.equal(english.linkUrl, french.linkUrl)
  assert.deepEqual(status, original)
})

test("English closed and upcoming campaigns remain closed to applications", () => {
  for (const lifecycleStatus of ["closed", "upcoming"]) {
    const [english] = applyCandidatureStatusToSlides([slide], { isOpen: false, lifecycleStatus, campaign }, "en")
    assert.equal(english.linkUrl, "/candidatures/fermees")
    assert.doesNotMatch(english.summary, /candidatures|novembre|décembre/)
    assert.match(english.summary, lifecycleStatus === "upcoming" ? /will open soon/ : /Applications are closed/)
  }
  const [notBoolean] = applyCandidatureStatusToSlides([slide], { isOpen: "true", campaign }, "en")
  assert.equal(notBoolean.linkUrl, "/candidatures/fermees")
})

test("Promotion years and date display use campaign values without inventing dates or altering custom copy", () => {
  const [english] = applyCandidatureStatusToSlides([slide], { isOpen: true, campaign: { ...campaign,
    promotion: "Promotion 2028", endAt: "invalid" } }, "en")
  assert.equal(english.title, "Call for applications | 2028 cohort")
  assert.equal(english.summary, "Applications are open.")
  const custom = { ...campaign, title: "Campagne spéciale", translations: { en: { title: "Special application campaign" } } }
  assert.equal(applyCandidatureStatusToSlides([slide], { isOpen: true, campaign: custom }, "en")[0].title,
    "Special application campaign | 2027 cohort")
  assert.equal(applyCandidatureStatusToSlides([slide], { isOpen: true, campaign: custom }, "fr")[0].title,
    "Campagne spéciale | Promotion 2027")
  assert.equal(formatCampaignDate("2026-11-09T01:00:00+02:00", "en"), "8 November 2026")
  assert.equal(formatCampaignDate("bad", "en"), "")
})
