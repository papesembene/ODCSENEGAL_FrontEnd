"use client"

import useAdminText from "@/components/i18n/use-admin-text"
export default function SectionLoading() {
  const adminText = useAdminText()

  return (
    <div role="status" aria-live="polite" className="rounded-lg border bg-background p-6 text-sm text-muted-foreground">
      {adminText("Chargement de cette section...")}</div>
  )
}
