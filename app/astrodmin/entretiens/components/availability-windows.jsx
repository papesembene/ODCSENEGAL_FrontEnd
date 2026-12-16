"use client"

import { useCallback, useEffect, useId, useState } from "react"
import { useAdminApi } from "@/app/hooks/useAdminApi"
import useAdminText from "@/components/i18n/use-admin-text"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"

function AvailabilityWindows({ windows, onChange, admin = false }) {
  const t = useAdminText()
  const id = useId()
  const [date, setDate] = useState("")
  const [start, setStart] = useState("09:00")
  const [end, setEnd] = useState("12:00")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [absence, setAbsence] = useState(null)

  async function act(payload) {
    setBusy(true)
    setError("")
    try { return await onChange(payload) }
    catch (failure) { setError(failure.message); return null }
    finally { setBusy(false) }
  }

  async function preview(windowId) {
    const result = await act({ operation: "absence", window_id: windowId, preview: true })
    if (result) setAbsence({ windowId, ...result })
  }

  async function confirm() {
    const result = await act({ operation: "absence", window_id: absence.windowId, plan: absence.plan })
    if (result) setAbsence(null)
  }

  return (
    <div className="space-y-4">
      <form className="flex flex-wrap items-end gap-3" onSubmit={async (event) => {
        event.preventDefault()
        await act({ operation: "add", start: `${date}T${start}`, end: `${date}T${end}` })
      }}>
        <div className="space-y-1"><Label htmlFor={id + "-date"}>{t("Jour")}</Label>
          <Input id={id + "-date"} required type="date" value={date} onChange={(event) => setDate(event.target.value)} /></div>
        <div className="space-y-1"><Label htmlFor={id + "-start"}>{t("Début")}</Label>
          <Input id={id + "-start"} required type="time" value={start} onChange={(event) => setStart(event.target.value)} /></div>
        <div className="space-y-1"><Label htmlFor={id + "-end"}>{t("Fin")}</Label>
          <Input id={id + "-end"} required type="time" value={end} onChange={(event) => setEnd(event.target.value)} /></div>
        <Button type="submit" variant="outline" disabled={busy}>{t("Confirmer la plage")}</Button>
      </form>
      {error && !absence ? <p role="alert" className="text-sm text-destructive">{t(error)}</p> : null}
      <ul className="divide-y">
        {windows.map((window) => (
          <li key={window.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
            <div className="min-w-0 grow">
              <p className="font-medium tabular-nums">{window.start.slice(0, 10)} · {window.start.slice(11)} – {window.end.slice(11)}</p>
              <p className={window.overdue ? "font-medium text-red-700 dark:text-red-300" : "text-muted-foreground"}>
                {window.booked} {t("entretien(s)")} · {t(window.unavailable ? "Indisponible" : window.ready_at ? "Présence confirmée" : window.overdue ? "Présence à confirmer" : "Disponibilité confirmée")}
              </p>
            </div>
            {!admin && window.can_confirm && !window.ready_at ? (
              <Button type="button" size="sm" disabled={busy} onClick={() => act({ operation: "ready", window_id: window.id })}>{t("Je suis prêt")}</Button>
            ) : null}
            {admin && window.booked > 0 ? (
              <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => preview(window.id)}>
                {t(window.unavailable ? "Terminer le remplacement" : "Signaler une absence")}
              </Button>
            ) : null}
            {window.booked === 0 && !window.unavailable ? (
              <Button type="button" size="sm" variant="ghost" disabled={busy} onClick={() => act({ operation: "remove", window_id: window.id })}>
                {t("Retirer la plage")}
              </Button>
            ) : null}
          </li>
        ))}
      </ul>

      <AlertDialog open={Boolean(absence)} onOpenChange={(open) => { if (!open && !busy) { setAbsence(null); setError("") } }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("Remplacer le validateur")}</AlertDialogTitle>
            <AlertDialogDescription>{t("Les candidats déjà convoqués recevront un e-mail de mise à jour.")}</AlertDialogDescription>
          </AlertDialogHeader>
          {absence ? <ul className="space-y-1 text-sm tabular-nums">
            <li>{absence.same_time} {t("entretiens repris à la même heure")}</li>
            <li>{absence.moved} {t("entretiens déplacés à un autre horaire")}</li>
            <li>{absence.postponed} {t("entretiens à reprogrammer")}</li>
          </ul> : null}
          {error ? <p role="alert" className="text-sm text-destructive">{t(error)}</p> : null}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={busy}>{t("Annuler")}</AlertDialogCancel>
            <Button type="button" disabled={busy} onClick={confirm}>{t("Confirmer l’absence")}</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

export function AdminAvailability({ formation, campaignId, validators, revision, onSaved }) {
  const { interviews } = useAdminApi()
  const t = useAdminText()
  const [state, setState] = useState(null)
  const [selected, setSelected] = useState("")
  const [error, setError] = useState("")
  const activeId = validators.some((validator) => validator.id === selected) ? selected : validators[0]?.id

  useEffect(() => {
    if (!activeId) return
    const controller = new AbortController()
    const refresh = () => interviews.getAvailability(formation, campaignId, { signal: controller.signal })
      .then(({ data }) => {
        setState(data)
        setError("")
        if (data.revision !== revision) onSaved()
      })
      .catch((failure) => { if (!controller.signal.aborted) setError(failure.message) })
    void refresh()
    const timer = setInterval(refresh, 30000)
    return () => { clearInterval(timer); controller.abort() }
  }, [activeId, campaignId, formation, interviews, onSaved, revision])

  const overdue = validators.filter((validator) => state?.validators?.[validator.id]?.some((window) => window.overdue))
  const uncovered = validators.filter((validator) => state?.validators?.[validator.id]?.some((window) => window.unavailable && window.booked))

  async function change(payload) {
    const { data } = await interviews.updateAvailability(formation, {
      campaign_id: campaignId, validator_id: activeId, revision: state.revision, ...payload,
    })
    if (payload.preview !== true) {
      if (data.validators) setState(data)
      onSaved()
    }
    return data
  }

  if (!activeId) return null
  return (
    <section className="space-y-3 rounded-xl border bg-card p-4" aria-labelledby="availability-heading">
      <h3 id="availability-heading" className="font-semibold">{t("Disponibilités des validateurs")}</h3>
      <p className="text-sm text-muted-foreground">{t("Les plages sont en heure de Dakar.")}</p>
      {overdue.length ? <p role="alert" className="text-sm text-red-700 dark:text-red-300">{t("Présence à confirmer")} · {overdue.map((validator) => validator.name).join(", ")}</p> : null}
      {uncovered.length ? <p role="alert" className="text-sm text-red-700 dark:text-red-300">{t("Remplacement à terminer")} · {uncovered.map((validator) => validator.name).join(", ")}</p> : null}
      {error ? <p role="alert" className="text-sm text-destructive">{t(error)}</p> : null}
      <div className="max-w-sm space-y-1">
        <Label htmlFor="availability-validator">{t("Validateur")}</Label>
        <select id="availability-validator" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          value={activeId} onChange={(event) => setSelected(event.target.value)}>
          {validators.map((validator) => <option key={validator.id} value={validator.id}>{validator.name}</option>)}
        </select>
      </div>
      {state?.validators ? <AvailabilityWindows key={activeId} admin windows={state.validators[activeId] || []} onChange={change} /> : null}
    </section>
  )
}

export function MyAvailability() {
  const { interviews } = useAdminApi()
  const t = useAdminText()
  const [workspaces, setWorkspaces] = useState([])
  const [selected, setSelected] = useState("")
  const [error, setError] = useState("")
  const workspace = workspaces.find((item) => item.id === selected) || workspaces[0]

  const refresh = useCallback(async (signal) => {
    try {
      const { data } = await interviews.getMyAvailability({ signal })
      setWorkspaces(data)
      setError("")
    } catch (failure) {
      if (!signal?.aborted) setError(failure.message)
    }
  }, [interviews])

  useEffect(() => {
    const controller = new AbortController()
    void refresh(controller.signal)
    const timer = setInterval(() => refresh(controller.signal), 30000)
    return () => { clearInterval(timer); controller.abort() }
  }, [refresh])

  async function change(payload) {
    const { data } = await interviews.updateMyAvailability({
      formation: workspace.formation, campaign_id: workspace.campaign_id, revision: workspace.revision, ...payload,
    })
    setWorkspaces((current) => current.map((item) => item.id === workspace.id ? { ...item, ...data } : item))
    return data
  }

  if (!workspace && !error) return null
  return (
    <section className="space-y-3 rounded-xl border bg-card p-4" aria-labelledby="my-availability-heading">
      <h2 id="my-availability-heading" className="font-semibold">{t("Mes disponibilités")}</h2>
      <p className="text-sm text-muted-foreground">{t("Les plages sont en heure de Dakar.")}</p>
      {error ? <p role="alert" className="text-sm text-destructive">{t(error)}</p> : null}
      {workspace ? <>
        <Label htmlFor="my-availability-referential">{t("Référentiel")}</Label>
        <select id="my-availability-referential" className="ml-2 max-w-full rounded-md border border-input bg-background p-2 text-sm"
          value={workspace.id} onChange={(event) => setSelected(event.target.value)}>
          {workspaces.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <AvailabilityWindows key={workspace.id} windows={Object.values(workspace.validators)[0] || []} onChange={change} />
      </> : null}
    </section>
  )
}
