"use client"

import { useLocale, useTranslations } from "next-intl"
import messages from "@/messages"

const normalize = (source) => source.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/&apos;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/…/g, "...").replace(/\s+/g, " ").trim().toLowerCase()
const keys = new Map(Object.entries(messages.fr).flatMap(([namespace, content]) =>
  Object.entries(content).map(([key, source]) => [normalize(source), `${namespace}.${key}`])))
const defaults = {
  "verification en cours...": "Checking...",
  "candidature envoyee avec succes !": "Application submitted successfully!",
  "fermer": "Close",
  "close": "Close",
}

// Explicit interface messages only; never applied to arbitrary user content or API values.
export default function useSiteText() {
  const locale = useLocale()
  const translate = useTranslations()
  return (source, values) => {
    if (typeof source !== "string" || locale !== "en") return source
    const normalized = normalize(source)
    const key = keys.get(normalized)
    return key ? translate(key, values) : defaults[normalized] || source
  }
}
