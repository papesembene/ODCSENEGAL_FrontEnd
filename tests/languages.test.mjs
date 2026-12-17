import assert from "node:assert/strict"
import test from "node:test"
import { createTranslator } from "next-intl"
import { parse } from "@formatjs/icu-messageformat-parser"
import messages from "../messages/index.js"
import { DEFAULT_LOCALE, isFrenchOnlyPath, resolveLocale } from "../i18n/locales.js"
import defaults from "../data/training-defaults.js"
import { localizeTraining, localizeTrainingLevel } from "../lib/training-localization.js"
import { educationOptions } from "../app/odc/candidatures/education-options.js"
import { parseTrainingAgeRule } from "../lib/training-age-eligibility.js"
import { PUBLISHED_TRAINING_SOURCES } from "../data/training-published-copy.js"
import { PUBLISHED_TRAINING_TRANSLATIONS_EN } from "../data/training-published-translations.en.js"
import { adminExactTextKeys } from "../messages/admin.js"

test("FR and EN provide matching, valid message keys and reject an unsupported locale", () => {
  assert.equal(DEFAULT_LOCALE, "en")
  assert.equal(resolveLocale("en"), "en")
  assert.equal(resolveLocale("fr"), "fr", "An explicitly saved French choice is preserved")
  for (const value of [undefined, "", "de", "../en", "en<script>"]) assert.equal(resolveLocale(value), "en")
  assert.deepEqual(Object.keys(messages.fr).sort(), Object.keys(messages.en).sort())
  for (const namespace of Object.keys(messages.fr)) {
    assert.deepEqual(Object.keys(messages.fr[namespace]).sort(), Object.keys(messages.en[namespace]).sort())
    for (const locale of ["fr", "en"]) {
      const t = createTranslator({ locale, messages: messages[locale], namespace, onError: (error) => { throw error } })
      for (const key of Object.keys(messages[locale][namespace])) {
        const values = {}
        const collect = (nodes) => nodes.forEach((node) => {
          if (node.type === 1) values[node.value] ??= "Example"
          if ([2, 3, 4, 6].includes(node.type)) values[node.value] = node.type === 3 || node.type === 4 ? new Date("2026-01-01T12:00:00Z") : 1
          if (node.type === 5) values[node.value] = Object.keys(node.options).find((option) => option !== "other") || "other"
          if (node.options) Object.values(node.options).forEach((option) => collect(option.value))
          if (node.children) collect(node.children)
        })
        collect(parse(messages[locale][namespace][key]))
        const rendered = t(key, values)
        assert.equal(typeof rendered, "string", `${locale}:${namespace}.${key}`)
        assert.ok(rendered.trim(), `${locale}:${namespace}.${key} is not empty`)
      }
    }
  }
})

test("English course copy preserves identifiers and never mutates canonical admission rules", () => {
  const training = structuredClone(defaults[0])
  const original = structuredClone(training)
  const eligibility = parseTrainingAgeRule(training.level)
  const education = educationOptions(training)
  const english = localizeTraining(training, "en")
  assert.notEqual(english.title, training.title)
  assert.equal(english.code, training.code)
  assert.equal(english.value, training.value)
  assert.deepEqual(training, original)
  assert.deepEqual(parseTrainingAgeRule(training.level), eligibility)
  assert.deepEqual(educationOptions(training), education)
  assert.equal(localizeTraining(training, "fr"), training)
  assert.equal(localizeTrainingLevel("Troisième (avec ou sans BFEM)", "en"),
    "Troisième (final year of lower secondary school, with or without the BFEM)")
})

test("Admin translations preserve the capitalization of labels and count captions", () => {
  assert.equal(messages.en.Admin[adminExactTextKeys.Candidats], "Candidates")
  assert.equal(messages.en.Admin[adminExactTextKeys.candidats], "candidates")
})

test("Administration and account screens stay French without including public application routes", () => {
  for (const path of ["/astrodmin", "/astrodmin/competences", "/astrodmin/mes-entretiens", "/login", "/register", "/profile", "/profile/settings"]) {
    assert.equal(isFrenchOnlyPath(path), true, path)
  }
  for (const path of ["/", "/odc/candidatures", "/startups/candidature", "/test/synthetic", "/login-help", "/astrodmin-guide"]) {
    assert.equal(isFrenchOnlyPath(path), false, path)
  }
})

test("A changed course description keeps its source until a matching English translation is provided", () => {
  const training = { ...defaults[0], description: "Texte éditorial récemment modifié" }
  assert.equal(localizeTraining(training, "en").description, training.description)
  const translated = { ...training, translations: { en: { description: "Updated editorial description" } } }
  assert.equal(localizeTraining(translated, "en").description, "Updated editorial description")
})

test("All published course copies have English translations, including audiovisual under its historical code", () => {
  for (const [code, source] of Object.entries(PUBLISHED_TRAINING_SOURCES)) {
    const expected = PUBLISHED_TRAINING_TRANSLATIONS_EN[code]
    assert.ok(expected, code)
    const training = { ...structuredClone(source), code }
    const original = structuredClone(training)
    const english = localizeTraining(training, "en")
    for (const field of ["title", "description", "skills", "careers"]) assert.deepEqual(english[field], expected[field], `${code}.${field}`)
    assert.equal(english.skills.length, training.skills.length)
    assert.deepEqual(training, original)
  }
  const audiovisual = localizeTraining({ ...PUBLISHED_TRAINING_SOURCES["intelligence-artificielle"], code: "intelligence-artificielle" }, "en")
  assert.equal(audiovisual.title, "Audiovisual and Multimedia Production")
  assert.match(localizeTrainingLevel("Terminal (avec ou sans le BAC) / Agé de 18 à 30 ans", "en"), /with or without the Baccalauréat/)
})
