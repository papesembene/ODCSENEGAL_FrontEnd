const FRENCH_MONTHS = ["janvier", "fevrier", "mars", "avril", "mai", "juin", "juillet", "aout", "septembre", "octobre", "novembre", "decembre"]

export function formatStartupDate(value, locale = "fr") {
  if (!value) return ""
  const raw = value?.$date ?? value
  const source = String(raw).trim()
  const numeric = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(source)
  const named = /^(\d{1,2})\s+([^ ]+)\s+(\d{4})$/.exec(source)
  let date
  if (numeric) {
    date = new Date(Date.UTC(Number(numeric[3]), Number(numeric[2]) - 1, Number(numeric[1])))
    if (date.getUTCFullYear() !== Number(numeric[3]) || date.getUTCMonth() !== Number(numeric[2]) - 1
      || date.getUTCDate() !== Number(numeric[1])) return source
  }
  else if (named) {
    const month = FRENCH_MONTHS.indexOf(named[2].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase())
    if (month >= 0) date = new Date(Date.UTC(Number(named[3]), month, Number(named[1])))
  }
  if (!date) date = new Date(raw)
  if (Number.isNaN(date.getTime())) return source
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", {
    day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Dakar",
  }).format(date)
}
