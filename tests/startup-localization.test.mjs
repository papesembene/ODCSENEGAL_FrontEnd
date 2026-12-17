import assert from "node:assert/strict"
import test from "node:test"
import { createTranslator } from "next-intl"
import { startupTextPairs } from "../messages/startups.js"
import { validateStartupPhone } from "../app/startups/candidature/shared-validation.js"
import { buildMultipartApplicationFormData } from "../app/startups/candidature/shared-form-utils.js"
import { formatStartupDate } from "../app/startups/date-label.js"

test("Startup English messages compile, including legacy accent-free labels and original regulation dates", () => {
  const copy = new Map(startupTextPairs)
  assert.equal(copy.get("Selectionnez votre role"), "Select your role")
  assert.equal(copy.get("Role dans le Startup"), "Your role in the startup")
  assert.match(copy.get("Règlement du Concours INNOV'OSS 2024"), /2024/)
  const messages = Object.fromEntries(startupTextPairs.map(([, value], index) => [`message${index}`, value]))
  const translate = createTranslator({ locale: "en", messages, onError: (error) => { throw error } })
  for (const key of Object.keys(messages)) assert.ok(translate(key).trim(), key)
})

test("Startup applications accept Gambian seven- and nine-digit phone numbers without changing other countries", () => {
  for (const value of ["7201234", "2201234", "830123456", "860123456", "870123456"]) {
    assert.equal(validateStartupPhone(value, "+220"), null, value)
  }
  for (const value of ["", "1234567", "72012345", "990123456", "8701234567"]) {
    assert.ok(validateStartupPhone(value, "+220"), value)
  }
  assert.equal(validateStartupPhone("771234567", "+221"), null)
  const form = buildMultipartApplicationFormData({ firstName: "Synthetic", phoneCountry: "+220", phone: "870123456",
    role: "Autre", raisedFunds: "Oui", region: "Dakar", cv: null, pitchDeck: null }, { program: "startup_lab" })
  assert.equal(form.get("fullPhone"), "+220870123456")
  assert.equal(form.get("role"), "Autre")
  assert.equal(form.get("raisedFunds"), "Oui")
  assert.equal(form.get("program"), "startup_lab")
})

test("Date display preserves day/month meaning and uses the selected language", () => {
  assert.equal(formatStartupDate("05/02/2023", "en"), "5 February 2023")
  assert.equal(formatStartupDate("05/02/2023", "fr"), "5 février 2023")
  assert.equal(formatStartupDate("29 mai 2023", "en"), "29 May 2023")
  assert.equal(formatStartupDate({ $date: "2023-05-29T12:00:00Z" }, "en"), "29 May 2023")
  assert.equal(formatStartupDate("31/02/2023", "en"), "31/02/2023")
  assert.equal(formatStartupDate("", "en"), "")
})
