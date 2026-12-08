import { normalizePlatformText, platformTextPairs } from "../messages/platform.js"

const english = new Map(platformTextPairs.map(([source, target]) => [normalizePlatformText(source), target]))

export function translatePlatformText(source, locale) {
  if (locale !== "en" || typeof source !== "string") return source
  const normalized = normalizePlatformText(source)
  if (english.has(normalized)) return english.get(normalized)
  const rewritten = normalized
    .replace(/^Il y a (\d+) jours$/, "$1 days ago")
    .replace(/^Il y a (\d+) semaines$/, "$1 weeks ago")
    .replace(/^Il y a (\d+) mois$/, "$1 months ago")
    .replace(/^(\d+) jours restants$/, "$1 days remaining")
    .replace(/^Attention ! Il vous reste (\d+) minute\(s\) pour terminer le test\.$/, "Warning! You have $1 minute(s) left to complete the test.")
    .replace(/^(\d+)j (\d+)h (\d+)min (\d+)s$/, "$1d $2h $3min $4s")
    .replace(/^Tentative de copie détectée \((\d+) fois\)$/, "Copy attempt detected ($1 times)")
    .replace(/^Tentative de collage détectée \((\d+) fois\)$/, "Paste attempt detected ($1 times)")
    .replace(/^Clic droit détecté \((\d+) fois\)$/, "Right-click detected ($1 times)")
    .replace(/^Perte de focus \((\d+) fois\)$/, "Focus lost ($1 times)")
    .replace(/^Changement d'onglet détecté \((\d+) fois\)$/, "Tab switch detected ($1 times)")
    .replace(/^Raccourci clavier détecté: (.+)$/, "Keyboard shortcut detected: $1")
    .replace(/^Tentative d'ouverture des outils développeur \((\d+) fois\)$/, "Attempt to open developer tools ($1 times)")
    .replace(/^Rechargement de la page détecté \((\d+) fois\)$/, "Page reload detected ($1 times)")
  return rewritten === normalized ? source : rewritten
}

export function localizedExamQuestion(question, locale) {
  if (!question || locale !== "en") return question
  const translated = question.translations?.en
  if (!translated || typeof translated !== "object" || typeof translated.question !== "string" || !translated.question.trim()) return question
  const needsOptions = question.type !== "texte_libre"
  if (needsOptions && (!Array.isArray(translated.options) || !Array.isArray(question.options)
    || translated.options.length !== question.options.length || !translated.options.every((option) => typeof option === "string" && option.trim()))) return question
  return { ...question, question: translated.question, ...(needsOptions ? { options: translated.options } : {}) }
}
