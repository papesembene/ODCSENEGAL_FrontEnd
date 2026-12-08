"use client"

import { useTranslations } from "next-intl"
import { normalizePublicText, publicTextKeys } from "@/messages/public"
import { candidatureMessageKey } from "@/messages/candidature"

export default function usePublicText() {
  const translate = useTranslations("Public")
  const application = useTranslations("Candidature")
  return (source) => {
    if (typeof source !== "string") return source
    const key = publicTextKeys[normalizePublicText(source)]
    if (key) return translate(key)
    const applicationKey = candidatureMessageKey(source)
    if (applicationKey) return application(applicationKey)
    return source
  }
}
