import assert from "node:assert/strict"
import test from "node:test"
import { validateBirthDate, validateIdNumber, validatePhone } from "../app/odc/candidatures/validation.js"
import { countryCodes } from "../app/odc/candidatures/constants.js"
import { sanitizeFieldValue } from "../app/odc/candidatures/input-helpers.js"
import { candidaturePayload, changeCandidature, initialCandidature } from "../app/odc/candidatures/form-model.js"

const today = new Date(2026, 5, 25)

test("birth date validation rejects missing, impossible, and future dates", () => {
  assert.match(validateBirthDate("", today), /requise/)
  assert.match(validateBirthDate("2001-02-29", today), /valide/)
  assert.match(validateBirthDate("2026-06-26", today), /futur/)
})

test("birth date validation accepts real dates on or before today", () => {
  assert.equal(validateBirthDate("2000-02-29", today), null)
  assert.equal(validateBirthDate("2026-06-25", today), null)
})

test("Gambian phone numbers accept current nine-digit mobile numbers and seven-digit numbers", () => {
  const country = countryCodes.find((item) => item.abbr === "GM")
  assert.equal(country.code, "+220")
  for (const value of ["833123456", "866123456", "877123456", "9981234", "4399601", "7123456"]) {
    assert.equal(validatePhone(value, country), null, value)
  }
  for (const value of ["", "1234567", "71234567", "771234567", "8771234567", "83312a456"]) {
    assert.ok(validatePhone(value, country), value)
  }
  assert.match(validatePhone("71234567", country), /7 ou 9/)
})

test("the phone field keeps all Gambian digits and submits the +220 prefix", () => {
  const country = countryCodes.find((item) => item.abbr === "GM")
  const values = { ...initialCandidature(), phoneCountry: "GM", phone: "877123456" }
  assert.equal(sanitizeFieldValue({ name: "phone", value: "87 712 3456", selectedCountry: country }), "877123456")
  assert.equal(sanitizeFieldValue({ name: "phone", value: "998 1234", selectedCountry: country }), "9981234")
  assert.equal(candidaturePayload(values).phone, "+220 877123456")
  assert.equal(changeCandidature(values, "phoneCountry", "SN", []).phone, "")
})

test("Senegal keeps its existing nine-digit validation", () => {
  const country = countryCodes.find((item) => item.abbr === "SN")
  assert.equal(validatePhone("771234567", country), null)
  for (const value of ["9981234", "77123456", "7712345678", "171234567"]) assert.ok(validatePhone(value, country))
})

test("Gambian ID cards use their own number format while Senegalese CNI and passport checks stay unchanged", () => {
  for (const value of ["12345678901", "GM1234567", "123456789012"]) assert.equal(validateIdNumber(value, "gambia_national_id"), null)
  for (const value of ["", "A".repeat(33), "12 345", "AB-12", "AB<script>"]) assert.ok(validateIdNumber(value, "gambia_national_id"))
  assert.equal(validateIdNumber("1234567890123", "cni"), null)
  assert.equal(validateIdNumber("12345678901234", "cni"), null)
  assert.ok(validateIdNumber("12345678901", "cni"))
  assert.equal(validateIdNumber("AB123456", "passport"), null)
  assert.equal(validateIdNumber("AB1234567", "passport"), null)
  assert.ok(validateIdNumber("AB12345", "passport"))
  assert.ok(validateIdNumber("AB12345678", "passport"))
  assert.ok(validateIdNumber("AB<script>", "passport"))
  assert.ok(validateIdNumber("AB12 456", "passport"))
})

test("Gambian ID normalization is consistent with the submitted identity and does not change other entries", () => {
  const values = { ...initialCandidature(), idType: "passport", idNumber: "AB1234567", firstName: "Modou", email: "synthetic@example.org" }
  const changed = changeCandidature(values, "idType", "gambia_national_id", [])
  assert.equal(changed.idNumber, "")
  assert.equal(changed.firstName, "Modou")
  assert.equal(changed.email, "synthetic@example.org")
  const number = sanitizeFieldValue({ name: "idNumber", value: "gm 123-456", idType: "gambia_national_id" })
  assert.equal(number, "GM123456")
  assert.equal(candidaturePayload({ ...changed, idNumber: "gm123456" }).cni_or_passport_number, number)
  assert.equal(candidaturePayload({ ...changed, idNumber: number }).id_type, "gambia_national_id")
  assert.equal(values.idNumber, "AB1234567")
})
