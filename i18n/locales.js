export const SUPPORTED_LOCALES = ["fr", "en"]
export const DEFAULT_LOCALE = "fr"
export const LOCALE_COOKIE = "odc_locale"

export function resolveLocale(value) {
  return SUPPORTED_LOCALES.includes(value) ? value : DEFAULT_LOCALE
}

// Language choice belongs to the public website, not account or administration screens.
export function isFrenchOnlyPath(pathname = "") {
  return ["/astrodmin", "/login", "/register", "/profile"].some((path) =>
    pathname === path || pathname.startsWith(`${path}/`))
}
