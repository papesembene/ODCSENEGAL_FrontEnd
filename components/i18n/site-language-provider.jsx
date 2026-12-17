"use client"

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { NextIntlClientProvider } from "next-intl"
import { usePathname } from "next/navigation"
import messages from "@/messages"
import { isFrenchOnlyPath, LOCALE_COOKIE, resolveLocale, SUPPORTED_LOCALES } from "@/i18n/locales"

const SiteLanguageContext = createContext(null)

export function useSiteLanguage() {
  const context = useContext(SiteLanguageContext)
  if (!context) throw new Error("useSiteLanguage requires SiteLanguageProvider")
  return context
}

export default function SiteLanguageProvider({ initialLocale, children }) {
  const pathname = usePathname()
  const [selectedLocale, setSelectedLocale] = useState(() => resolveLocale(initialLocale))
  const canChangeLanguage = !isFrenchOnlyPath(pathname || "")
  const locale = canChangeLanguage ? selectedLocale : "fr"

  useEffect(() => {
    try {
      const stored = document.cookie.split(";").map((entry) => entry.trim()).find((entry) => entry.startsWith(`${LOCALE_COOKIE}=`))
      if (stored) setSelectedLocale(resolveLocale(stored.slice(LOCALE_COOKIE.length + 1)))
    } catch { /* The current visit still supports both languages when cookies are unavailable. */ }
  }, [])

  useEffect(() => { document.documentElement.lang = locale }, [locale])

  const setLocale = useCallback((value) => {
    if (!canChangeLanguage || !SUPPORTED_LOCALES.includes(value) || value === selectedLocale) return
    const secure = location.protocol === "https:" ? "; Secure" : ""
    try { document.cookie = `${LOCALE_COOKIE}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${secure}` } catch { /* Keep the in-memory choice. */ }
    setSelectedLocale(value)
  }, [selectedLocale, canChangeLanguage])

  const context = useMemo(() => ({ locale, setLocale, canChangeLanguage }), [locale, setLocale, canChangeLanguage])
  return <SiteLanguageContext.Provider value={context}>
    <NextIntlClientProvider locale={locale} messages={messages[locale]} timeZone="Africa/Dakar">
      {children}
    </NextIntlClientProvider>
  </SiteLanguageContext.Provider>
}
