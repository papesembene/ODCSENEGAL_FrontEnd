"use client"

import { useLocale, useTranslations } from "next-intl"
import { useCallback } from "react"
import { adminExactTextKeys, normalizeAdminExactText, adminTextKeys, normalizeAdminText } from "@/messages/admin"
import { normalizePublicText, publicTextKeys } from "@/messages/public"
import { candidatureMessageKey } from "@/messages/candidature"
import { getKnownTrainings } from "@/lib/training-catalog"
import { localizeTrainingName } from "@/lib/training-localization"

export default function useAdminText() {
  const translate = useTranslations("Admin")
  const locale = useLocale()
  const publicTranslate = useTranslations("Public")
  const candidatureTranslate = useTranslations("Candidature")
  return useCallback((source, values) => {
    if (typeof source !== "string") return source
    if (locale !== "en") return values ? source.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match) : source
    const key = adminExactTextKeys[normalizeAdminExactText(source)] || adminTextKeys[normalizeAdminText(source)]
    if (key) return translate(key, values)
    const publicKey = publicTextKeys[normalizePublicText(source)]
    if (publicKey) return publicTranslate(publicKey, values)
    const candidatureKey = candidatureMessageKey(source)
    if (candidatureKey) return candidatureTranslate(candidatureKey, values)
    const fallback = localizeTrainingName(source, getKnownTrainings(), locale)
    return values ? fallback.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match) : fallback
  }, [locale, translate, publicTranslate, candidatureTranslate])
}
