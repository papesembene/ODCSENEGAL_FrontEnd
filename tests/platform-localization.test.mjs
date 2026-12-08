import assert from "node:assert/strict"
import test from "node:test"
import { localizedExamQuestion, translatePlatformText } from "../lib/platform-localization.js"

test("Public account and test messages use English while unknown user text stays unchanged", () => {
  assert.equal(translatePlatformText("Nom complet", "en"), "Full name")
  assert.equal(translatePlatformText("Veuillez d&apos;abord sélectionner un type de profil à l&apos;étape 1.", "en"), "Choose a profile type in step 1 first.")
  assert.equal(translatePlatformText("  My own text  ", "en"), "  My own text  ")
  assert.equal(translatePlatformText("Nom complet", "fr"), "Nom complet")
  assert.equal(translatePlatformText("Tentative de copie détectée (2 fois)", "en"), "Copy attempt detected (2 times)")
  assert.equal(translatePlatformText("3j 2h 1min 5s", "en"), "3d 2h 1min 5s")
})

test("An English exam question keeps the canonical answer positions and leaves source data untouched", () => {
  const question = {
    id: "question-1", type: "qcm_multiple", question: "Choisissez deux réponses", options: ["Premier", "Deuxième", "Troisième"],
    correctAnswers: [0, 2], score: 4,
    translations: { en: { question: "Choose two answers", options: ["First", "Second", "Third"] } },
  }
  const original = structuredClone(question)
  const displayed = localizedExamQuestion(question, "en")
  assert.equal(displayed.question, "Choose two answers")
  assert.deepEqual(displayed.options, ["First", "Second", "Third"])
  assert.deepEqual(displayed.correctAnswers, [0, 2])
  assert.equal(displayed.id, question.id)
  assert.equal(displayed.score, question.score)
  assert.deepEqual(question, original)
  assert.equal(localizedExamQuestion(question, "fr"), question)
})

test("Incomplete English QCM content falls back as one complete canonical question", () => {
  for (const options of [undefined, [], ["One"], ["One", ""], ["One", 2]]) {
    const question = { type: "qcm_simple", question: "Question française", options: ["Un", "Deux"], translations: { en: { question: "English prompt", options } } }
    assert.equal(localizedExamQuestion(question, "en"), question)
  }
  const missingPrompt = { type: "qcm_simple", question: "Question française", options: ["Un"], translations: { en: { options: ["One"] } } }
  assert.equal(localizedExamQuestion(missingPrompt, "en"), missingPrompt)
})

test("A translated free-text prompt needs no invented answer options", () => {
  const question = { type: "texte_libre", question: "Expliquez", translations: { en: { question: "Explain" } } }
  const displayed = localizedExamQuestion(question, "en")
  assert.equal(displayed.question, "Explain")
  assert.equal(displayed.options, undefined)
  assert.equal(question.question, "Expliquez")
})
