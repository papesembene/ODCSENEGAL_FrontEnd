import assert from "node:assert/strict"
import test from "node:test"
import { buildQuestionEditorState, buildQuestionPayload, validateQuestionBeforeSave } from "../app/astrodmin/competences/tests/helpers.js"
import { buildInterviewQuestionTranslation, localizeInterviewQuestion } from "../lib/interview-question-language.js"

const question = {
  question: "Quelle couleur ?", type: "qcm_simple", options: ["Rouge", "Bleu", "", ""], correctAnswer: 1,
  correctAnswers: [], score: 7, translations: { en: { question: "Which colour?", options: ["Red", "Blue", "", ""] } },
}

test("English online-test copy preserves canonical answer positions and score", () => {
  assert.equal(validateQuestionBeforeSave(question), null)
  const payload = buildQuestionPayload(question, 0)
  assert.deepEqual(payload.options, ["Rouge", "Bleu"])
  assert.deepEqual(payload.translations.en.options, ["Red", "Blue"])
  assert.equal(payload.correctAnswer, 1)
  assert.equal(payload.score, 7)
  assert.equal(payload.question, "Quelle couleur ?")
})

test("Incomplete English options are rejected before saving", () => {
  assert.match(validateQuestionBeforeSave({ ...question, translations: { en: { question: "Which colour?", options: ["Red", ""] } } }), /option anglaise/)
  assert.match(validateQuestionBeforeSave({ ...question, translations: { en: { options: ["Red", "Blue"] } } }), /question anglaise/)
  assert.equal(validateQuestionBeforeSave({ ...question, translations: {} }), null)
})

test("Editing English copy does not mutate the original question", () => {
  const state = buildQuestionEditorState(question)
  state.translations.en.options[1] = "A different blue"
  assert.equal(question.translations.en.options[1], "Blue")
})

const interviewQuestion = {
  id: "q1", prompt: "Choisissez deux couleurs", topic: "Couleurs", options: ["Rouge", "Bleu", "Vert", ""],
  correct: "AB", points: 2, multiple: true,
  translations: { en: { prompt: "Choose two colours", topic: "Colours", options: ["Red", "Blue", "Green", ""] } },
}

test("Jury English display keeps IDs, letters and grading data intact", () => {
  const displayed = localizeInterviewQuestion(interviewQuestion, "en")
  assert.equal(displayed.prompt, "Choose two colours")
  assert.deepEqual(displayed.options, ["Red", "Blue", "Green", ""])
  assert.equal(displayed.correct, "AB")
  assert.equal(displayed.id, "q1")
  assert.equal(displayed.points, 2)
  assert.equal(displayed.translationUnavailable, false)
  assert.equal(interviewQuestion.prompt, "Choisissez deux couleurs")
  assert.equal(localizeInterviewQuestion(interviewQuestion, "fr").prompt, interviewQuestion.prompt)
})

test("A partial English interview translation falls back to the complete French question", () => {
  const displayed = localizeInterviewQuestion({ ...interviewQuestion, translations: { en: { prompt: "Choose", options: ["Red", "", "Green", ""] } } }, "en")
  assert.equal(displayed.prompt, interviewQuestion.prompt)
  assert.deepEqual(displayed.options, interviewQuestion.options)
  assert.equal(displayed.translationUnavailable, true)
})

test("Interview authoring accepts an optional empty fourth choice and rejects partial English", () => {
  assert.deepEqual(buildInterviewQuestionTranslation(interviewQuestion, true), interviewQuestion.translations)
  assert.deepEqual(buildInterviewQuestionTranslation({ ...interviewQuestion, translations: {} }, true), {})
  assert.throws(() => buildInterviewQuestionTranslation({ ...interviewQuestion, translations: { en: { topic: "Colours" } } }, true), /question anglaise/)
  assert.throws(() => buildInterviewQuestionTranslation({ ...interviewQuestion, translations: { en: { prompt: "Choose", options: ["Red"] } } }, true), /option anglaise/)
})
