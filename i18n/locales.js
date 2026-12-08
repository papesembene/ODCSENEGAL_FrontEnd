export const SUPPORTED_LOCALES = ["fr", "en"]
export const DEFAULT_LOCALE = "fr"
export const LOCALE_COOKIE = "odc_locale"

export function resolveLocale(value) {
  return SUPPORTED_LOCALES.includes(value) ? value : DEFAULT_LOCALE
}
