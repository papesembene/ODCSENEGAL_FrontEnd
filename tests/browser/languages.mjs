// All API calls are intercepted; no real application, email or database is used.
import assert from "node:assert/strict"
import { chromium } from "playwright"
import { startBrowserServer } from "./server.mjs"
import defaults from "../../data/training-defaults.js"
import { DEFAULT_TRAINING_SITES, RESIDENCE_LOCATIONS } from "../../lib/training-eligibility.js"
import { RESIDENCE_LOCATIONS_BY_COUNTRY } from "../../data/residence-locations.js"

const baseUrl = process.env.ODC_BROWSER_BASE_URL || "http://127.0.0.1:3101"
assert.ok(["localhost", "127.0.0.1"].includes(new URL(baseUrl).hostname), "Language tests must use a local server")
const mockSites = [...DEFAULT_TRAINING_SITES, { code: "gambie", name: "Gambie", status: "active", countryCode: "GM", displayOrder: 50, version: 0 }]
const mockTrainings = defaults.map((training) => training.code === "dev-data" ? { ...training, siteIds: [...training.siteIds, "gambie"] } : training)
let browser, server
try {
  server = await startBrowserServer(baseUrl)
  browser = await chromium.launch({ headless: true,
    ...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE } : {}) })
  const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" })
  await context.route("**/*", (route) => new URL(route.request().url()).origin === new URL(baseUrl).origin ? route.continue() : route.abort())
  const page = await context.newPage()
  const errors = [], posts = []
  page.setDefaultTimeout(15000)
  await page.clock.setFixedTime(new Date("2026-11-18T12:00:00Z"))
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (message) => { if (message.type() === "error" && /MISSING_MESSAGE|INVALID_MESSAGE|hydrated/i.test(message.text())) errors.push(message.text()) })
  await context.route("**/api/**", (route) => {
    const request = route.request(), url = new URL(request.url())
    const headers = { "Access-Control-Allow-Origin": new URL(baseUrl).origin, "Access-Control-Allow-Credentials": "true",
      "Access-Control-Allow-Headers": "content-type,authorization", "Access-Control-Allow-Methods": "GET,POST,OPTIONS" }
    const respond = (json, status = 200) => route.fulfill({ headers, status, json })
    if (request.method() === "OPTIONS") return route.fulfill({ headers, status: 204 })
    if (url.pathname.endsWith("/trainings")) return respond({ success: true, data: mockTrainings, trainingSites: mockSites,
      residenceLocations: RESIDENCE_LOCATIONS, residenceLocationsByCountry: RESIDENCE_LOCATIONS_BY_COUNTRY })
    if (url.pathname.endsWith("/candidature/status")) return respond({ success: true, data: { isOpen: true, lifecycleStatus: "open", campaign: {
      title: "Appel à la  candidature", promotion: "Promotion 2027", startAt: "2026-11-09T00:00:00Z", endAt: "2026-12-08T23:59:59Z",
    } } })
    if (url.pathname.endsWith("/check-unique")) return respond({ exists: false })
    if (url.pathname.endsWith("/candidature/apply")) { posts.push(request.postDataJSON()); return respond({ candidature_id: "synthetic" }, 201) }
    return respond({ success: true, data: [], events: [] })
  })
  await page.goto(`${baseUrl}/odc/candidatures`, { waitUntil: "networkidle" })
  await page.getByRole("heading", { name: "Déposer ma candidature", exact: true }).waitFor()
  await page.locator('input[name="trainingSite"][value="thies"]').check()
  await page.getByRole("button", { name: "Suivant", exact: true }).click()
  await page.locator('input[name="formation"][value="dev-data"]').check()
  await page.getByRole("button", { name: "Suivant", exact: true }).click()
  await page.locator("#firstName").fill("Modou")
  await page.locator("#lastName").fill("Jallow")
  await page.getByRole("button", { name: "English", exact: true }).click()
  await page.getByRole("heading", { name: "Your personal information", exact: true }).waitFor()
  assert.equal(await page.locator("#firstName").inputValue(), "Modou", "Switching language preserves form values")
  assert.equal(await page.locator("#lastName").inputValue(), "Jallow")
  assert.equal(await page.locator("html").getAttribute("lang"), "en")
  await page.locator("#birthDate").fill("2000-10-22")
  await page.locator("#birthPlace").fill("Banjul")
  await page.locator("#gender").selectOption("male")
  await page.locator("#nationality").selectOption("Gambienne")
  assert.match(await page.locator("#nationality option:checked").innerText(), /Gambian/)
  await page.locator("#idType").selectOption("passport")
  await page.locator("#idNumber").fill("AB1234567")
  await page.getByRole("button", { name: "Next", exact: true }).click()
  await page.getByRole("heading", { name: "Your contact details", exact: true }).waitFor()
  await page.locator("#email").fill("modou@example.org")
  assert.equal(await page.locator('[name="phoneCountry"]').inputValue(), "SN", "Senegal sites retain their +221 default")
  assert.equal(await page.locator('#region option[value="Dakar"]').count(), 1)
  assert.equal(await page.locator('#region option[value="Kanifing"]').count(), 0)
  await page.locator("#phone").fill("771234567")
  await page.locator("#region").selectOption("Dakar")
  for (let step = 0; step < 3; step++) await page.getByRole("button", { name: "Previous", exact: true }).click()
  await page.locator('input[name="trainingSite"][value="gambie"]').check()
  for (let step = 0; step < 3; step++) await page.getByRole("button", { name: "Next", exact: true }).click()
  await page.getByRole("heading", { name: "Your contact details", exact: true }).waitFor()
  assert.equal(await page.locator("#email").inputValue(), "modou@example.org", "Changing site preserves identity and email")
  assert.equal(await page.locator("#phone").inputValue(), "", "Changing country clears the previous country-scoped phone digits")
  assert.equal(await page.locator("#region").inputValue(), "", "Changing country clears a Senegal-only residence")
  assert.equal(await page.locator('[name="phoneCountry"]').inputValue(), "GM", "Choosing the Gambia site defaults the phone country to The Gambia")
  assert.match(await page.locator('[name="phoneCountry"] option:checked').innerText(), /\+220/)
  assert.equal(await page.locator('#region option[value="Kanifing"]').count(), 1)
  assert.equal(await page.locator('#region option[value="Banjul"]').count(), 1)
  assert.equal(await page.locator('#region option[value="Dakar"]').count(), 0, "A Gambia site does not offer Senegal-only residences")
  await page.locator("#phone").fill("123")
  await page.getByRole("button", { name: "Next", exact: true }).click()
  await page.locator("#phone-error").filter({ hasText: /7 or 9 digits/ }).waitFor()
  await page.locator("#phone").fill("870123456")
  await page.locator("#region").selectOption("Kanifing")
  await page.getByRole("button", { name: "Next", exact: true }).click()
  await page.getByRole("heading", { name: "Your background and availability", exact: true }).waitFor()
  await page.locator("#education").selectOption("bts")
  await page.locator('input[name="computer_skills"][value="yes"]').check()
  await page.locator('input[name="isWorking"][value="no"]').check()
  await page.locator('input[name="isAvailable"][value="yes"]').check()
  await page.getByRole("button", { name: "Next", exact: true }).click()
  await page.getByRole("heading", { name: "Review and submit", exact: true }).waitFor()
  await page.locator("#acceptTerms").check()
  await page.getByRole("button", { name: "Submit my application", exact: true }).click()
  await page.getByRole("heading", { name: "Application received!", exact: true }).waitFor()
  await page.getByText("No confirmation email will be sent.", { exact: true }).waitFor()
  assert.equal(posts.length, 1)
  assert.equal(posts[0].phone.replace(/\s/g, ""), "+220870123456")
  assert.equal(posts[0].nationality, "Gambienne")
  assert.equal(posts[0].desired_training, "dev-data")
  assert.equal(posts[0].training_site, "gambie")
  assert.equal(posts[0].region_of_residence, "Kanifing")
  assert.equal(posts[0].gender, "male")
  assert.equal(posts[0].education_level, "bts")
  await page.reload({ waitUntil: "networkidle" })
  await page.getByRole("heading", { name: "Submit my application", exact: true }).waitFor()
  assert.equal(await page.locator("html").getAttribute("lang"), "en", "Language choice persists after reload")
  await page.goto(`${baseUrl}/competences`, { waitUntil: "networkidle" })
  await page.getByRole("heading", { name: "Develop your digital skills", exact: true }).waitFor()
  await page.getByRole("button", { name: "Learn more", exact: true }).first().click()
  await page.getByRole("heading", { name: "Learning objectives", exact: true }).waitFor()
  await page.getByRole("button", { name: "Close training details", exact: true }).click()
  for (const [path, title] of [["/contact", "Contact us"], ["/about", "Shaping Senegal's digital future"], ["/faq", "FAQ"], ["/startups", "Startup support"]]) {
    await page.goto(`${baseUrl}${path}`, { waitUntil: "networkidle" })
    await page.getByRole("heading", { name: title, exact: true }).waitFor()
    assert.equal(await page.locator("html").getAttribute("lang"), "en")
  }
  await page.goto(`${baseUrl}/`, { waitUntil: "networkidle" })
  await page.getByRole("heading", { name: "Call for applications | 2027 cohort", exact: true }).waitFor()
  await page.getByText("Applications are open from 9 November 2026 to 8 December 2026.", { exact: true }).waitFor()
  const flags = page.locator("header [data-language-switcher] svg[aria-hidden=true]")
  assert.equal(await flags.count(), 2, "Both language labels retain a local decorative flag")
  await page.getByRole("button", { name: "Français", exact: true }).click()
  await page.getByRole("heading", { name: "Appel à candidatures | Promotion 2027", exact: true }).waitFor()
  await page.getByText("Du 09 novembre 2026 au 08 décembre 2026, les candidatures sont ouvertes.", { exact: true }).waitFor()
  await page.getByRole("button", { name: "English", exact: true }).click()
  await page.getByRole("heading", { name: "Call for applications | 2027 cohort", exact: true }).waitFor()
  await page.goto(`${baseUrl}/odc/candidatures`, { waitUntil: "networkidle" })
  await page.getByRole("heading", { name: "Submit my application", exact: true }).waitFor()
  await page.setViewportSize({ width: 375, height: 812 })
  assert.ok(await page.getByRole("button", { name: "Français", exact: true }).isVisible())
  assert.ok(await page.getByRole("button", { name: "English", exact: true }).isVisible())
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "Mobile language controls do not overflow")
  await page.getByRole("button", { name: "Français", exact: true }).click()
  await page.getByRole("heading", { name: "Déposer ma candidature", exact: true }).waitFor()
  assert.equal(await page.locator("html").getAttribute("lang"), "fr")

  // Public accounts and startup forms use the same saved language without losing entered values.
  await page.getByRole("button", { name: "English", exact: true }).click()
  await page.setViewportSize({ width: 1440, height: 1000 })
  await page.goto(`${baseUrl}/login`, { waitUntil: "domcontentloaded" })
  await page.getByRole("heading", { name: "Sign in", exact: true }).waitFor()
  await page.locator('#email').fill('synthetic@example.org')
  await page.getByRole("button", { name: "Français", exact: true }).click()
  assert.equal(await page.locator('#email').inputValue(), 'synthetic@example.org')
  await page.getByRole("heading", { name: "Connexion", exact: true }).waitFor()
  await page.getByRole("button", { name: "English", exact: true }).click()
  await page.goto(`${baseUrl}/startups/candidature`, { waitUntil: "networkidle" })
  await page.getByRole("heading", { name: "Startup Lab application", exact: true }).waitFor()
  await page.getByRole("heading", { name: "Personal information", exact: true }).waitFor()

  // Synthetic administration: the English directory keeps the default age-eligible server filter.
  await page.evaluate(() => {
    localStorage.setItem("admin_token", "synthetic-browser-token")
    localStorage.setItem("admin_type", "super_admin")
    localStorage.setItem("admin_user", JSON.stringify({ id: "admin", email: "synthetic@example.org", admin_type: "super_admin" }))
  })
  const directoryRequests = []
  await context.route("**/api/admin/candidatures/**", (route) => {
    const url = new URL(route.request().url())
    const headers = { "Access-Control-Allow-Origin": new URL(baseUrl).origin, "Access-Control-Allow-Credentials": "true", "Access-Control-Allow-Headers": "content-type,authorization" }
    if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers })
    if (url.pathname.endsWith('/dashboard')) return route.fulfill({ headers, json: { success: true, data: {
      stats: { total: 0, femmes: 0, hommes: 0, acceptes: 0, enAttente: 0, refuses: 0 }, formations: {}, daily: [], nationalities: [],
    } } })
    return route.fulfill({ headers, json: { success: true, data: [] } })
  })
  await context.route("**/api/admin/candidatures?*", (route) => {
    const url = new URL(route.request().url())
    directoryRequests.push(Object.fromEntries(url.searchParams))
    return route.fulfill({ headers: { "Access-Control-Allow-Origin": new URL(baseUrl).origin, "Access-Control-Allow-Credentials": "true" },
      json: { success: true, data: [], total: 0, pagination: { page: 1, per_page: 20, total: 0, total_pages: 0 } } })
  })
  await page.goto(`${baseUrl}/astrodmin/competences`, { waitUntil: "networkidle" })
  await page.getByRole("heading", { name: "Skills dashboard", exact: true }).waitFor()
  await page.getByRole("tab", { name: "Candidates", exact: true }).click()
  await page.getByText("Candidate list", { exact: true }).waitFor()
  await page.getByText("Age: meets course requirements", { exact: true }).waitFor()
  assert.ok(directoryRequests.some((request) => request.eligibility === 'eligible'), "English display preserves the default eligibility filter")
  await page.getByRole("button", { name: "Français", exact: true }).click()
  await page.getByRole("heading", { name: "Dashboard Compétences", exact: true }).waitFor()
  assert.deepEqual(errors, [])
  await context.close()
  console.log("PASS: FR/EN switch preserves form state; Gambia site supplies Gambian residences and +220; English signup keeps canonical values; language persists and works on mobile")
} finally {
  await browser?.close()
  server?.kill("SIGTERM")
}
