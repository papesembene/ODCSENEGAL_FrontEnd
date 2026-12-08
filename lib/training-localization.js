import trainingDefaults from "../data/training-defaults.js"
import { ADDITIONAL_TRAINING_TITLES_EN, TRAINING_TRANSLATIONS_EN } from "../data/training-translations.en.js"
import { findTraining } from "./training-catalog.js"
import { PUBLISHED_TRAINING_SOURCES } from "../data/training-published-copy.js"
import { PUBLISHED_TRAINING_TRANSLATIONS_EN } from "../data/training-published-translations.en.js"

const MONTHS = { Janvier: "January", Février: "February", Mars: "March", Avril: "April", Mai: "May", Juin: "June", Juillet: "July", Août: "August", Septembre: "September", Octobre: "October", Novembre: "November", Décembre: "December" }

export function localizeTrainingLevel(source, locale) {
  if (locale !== "en" || typeof source !== "string") return source
  return source
    .replace(/Terminale?\s*\(\s*avec ou sans (?:le )?BAC\)/gi, "Terminale (final year of secondary school, with or without the Baccalauréat)")
    .replace(/Bac\s*\+2,?\s*BTS/gi, "Bac+2 / BTS (two years of higher education)")
    .replace(/^Licence\b/gi, "Bachelor's degree")
    .replace(/[ÂAâa]g[ée]e?\s+de\s*\+\s*de\s*(\d+)\s*ans/gi, "Over $1 years old")
    .replace(/Pas de niveau requis/gi, "No minimum education requirement")
    .replace(/Aucun (?:diplôme|niveau) requis/gi, "No minimum education requirement")
    .replace(/À partir du BTS\s*\/\s*Bac\+2/gi, "BTS / Bac+2 or above")
    .replace(/À partir du baccalauréat/gi, "Baccalauréat or above")
    .replace(/À partir de la licence/gi, "Bachelor's degree or above")
    .replace(/À partir de la classe de 4ème/gi, "Quatrième (lower secondary school) or above")
    .replace(/Troisième(?:\s*\(avec ou sans (?:le )?BFEM\))?/gi, (value) => /BFEM/i.test(value)
      ? "Troisième (final year of lower secondary school, with or without the BFEM)"
      : "Troisième (final year of lower secondary school)")
    .replace(/avec ou sans (?:le )?BFEM/gi, "with or without the BFEM")
    .replace(/[ÂAâa]g[ée]\(e\) de\s*/g, "Aged ")
    .replace(/[ÂAâa]g[ée]\s+de\s*/g, "Aged ")
    .replace(/(\d+)\s*(?:à|et)\s*(\d+)\s*ans/gi, "$1 to $2 years")
    .replace(/ans\s*inclus/gi, "years inclusive")
    .replace(/years\s+inclus\b/gi, "years inclusive")
    .replace(/\bans\b/g, "years")
}

export function localizeTraining(training, locale) {
  if (!training || locale !== "en") return training
  const source = trainingDefaults.find((item) => item.code === training.code)
  const reviewed = TRAINING_TRANSLATIONS_EN[training.code]
  const localized = { ...training }
  for (const key of ["title", "description", "skills", "careers"]) {
    // Do not overwrite newer editorial content with an older, unrelated English translation.
    if (reviewed?.[key] && source && JSON.stringify(training[key]) === JSON.stringify(source[key])) localized[key] = reviewed[key]
    const publishedSource = PUBLISHED_TRAINING_SOURCES[training.code]
    const publishedEnglish = PUBLISHED_TRAINING_TRANSLATIONS_EN[training.code]
    if (publishedEnglish?.[key] && publishedSource && JSON.stringify(training[key]) === JSON.stringify(publishedSource[key])) localized[key] = publishedEnglish[key]
  }
  localized.title = ADDITIONAL_TRAINING_TITLES_EN[localized.title] || localized.title
  localized.level = localizeTrainingLevel(training.level, locale)
  localized.duration = typeof training.duration === "string" ? training.duration.replace(/\bmois\b/gi, "months") : training.duration
  for (const key of ["startDate", "endDate"]) localized[key] = MONTHS[training[key]] || training[key]
  if (training.location === "En ligne") localized.location = "Online"
  // Future editorial translations can be supplied by the catalogue without changing business values.
  const editorial = training.translations?.en
  if (editorial && typeof editorial === "object") {
    for (const key of ["title", "description", "careers", "duration", "level", "startDate", "endDate", "location"]) {
      if (typeof editorial[key] === "string" && editorial[key].trim()) localized[key] = editorial[key]
    }
    if (Array.isArray(editorial.skills) && editorial.skills.every((item) => typeof item === "string")) localized.skills = editorial.skills
  }
  return localized
}

export function localizeTrainingName(value, catalog, locale) {
  const items = Array.isArray(catalog) ? catalog : catalog?.items
  const training = findTraining(value, items || trainingDefaults)
  return training ? localizeTraining(training, locale).title : ADDITIONAL_TRAINING_TITLES_EN[value] && locale === "en" ? ADDITIONAL_TRAINING_TITLES_EN[value] : value
}
