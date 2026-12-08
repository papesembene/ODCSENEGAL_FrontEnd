"use client"

import { useTranslations } from "next-intl"
import { normalizePublicText, publicTextKeys } from "@/messages/public"
import { candidatureMessageKey } from "@/messages/candidature"
import { useLocale } from "next-intl"

export default function usePublicText() {
  const translate = useTranslations("Public")
  const application = useTranslations("Candidature")
  const locale = useLocale()
  return (source) => {
    if (typeof source !== "string") return source
    const key = publicTextKeys[normalizePublicText(source)]
    if (key) return translate(key)
    const applicationKey = candidatureMessageKey(source)
    if (applicationKey) return application(applicationKey)
    if (locale === "en") return source
      .replace(/Appel à candidatures?/gi, "Call for applications")
      .replace(/Promotion (\d{4})/g, "$1 cohort")
    return source
  }
}
