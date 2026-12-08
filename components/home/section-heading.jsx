"use client"

import styles from "./home-sections.module.css"
import RevealWords from "@/components/motion/reveal-words"
import usePublicText from "@/components/i18n/use-public-text"

export default function SectionHeading({ id, eyebrow, title, description, aside }) {
  const text = usePublicText()
  return (
    <div className={styles.sectionHeading} data-reveal="heading">
      <div>
        <p className={styles.eyebrow}>{text(eyebrow)}</p>
        <h2 id={id} className={styles.sectionTitle}><RevealWords maskClassName={styles.wordMask}>{text(title)}</RevealWords></h2>
        {description && <p className={styles.sectionDescription}>{text(description)}</p>}
      </div>
      {aside}
    </div>
  )
}
