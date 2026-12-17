"use client"

import { useLocale } from "next-intl"
import useSecondaryText from "@/components/i18n/use-secondary-text"
import { formatStartupDate } from "./date-label.js"

export default function useStartupText() {
  const locale = useLocale()
  const translate = useSecondaryText()
  const date = (value) => translate(formatStartupDate(value, locale))
  const text = (source) => {
    const result = translate(source)
    if (locale !== "en" || typeof source !== "string" || result !== source) return result
    let match
    if ((match = /^([\d ]+) autres? réalisations?$/.exec(source))) return `${match[1]} other achievements`
    if ((match = /^de type (.+)$/.exec(source))) return `of type ${translate(match[1])}`
    if ((match = /^Erreur lors de la soumission\s*:\s*(.+)$/.exec(source))) {
      const detail = translate(match[1])
      return detail !== match[1] ? detail : "We could not submit your application. Please try again."
    }
    return result
  }
  text.date = date
  text.locale = locale
  return text
}
