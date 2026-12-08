"use client"


import usePublicText from "@/components/i18n/use-public-text"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { useTrainingCatalog } from "./training-catalog-provider"
import { useLocale } from "next-intl"

export default function CatalogFeedback() {
  const text = usePublicText()
  const locale = useLocale()

  const catalog = useTrainingCatalog()
  if (catalog.phase === "error") return <Alert variant="destructive" role="alert">
    <AlertDescription>{locale === "en" ? text("Le catalogue des référentiels est indisponible.") : catalog.error}
      <Button type="button" variant="outline" size="sm" className="ml-3" onClick={catalog.refresh}>{text("Réessayer")}</Button>
    </AlertDescription>
  </Alert>
  if (catalog.phase !== "ready") return <p role="status" className="py-4 text-sm text-muted-foreground">{text("Chargement des référentiels…")}</p>
  if (!catalog.items.length) return <p className="py-4 text-sm text-muted-foreground">{text("Aucune formation publiée pour le moment.")}</p>
  return null
}
