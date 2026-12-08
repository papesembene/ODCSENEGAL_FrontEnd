"use client"

import { getPublicMediaUrl } from "@/lib/public-api"
import { applyCandidatureStatusToSlides, buildHomeSlides } from "@/lib/home-content-defaults"
import { useCandidatureStatus } from "@/components/candidatures/candidature-status-provider"
import { isFormationApplicationLink } from "@/lib/candidature-availability"
import useHomeContent from "./use-home-content"
import { useLocale } from "next-intl"

function mapSlide(content) {
  const pendingCampaign = content.slotKey === "candidature" && !content.campaignStatusKnown

  return {
    id: content.id || content.slotKey || content.title,
    title: content.title,
    description: content.summary || content.body || "",
    category: content.category || "À la une",
    campaign: content.slotKey === "candidature",
    image: getPublicMediaUrl(content.imageUrl) || "/odc1Accueil.jpg",
    application: !pendingCampaign && (content.slotKey === "candidature" || content.category === "Candidature" || isFormationApplicationLink(content.linkUrl)),
    cta: {
      text: pendingCampaign ? "Découvrir les formations" : content.linkLabel || "En savoir plus",
      link: pendingCampaign ? "/competences" : content.linkUrl || "/actualites",
    },
  }
}

export default function useHomeSlides() {
  const locale = useLocale()
  const banners = useHomeContent("banner")
  const { status, phase } = useCandidatureStatus()
  const contents = buildHomeSlides(banners)
  const resolved = phase === "ready"
    ? applyCandidatureStatusToSlides(contents, status, locale).map((content) => ({ ...content, campaignStatusKnown: true }))
    : contents
  return resolved.map(mapSlide)
}
