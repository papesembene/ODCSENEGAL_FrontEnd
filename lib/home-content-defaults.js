import { getCandidatureAvailability, isFormationApplicationLink } from "./candidature-availability.js"
import { campaignDisplayCopy } from "./campaign-localization.js"

export const DEFAULT_HOME_SLIDES = [
  {
    slotKey: "candidature",
    type: "banner",
    title: "Appel à candidatures",
    summary: "Les informations de la prochaine campagne seront affichées dès leur publication officielle.",
    imageUrl: "/devwebgroup.png?height=600&width=1200",
    linkLabel: "Postuler",
    linkUrl: "/candidatures/fermees",
    placement: "home",
    priority: 30,
    isPinned: true,
    status: "published",
    category: "Candidature",
  },
  {
    slotKey: "competences",
    type: "banner",
    title: "Développez vos compétences numériques",
    summary: "Des formations gratuites et de qualité pour booster votre employabilité dans les métiers du numérique.",
    imageUrl: "/dev web background.jpeg?height=600&width=1200",
    linkLabel: "Découvrir nos formations",
    linkUrl: "/competences",
    placement: "home",
    priority: 20,
    isPinned: false,
    status: "published",
    category: "Formation",
  },
  {
    slotKey: "startups",
    type: "banner",
    title: "Faites décoller votre startup",
    summary: "Un accompagnement sur mesure pour transformer votre idée en entreprise viable et scalable.",
    imageUrl: "/odc2Accueil.jpg?height=600&width=1200",
    linkLabel: "Explorer nos programmes",
    linkUrl: "/startups",
    placement: "home",
    priority: 10,
    isPinned: false,
    status: "published",
    category: "Startup",
  },
]

export function buildHomeSlides(managedSlides = []) {
  const managedBySlot = new Map(
    managedSlides
      .filter((slide) => slide.slotKey)
      .map((slide) => [slide.slotKey, slide])
  )
  const customSlides = managedSlides.filter((slide) => !slide.slotKey)

  return [
    ...DEFAULT_HOME_SLIDES.map((slide) => ({
      ...slide,
      ...(managedBySlot.get(slide.slotKey) || {}),
      // Keep the image chosen in this file for the built-in home slides.
      imageUrl: slide.imageUrl,
      isDefaultSlide: !managedBySlot.has(slide.slotKey),
    })),
    ...customSlides,
  ]
}

export function applyCandidatureStatusToSlides(slides, candidatureStatus, locale = "fr") {
  const availability = getCandidatureAvailability(candidatureStatus)
  return slides.map((slide) => {
    if (slide.slotKey !== "candidature" && slide.category !== "Candidature") {
      if (isFormationApplicationLink(slide.linkUrl) && !availability.canApply) {
        return { ...slide, linkLabel: campaignDisplayCopy(null, availability, {}, locale).label, linkUrl: "/candidatures/fermees" }
      }
      return slide
    }

    const campaign = candidatureStatus?.campaign
    const isOpen = availability.canApply
    const copy = campaignDisplayCopy(campaign, availability, slide, locale)

    return {
      ...slide,
      title: copy.title,
      summary: copy.summary,
      linkLabel: copy.label,
      linkUrl: isOpen ? "/odc/candidatures" : "/candidatures/fermees",
    }
  })
}
