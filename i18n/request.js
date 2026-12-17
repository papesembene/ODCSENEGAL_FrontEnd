import { getRequestConfig } from "next-intl/server"
import { DEFAULT_LOCALE } from "./locales"
import messages from "@/messages"

export default getRequestConfig(async () => {
  // The public shell remains cacheable; the client restores its saved language.
  const locale = DEFAULT_LOCALE
  return { locale, messages: messages[locale], timeZone: "Africa/Dakar" }
})
