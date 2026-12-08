// Campaign data is interpolated into complete sentences, separately for each language.
const campaignMessages = {
  fr: {
    title: "Appel à candidatures",
    promotion: "Promotion {year}",
    titleWithPromotion: "{title} | {promotion}",
    openPeriod: "Du {start} au {end}, les candidatures sont ouvertes.",
    closedPeriod: "Du {start} au {end}, les candidatures sont fermées.",
    open: "Les candidatures sont ouvertes.",
    closed: "Les candidatures sont fermées.",
    upcoming: "Les candidatures ouvrent bientôt.",
    apply: "Postuler",
    openingSoon: "Ouverture bientôt",
    applicationsClosed: "Candidatures fermées",
  },
  en: {
    title: "Call for applications",
    promotion: "{year} cohort",
    titleWithPromotion: "{title} | {promotion}",
    openPeriod: "Applications are open from {start} to {end}.",
    closedPeriod: "Applications are closed. The application period ran from {start} to {end}.",
    open: "Applications are open.",
    closed: "Applications are closed.",
    upcoming: "Applications will open soon.",
    apply: "Apply",
    openingSoon: "Opening soon",
    applicationsClosed: "Applications closed",
  },
}

export default campaignMessages
