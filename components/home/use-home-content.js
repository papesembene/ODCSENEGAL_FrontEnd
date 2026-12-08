"use client"

import { useEffect, useMemo, useState } from "react"
import { useLocale } from "next-intl"
import { getPublishedPortalContent } from "@/lib/public-api"

export default function useHomeContent(type) {
  const locale = useLocale()
  const [contents, setContents] = useState([])

  useEffect(() => {
    let active = true
    getPublishedPortalContent({ type, placement: "home" })
      .then((items) => { if (active) setContents(items) })
      .catch(() => { if (active) setContents([]) })
    return () => { active = false }
  }, [type])

  return useMemo(() => locale === "en" ? contents.map((item) => {
    const english = item.translations?.en
    if (!english) return item
    const fields = Object.fromEntries(["title", "summary", "body", "category", "linkLabel"]
      .filter((field) => typeof english[field] === "string" && english[field].trim())
      .map((field) => [field, english[field]]))
    return { ...item, ...fields }
  }) : contents, [contents, locale])
}
