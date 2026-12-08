import { createTranslator } from "next-intl"
import campaignMessages from "../messages/campaign.js"
import { parseCampaignDate } from "./candidature-availability.js"

export function campaignDisplayCopy(campaign, availability, fallback = {}, locale = "fr") {
  const language = locale === "en" ? "en" : "fr"
  const t = createTranslator({ locale: language, messages: campaignMessages[language] })
  const sourceTitle = campaign?.title || fallback.title || ""
  const genericTitle = /^appel\s+[àa]\s+(?:(?:la|aux)\s+)?candidatures?$/iu.test(sourceTitle.trim())
  // A custom English heading is used when supplied; otherwise use the standard call-to-action.
  const translatedTitle = campaign?.translations?.en?.title
  let title = language === "en"
    ? (typeof translatedTitle === "string" && translatedTitle.trim() ? translatedTitle.trim() : t("title"))
    : genericTitle || !sourceTitle ? t("title") : sourceTitle
  if (campaign?.promotion) {
    const sourcePromotion = String(campaign.promotion).trim()
    const year = /^(?:(?:promotion|cohorte?|intake)\s+)?(\d{4})(?:\s+(?:cohort|intake))?$/i.exec(sourcePromotion)?.[1]
    const englishPromotion = campaign.translations?.en?.promotion
    const promotion = year ? t("promotion", { year })
      : language === "en" && typeof englishPromotion === "string" && englishPromotion.trim() ? englishPromotion.trim() : sourcePromotion
    title = t("titleWithPromotion", { title, promotion })
  }

  let summary = fallback.summary || ""
  if (availability.key === "upcoming") summary = t("upcoming")
  else if (campaign) {
    const start = formatCampaignDate(campaign.startAt, language)
    const end = formatCampaignDate(campaign.endAt, language)
    summary = start && end
      ? t(availability.canApply ? "openPeriod" : "closedPeriod", { start, end })
      : t(availability.canApply ? "open" : "closed")
  }
  const label = t(availability.canApply ? "apply" : availability.key === "upcoming" ? "openingSoon" : "applicationsClosed")
  return { title, summary, label }
}

export function formatCampaignDate(value, locale = "fr") {
  const timestamp = parseCampaignDate(value)
  if (timestamp === null) return ""
  return new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", {
    timeZone: "Africa/Dakar", day: locale === "en" ? "numeric" : "2-digit", month: "long", year: "numeric",
  }).format(timestamp)
}
