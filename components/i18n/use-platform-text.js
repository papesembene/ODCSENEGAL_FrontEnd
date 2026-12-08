"use client"

import { useLocale, useTranslations } from "next-intl"
import { useCallback, useRef } from "react"
import usePublicText from "./use-public-text"
import { normalizePlatformText, platformTextKeys } from "@/messages/platform"
import { translatePlatformText } from "@/lib/platform-localization"

export default function usePlatformText() {
  const locale = useLocale()
  const translate = useTranslations("Platform")
  const publicText = usePublicText()
  const latest = useRef({ locale, translate, publicText })
  latest.current = { locale, translate, publicText }
  const text = useCallback((source) => {
    if (typeof source !== "string") return source
    const { locale, translate, publicText } = latest.current
    const key = platformTextKeys[normalizePlatformText(source)]
    return key ? translate(key) : translatePlatformText(publicText(source), locale)
  }, [])
  return Object.assign(text, { locale, dateLocale: locale === "en" ? "en-GB" : "fr-FR" })
}
