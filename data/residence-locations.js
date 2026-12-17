export const RESIDENCE_LOCATIONS = [
  "Dakar", "Diamniadio", "Diourbel", "Fatick", "Kaffrine", "Kaolack", "Kédougou",
  "Kolda", "Louga", "Matam", "Saint-Louis", "Sédhiou", "Tambacounda", "Thiès", "Ziguinchor",
]

// GBoS 2024 census: eight local government areas, offered as region/locality choices.
export const GAMBIA_RESIDENCE_LOCATIONS = [
  "Banjul", "Kanifing", "Brikama", "Mansakonko", "Kerewan", "Kuntaur", "Janjanbureh", "Basse",
]

export const RESIDENCE_LOCATIONS_BY_COUNTRY = {
  SN: RESIDENCE_LOCATIONS,
  GM: GAMBIA_RESIDENCE_LOCATIONS,
}

export function siteCountry(site) {
  if (site && typeof site === "object" && ["SN", "GM"].includes(site.countryCode)) return site.countryCode
  const values = typeof site === "string" ? [site] : [site?.code, site?.name, ...(site?.aliases || [])]
  return values.some((value) => /(?:^|[^a-z])gambi[ae](?:$|[^a-z])/i.test(String(value || ""))) ? "GM" : "SN"
}

export function residencesForSite(site, byCountry = RESIDENCE_LOCATIONS_BY_COUNTRY, legacySenegal = RESIDENCE_LOCATIONS) {
  const country = siteCountry(site)
  const configured = byCountry?.[country]
  return Array.isArray(configured) && configured.length ? configured
    : country === "GM" ? GAMBIA_RESIDENCE_LOCATIONS : legacySenegal
}
