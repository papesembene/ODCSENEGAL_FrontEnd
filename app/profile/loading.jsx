"use client"

import usePlatformText from "@/components/i18n/use-platform-text"
import { Loader2 } from "lucide-react"

export default function Loading() {
  const text = usePlatformText()

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto text-orange-500" />
        <p className="mt-2 text-gray-600">{text("Chargement de votre profil...")}</p>
      </div>
    </div>
  )
}
