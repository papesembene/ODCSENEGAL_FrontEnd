// Translations only replace display copy. IDs, answer letters and scores stay canonical.
export function localizeInterviewQuestion(question, locale) {
  const english = question?.translations?.en
  const options = question?.options || []
  const available = Boolean(
    english?.prompt?.trim()
    && (!options.length || (Array.isArray(english.options)
      && english.options.length === options.length
      && options.every((option, index) => !option.trim() || english.options[index]?.trim()))),
  )
  const translated = locale === "en" && available
  return {
    ...question,
    prompt: translated ? english.prompt : question?.prompt,
    topic: translated && english.topic?.trim() ? english.topic : question?.topic,
    options: translated && options.length ? english.options : options,
    translationUnavailable: locale === "en" && !available,
  }
}

export function buildInterviewQuestionTranslation(draft, multipleChoice) {
  const english = draft.translations?.en || {}
  const hasEnglish = Boolean(english.prompt?.trim() || english.topic?.trim() || english.options?.some((option) => option?.trim()))
  if (!hasEnglish) return {}
  if (!english.prompt?.trim()) throw new Error("Complétez la question anglaise ou laissez toute la version anglaise vide.")
  if (multipleChoice && draft.options.some((option, index) => option.trim() && !english.options?.[index]?.trim())) {
    throw new Error("Complétez chaque option anglaise dans le même ordre que les options françaises.")
  }
  return { en: {
    prompt: english.prompt.trim(),
    ...(english.topic?.trim() ? { topic: english.topic.trim() } : {}),
    ...(multipleChoice ? { options: draft.options.map((option, index) => option.trim() ? english.options[index].trim() : "") } : {}),
  } }
}
