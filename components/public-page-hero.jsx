"use client"

import Image from "next/image"
import styles from "./public-page-hero.module.css"
import usePublicText from "./i18n/use-public-text"
import useSecondaryText from "./i18n/use-secondary-text"

export default function PublicPageHero({ eyebrow, title, description, image, imageClassName, children }) {
  const publicText = usePublicText()
  const secondaryText = useSecondaryText()
  const text = (value) => secondaryText(publicText(value))
  return (
    <section className={styles.hero} data-public-hero="">
      {image && <Image src={image} alt="" fill priority sizes="100vw"
        className={`${styles.image} ${imageClassName || ""}`} />}
      <div className={styles.overlay} aria-hidden="true" />
      <div className={`container ${styles.container}`}>
        <div className={styles.content}>
          {eyebrow && <p className={styles.eyebrow}>{text(eyebrow)}</p>}
          <h1>{text(title)}</h1>
          <p className={styles.description}>{text(description)}</p>
          {children && <div className={styles.actions}>{children}</div>}
        </div>
      </div>
    </section>
  )
}
