"use client"

import { useTranslations } from "next-intl"
import { normalizeSecondaryText, secondaryTextKeys } from "@/messages/secondary"
import usePublicText from "./use-public-text"

export default function useSecondaryText() {
  const translate = useTranslations("Secondary")
  const publicText = usePublicText()
  return (source) => {
    if (typeof source !== "string") return source
    const key = secondaryTextKeys[normalizeSecondaryText(source)]
    return key ? translate(key) : publicText(source)
  }
}
