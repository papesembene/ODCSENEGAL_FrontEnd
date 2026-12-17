"use client"

import { useSiteLanguage } from "./site-language-provider"
import { useId } from "react"

function LanguageFlag({ language }) {
  const clipId = useId().replace(/:/g, "")
  return language === "fr"
    ? <svg data-language-flag="fr" aria-hidden="true" focusable="false" viewBox="0 0 3 2" className="h-3 w-[18px] shrink-0">
      <path fill="#002654" d="M0 0h1v2H0z" /><path fill="#fff" d="M1 0h1v2H1z" /><path fill="#ed2939" d="M2 0h1v2H2z" />
    </svg>
    : <svg data-language-flag="en" aria-hidden="true" focusable="false" viewBox="0 0 60 30" className="h-3 w-[18px] shrink-0">
      <defs><clipPath id={clipId}><path d="M30 15H60V30ZM30 15V30H0ZM30 15H0V0ZM30 15V0H60Z" /></clipPath></defs>
      <path fill="#012169" d="M0 0h60v30H0z" />
      <path stroke="#fff" strokeWidth="6" d="m0 0 60 30M60 0 0 30" />
      <path stroke="#c8102e" strokeWidth="4" clipPath={`url(#${clipId})`} d="m0 0 60 30M60 0 0 30" />
      <path stroke="#fff" strokeWidth="10" d="M30 0v30M0 15h60" />
      <path stroke="#c8102e" strokeWidth="6" d="M30 0v30M0 15h60" />
    </svg>
}

export default function LanguageSwitcher() {
  const { locale, setLocale, canChangeLanguage } = useSiteLanguage()
  if (!canChangeLanguage) return null
  return <div data-language-switcher="" className="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-white/30 p-0.5 text-white"
    role="group" aria-label={locale === "en" ? "Website language" : "Langue du site"}>
    {[["fr", "Français"], ["en", "English"]].map(([value, label]) => <button
      key={value} type="button" lang={value} aria-label={label} aria-pressed={locale === value}
      onClick={() => setLocale(value)}
      className={`inline-flex min-h-9 min-w-9 items-center justify-center gap-1 rounded-md px-1.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 ${locale === value ? "bg-orange-500 text-black" : "hover:bg-white/15"}`}>
      <LanguageFlag language={value} />
      {value.toUpperCase()}
    </button>)}
  </div>
}
