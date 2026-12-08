"use client"

import { useLocale } from "next-intl"

export default function CloseLabel() {
  return <span className="sr-only">{useLocale() === "en" ? "Close" : "Fermer"}</span>
}
