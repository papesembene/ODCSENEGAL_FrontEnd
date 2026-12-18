"use client"

import useAdminText from "@/components/i18n/use-admin-text"
import { MyAvailability } from "../entretiens/components/availability-windows"

export default function MyAvailabilityPage() {
  const t = useAdminText()
  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-5 p-4 sm:p-6 md:p-8">
      <header>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{t("Mes disponibilités")}</h1>
      </header>
      <MyAvailability />
    </div>
  )
}
