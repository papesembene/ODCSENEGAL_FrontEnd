"use client"

import { useEffect, useState } from "react"
import { useLocale } from "next-intl"
import { CalendarClock, Video } from "lucide-react"
import { Button } from "@/components/ui/button"

const api = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "")
const messages = {
  fr: {
    title: "Votre rendez-vous d’entretien",
    loading: "Recherche de votre rendez-vous…",
    invalid: "Ouvrez le lien personnel reçu dans votre convocation.",
    unavailable: "Le rendez-vous est momentanément indisponible. La page va réessayer.",
    scheduled: "Revenez quelques minutes avant l’heure de votre entretien.",
    waiting: "Le validateur n’a pas encore confirmé sa présence. Cette page se met à jour automatiquement.",
    ready: "Votre validateur est prêt. Vous pouvez rejoindre la salle.",
    postponed: "Votre entretien est à reprogrammer. Vous recevrez votre nouvel horaire par e-mail.",
    completed: "Ce rendez-vous est terminé.",
    join: "Rejoindre l’entretien",
    dakar: "Heure de Dakar",
  },
  en: {
    title: "Your interview appointment",
    loading: "Loading your appointment…",
    invalid: "Open the personal link in your interview invitation.",
    unavailable: "Your appointment is temporarily unavailable. This page will retry.",
    scheduled: "Come back a few minutes before your interview.",
    waiting: "Your interviewer has yet to confirm they are ready. This page updates automatically.",
    ready: "Your interviewer is ready. You can join the meeting.",
    postponed: "Your interview will be rescheduled. Your new time will be sent by email.",
    completed: "This appointment has ended.",
    join: "Join interview",
    dakar: "Dakar time",
  },
}

export default function InterviewAppointment() {
  const locale = useLocale()
  const t = messages[locale] || messages.fr
  const [appointment, setAppointment] = useState({ status: "loading" })

  useEffect(() => {
    const token = window.location.hash.slice(1)
    if (!token) {
      setAppointment({ status: "invalid" })
      return
    }
    const controller = new AbortController()
    let timer
    async function refresh() {
      try {
        const response = await fetch(`${api}/api/interviews/appointment`, {
          method: "POST", cache: "no-store", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ token }), signal: controller.signal,
        })
        if (response.status === 404) {
          setAppointment({ status: "invalid" })
          return
        }
        if (!response.ok) throw new Error("Appointment unavailable")
        const { data } = await response.json()
        setAppointment(data)
        if (data.status === "completed") return
      } catch {
        if (controller.signal.aborted) return
        setAppointment({ status: "unavailable" })
      }
      timer = setTimeout(refresh, 30000)
    }
    void refresh()
    return () => { controller.abort(); clearTimeout(timer) }
  }, [])

  const date = appointment.starts_at && new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", {
    dateStyle: "long", timeStyle: "short", timeZone: "Africa/Dakar",
  }).format(new Date(appointment.starts_at))

  return (
    <main className="mx-auto flex min-h-[52vh] max-w-2xl items-center px-4 py-12">
      <section className="w-full space-y-5 rounded-2xl border bg-card p-6 shadow-sm sm:p-10" aria-labelledby="appointment-heading">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-orange-100 text-orange-700 dark:bg-orange-400/15 dark:text-orange-300">
            <CalendarClock aria-hidden="true" className="size-5" />
          </span>
          <h1 id="appointment-heading" className="text-2xl font-bold tracking-tight">{t.title}</h1>
        </div>
        {appointment.training ? <p className="font-medium">{appointment.training}</p> : null}
        {date ? <p className="text-sm tabular-nums text-muted-foreground">{date} · {t.dakar}</p> : null}
        <p role="status" className="text-sm text-muted-foreground">{t[appointment.status]}</p>
        {appointment.status === "ready" && appointment.meeting_url ? (
          <Button asChild>
            <a href={appointment.meeting_url} target="_blank" rel="noopener noreferrer"><Video aria-hidden="true" />{t.join}</a>
          </Button>
        ) : null}
      </section>
    </main>
  )
}
