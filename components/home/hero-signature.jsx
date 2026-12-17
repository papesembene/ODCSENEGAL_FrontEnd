"use client"

import usePublicText from "@/components/i18n/use-public-text"
import styles from "./hero-section.module.css"

export default function HeroSignature() {
  const text = usePublicText()

  return (
    <div className={styles.signature} data-hero-signature="">
      <p className={styles.signatureLabel}>{text("Votre avenir commence ici")}</p>
      <p className="sr-only">{text("Apprendre. Créer. Entreprendre.")}</p>
      <div className={styles.signatureWindow} aria-hidden="true">
        <div className={styles.signatureTrack}>
          <span>{text("Apprendre.")}</span><span>{text("Créer.")}</span><span>{text("Entreprendre.")}</span>
        </div>
      </div>
      <span className={styles.signatureRule} aria-hidden="true" />
    </div>
  )
}
