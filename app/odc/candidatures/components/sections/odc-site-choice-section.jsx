import { Building2, CalendarDays, CircleAlert, MapPin } from "lucide-react"
import CandidatureChoiceCard from "../candidature-choice-card"
import styles from "../candidature-choices.module.css"
import { formatSiteDeadline } from "@/lib/training-eligibility"

export default function OdcSiteChoiceSection({ manager }) {
  const text = manager.t

  const sites = manager.sitesWithOffers
  return <section id="choix-site" aria-labelledby="choix-site-title" className={styles.section}>
    <header className={styles.intro}>
      <span className={styles.eyebrow}>{text("Votre formation, votre destination")}</span>
      <h2 id="choix-site-title">{manager.locale === "en" ? <>Where would you like <span>to study?</span></> : <>Où souhaitez-vous <span>vous former ?</span></>}</h2>
      <p>{text("Choisissez votre site Orange Digital Center. Vous découvrirez ensuite les formations qui y sont proposées.")}</p>
    </header>
    <fieldset className="min-w-0 border-0 p-0"><legend className="sr-only">{text("Site de formation souhaité")}</legend>
      <div className={`${styles.choices} ${styles.sites}`}>{sites.map((site, index) => {
        const count = site.trainingCount
        const deadline = formatSiteDeadline(site.applicationDeadline, manager.locale)
        return <CandidatureChoiceCard key={site.code} manager={manager} name="trainingSite" value={site.code}
          title={text(site.name)} index={index} disabled={!site.applicationOpen} icon={site.code === "diamniadio-uam" ? Building2 : MapPin}>
          <span className="block font-medium">{manager.locale === "en" ? `${count} course${count === 1 ? "" : "s"} available` : `${count} formation${count > 1 ? "s" : ""} disponible${count > 1 ? "s" : ""}`}</span>
          {deadline && site.applicationOpen && <span className={styles.deadlineNotice}>
            <CalendarDays aria-hidden="true" size={18} />
            <span><span className={styles.deadlineLabel}>{text("Date limite d’inscription")}</span>
              <strong className={styles.deadlineDate}>{manager.locale === "en" ? "Until " : "Jusqu’au "}{deadline}</strong>
              <span className={styles.deadlineTimezone}>{text("Heure du Sénégal")}</span></span>
          </span>}
          {!site.applicationOpen && <span className={styles.deadlineClosed} role="status">
            <CircleAlert aria-hidden="true" size={18} />
            <span><strong>{text("Inscriptions terminées")}</strong><span>{text("Ce site n’accepte plus de candidatures. Choisissez un autre site.")}</span></span>
          </span>}
          {site.description && <span className="mt-1 block">{text(site.description)}</span>}
        </CandidatureChoiceCard>
      })}</div>
    </fieldset>
    {manager.errors.trainingSite && <p id="trainingSite-error" className="mt-3 text-sm text-red-700">{manager.errors.trainingSite}</p>}
    {manager.catalog.phase === "ready" && !sites.length && <p role="status" className="mt-4 rounded-lg border p-4">{text("Aucun site ne propose actuellement de formation ouverte à la candidature.")}</p>}
  </section>
}
