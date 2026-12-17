"use client"

import { useLocale, useTranslations } from "next-intl"
import { candidatureMessageKey } from "@/messages/candidature"
import nationalityLabels from "@/messages/candidature-nationalities"
import { localizeTrainingName } from "@/lib/training-localization"
import { localizeTrainingLevel } from "@/lib/training-localization"

export default function useCandidatureTranslations(catalog = []) {
  const locale = useLocale()
  const messages = useTranslations("Candidature")
  const english = locale === "en"
  const countryName = (country) => english
    ? new Intl.DisplayNames(["en"], { type: "region" }).of(country.abbr) || country.country : country.country
  function t(source) {
    if (typeof source !== "string") return source
    const key = candidatureMessageKey(source)
    if (key) return messages(key)
    if (!english) return source
    let match
    if ((match = /^Niveau requis : (.+)$/.exec(source))) return `Education requirement: ${localizeTrainingLevel(match[1], locale)}`
    if ((match = /^Âge requis : (.+) à la date d'inscription\.$/.exec(source))) {
      return `Age requirement: ${localizeTrainingLevel(match[1], locale).replace(/^De /, "").replace(/Plus de /, "Over ")} on the date you apply.`
    }
    if ((match = /^Êtes-vous disponible pour vous consacrer exclusivement à la formation pendant (\d+) mois \?$/.exec(source))) {
      return `Are you available to commit exclusively to the course for ${match[1]} months?`
    }
    if ((match = /^Le numéro doit contenir exactement (.+) chiffres pour (.+)$/.exec(source))) {
      return `The number must contain exactly ${match[1].replace(/ ou /g, " or ")} digits for ${match[2] === "Gambie" ? "The Gambia" : match[2]}.`
    }
    if ((match = /^Format invalide pour un numéro (.+)$/.exec(source))) return `Invalid phone number format for ${match[1] === "Gambie" ? "The Gambia" : match[1]}.`
    if ((match = /^(?:Pour la formation « (.+) »,|Pour cette formation,) vous devez avoir entre (\d+) et (\d+) ans inclus à la date d'inscription\.$/.exec(source))) {
      const prefix = match[1] ? `For the ${localizeTrainingName(match[1], catalog, locale)} course,` : "For this course,"
      return `${prefix} you must be between ${match[2]} and ${match[3]} years old, inclusive, on the date you apply.`
    }
    if ((match = /^(?:Pour la formation « (.+) »,|Pour cette formation,) vous devez avoir plus de (\d+) ans à la date d'inscription\.$/.exec(source))) {
      const prefix = match[1] ? `For the ${localizeTrainingName(match[1], catalog, locale)} course,` : "For this course,"
      return `${prefix} you must be older than ${match[2]} on the date you apply.`
    }
    return source
  }
  const error = (source) => {
    const result = t(source)
    if (!english || !source || result !== source) return result
    if (source.startsWith("Erreur lors de la soumission : ")) {
      const detail = source.slice("Erreur lors de la soumission : ".length)
      const translated = t(detail)
      if (translated !== detail) return translated
    }
    return messages("genericSubmission")
  }
  return { locale, t, error, countryName,
    nationalityName: (value) => english ? nationalityLabels[value] || value : value,
  }
}
