"use client"

import { useSiteLanguage } from "./site-language-provider"

export default function LanguageSwitcher() {
  const { locale, setLocale } = useSiteLanguage()
  return <div data-language-switcher="" className="inline-flex shrink-0 items-center gap-0.5 rounded-lg border border-white/30 p-0.5 text-white"
    role="group" aria-label={locale === "en" ? "Website language" : "Langue du site"}>
    {[["fr", "Français"], ["en", "English"]].map(([value, label]) => <button
      key={value} type="button" lang={value} aria-label={label} aria-pressed={locale === value}
      onClick={() => setLocale(value)}
      className={`min-h-9 min-w-9 rounded-md px-1.5 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 ${locale === value ? "bg-orange-500 text-black" : "hover:bg-white/15"}`}>
      {value.toUpperCase()}
    </button>)}
  </div>
}
