import account from "./platform-account.js"
import learning from "./platform-learning.js"
import jobs from "./platform-jobs.js"
import tests from "./platform-tests.js"

export const platformTextPairs = [...account, ...learning, ...jobs, ...tests]
export const normalizePlatformText = (value) => String(value || "").replace(/&apos;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim()
export const platformTextKeys = Object.fromEntries(platformTextPairs.map(([source], index) => [normalizePlatformText(source), `text${index}`]))
export const fr = Object.fromEntries(platformTextPairs.map(([source], index) => [`text${index}`, normalizePlatformText(source)]))
export const en = Object.fromEntries(platformTextPairs.map(([, translated], index) => [`text${index}`, translated]))
