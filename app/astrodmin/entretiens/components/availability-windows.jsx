"use client"

import { useCallback, useEffect, useId, useState } from "react"
import { useAdminApi } from "@/app/hooks/useAdminApi"
import useAdminText from "@/components/i18n/use-admin-text"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { PaginationControls } from "@/components/ui/pagination-controls"
import { AvailabilityPeriodForm, PeriodSummary } from "./availability-period-form"
import { formatPlanningDate, PlanningDatePicker, PlanningTimeInput } from "./planning-fields"

const PAGE_SIZE = 7
const needsAttention = (window) => Boolean((window.can_confirm && !window.ready_at) || (window.unavailable && window.booked))

function AvailabilityWindows({ windows, period, revision, onChange, admin = false }) {
  const t = useAdminText()
  const id = useId()
  const [date, setDate] = useState("")
  const [start, setStart] = useState("09:00")
  const [end, setEnd] = useState("12:00")
  const [customOpen, setCustomOpen] = useState(false)
  const [replacement, setReplacement] = useState(null)
  const [repeats, setRepeats] = useState(false)
  const [page, setPage] = useState(1)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [absence, setAbsence] = useState(null)
  const currentPage = Math.min(page, Math.max(1, Math.ceil(windows.length / PAGE_SIZE)))
  const firstWindow = (currentPage - 1) * PAGE_SIZE
  const orderedWindows = admin
    ? [...windows].sort((left, right) => Number(needsAttention(right)) - Number(needsAttention(left)))
    : windows
  const visibleWindows = orderedWindows.slice(firstWindow, firstWindow + PAGE_SIZE)

  async function act(payload) {
    setBusy(true)
    setError("")
    setNotice("")
    try {
      const result = await onChange(payload)
      if (result?.added != null) {
        setPage(1)
        setNotice(payload.operation === "replace_period"
          ? t("Disponibilités remplacées. {value0} plage(s) retirée(s), {value1} ajoutée(s).", { value0: result.removed, value1: result.added })
          : result.added
            ? t("{value0} nouvelle(s) plage(s) confirmée(s).", { value0: result.added })
            : t("Les plages de cette période sont déjà enregistrées."))
      }
      return result
    }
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

  async function confirmCustomPeriod(value) {
    if (await act({ operation: "add_period", period: value })) {
      setRepeats(false)
      setCustomOpen(false)
    }
  }

  async function replacePeriod(value) {
    if (await act({ operation: "replace_period", period: value, revision: replacement.revision })) {
      setReplacement(null)
    }
  }

  return (
    <div className="space-y-4">
      {period ? (
        <div className="space-y-3">
          {!admin ? <PeriodSummary period={period} /> : null}
          <div className="flex flex-wrap gap-2">
            <Button type="button" disabled={busy} onClick={() => act({ operation: "use_period" })}>
              {t("Disponible sur toute la période")}
            </Button>
            {windows.some((window) => window.booked === 0 && !window.unavailable) ? (
              <Button type="button" variant="outline" disabled={busy} aria-expanded={Boolean(replacement)}
                onClick={() => {
                  setReplacement(replacement ? null : { period, revision })
                  setCustomOpen(false)
                  setError("")
                }}>
                {t(admin ? "Modifier les disponibilités" : "Modifier mes disponibilités")}
              </Button>
            ) : null}
            <Button type="button" variant="outline" aria-expanded={customOpen} aria-controls={id + "-custom"}
              disabled={busy} onClick={() => {
                setReplacement(null)
                setCustomOpen(!customOpen)
                setError("")
              }}>{t("Ajouter des disponibilités personnalisées")}</Button>
          </div>
        </div>
      ) : null}
      {replacement ? (
        <div className="space-y-3 rounded-lg border border-amber-500/40 bg-muted/20 p-3">
          <p className="text-sm text-muted-foreground">{t("Choisissez les nouvelles plages. Les plages avec des entretiens affectés restent réservées.")}</p>
          <AvailabilityPeriodForm initialPeriod={replacement.period} busy={busy} error={error} submitLabel="Remplacer les plages libres"
            onSubmit={replacePeriod} onCancel={() => { setReplacement(null); setError("") }} />
        </div>
      ) : null}
      {(!period || customOpen) ? (
        <div id={id + "-custom"} className="space-y-3 rounded-lg border bg-muted/20 p-3">
          <div className="flex items-center gap-2">
            <Checkbox id={id + "-repeat"} checked={repeats} disabled={busy} onCheckedChange={(checked) => setRepeats(checked === true)} />
            <Label htmlFor={id + "-repeat"}>{t("Répéter sur plusieurs jours")}</Label>
          </div>
          {repeats ? (
            <AvailabilityPeriodForm initialPeriod={period} busy={busy} submitLabel="Confirmer les plages"
              onSubmit={confirmCustomPeriod} />
          ) : (
            <form className="flex flex-wrap items-end gap-3" onSubmit={async (event) => {
              event.preventDefault()
              if (!date) return
              await act({ operation: "add", start: `${date}T${start}`, end: `${date}T${end}` })
            }}>
              <div className="w-40 space-y-1"><Label htmlFor={id + "-date"}>{t("Jour")}</Label>
                <PlanningDatePicker id={id + "-date"} value={date} onChange={setDate} /></div>
              <div className="w-24 space-y-1"><Label htmlFor={id + "-start"}>{t("Début")}</Label>
                <PlanningTimeInput id={id + "-start"} required value={start} onChange={(event) => setStart(event.target.value)} /></div>
              <div className="w-24 space-y-1"><Label htmlFor={id + "-end"}>{t("Fin")}</Label>
                <PlanningTimeInput id={id + "-end"} required value={end} onChange={(event) => setEnd(event.target.value)} /></div>
              <Button type="submit" variant="outline" disabled={busy || !date}>{t("Confirmer la plage")}</Button>
            </form>
          )}
        </div>
      ) : null}
      {error && !absence && !replacement ? <p role="alert" className="text-sm text-destructive">{t(error)}</p> : null}
      {notice ? <p role="status" className="text-sm text-emerald-800 dark:text-emerald-300">{notice}</p> : null}
      {windows.length
        ? <h4 className="text-sm font-semibold">{t("Plages confirmées")}</h4>
        : <p className="text-sm text-muted-foreground">{t("Aucune disponibilité confirmée.")}</p>}
      <ul className="divide-y">
        {visibleWindows.map((window) => (
          <li key={window.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
            <div className="min-w-0 grow">
              <p className="font-medium tabular-nums">{formatPlanningDate(window.start)} · {window.start.slice(11, 16)} – {window.end.slice(11, 16)}</p>
              <p className={admin && window.overdue ? "font-medium text-red-700 dark:text-red-300" : "text-muted-foreground"}>
                {window.booked} {t("entretien(s)")} · {t(window.unavailable ? "Indisponible" : admin && window.ready_at ? "Présence confirmée" : admin && window.overdue ? "Présence à confirmer" : "Disponibilité confirmée")}
              </p>
            </div>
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
      {windows.length > PAGE_SIZE ? (
        <PaginationControls page={currentPage} pageSize={PAGE_SIZE} totalItems={windows.length} itemLabel={t("plages")} onPageChange={setPage} />
      ) : null}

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
  const [periodEditor, setPeriodEditor] = useState(null)
  const [periodError, setPeriodError] = useState("")
  const [savingPeriod, setSavingPeriod] = useState(false)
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

  async function savePeriod(period) {
    setSavingPeriod(true)
    setPeriodError("")
    try {
      await change({ operation: "set_period", period, revision: periodEditor.revision })
      setPeriodEditor(null)
    } catch (failure) {
      setPeriodError(failure.message)
    } finally {
      setSavingPeriod(false)
    }
  }

  if (!activeId) return null
  return (
    <section className="space-y-3 rounded-xl border bg-card p-4" aria-labelledby="availability-heading">
      <h3 id="availability-heading" className="font-semibold">{t("Disponibilités des validateurs")}</h3>
      <p className="text-sm text-muted-foreground">{t("Les plages sont en heure de Dakar.")}</p>
      {overdue.length ? <p role="alert" className="text-sm text-red-700 dark:text-red-300">{t("Présence à confirmer")} · {overdue.map((validator) => validator.name).join(", ")}</p> : null}
      {uncovered.length ? <p role="alert" className="text-sm text-red-700 dark:text-red-300">{t("Remplacement à terminer")} · {uncovered.map((validator) => validator.name).join(", ")}</p> : null}
      {error ? <p role="alert" className="text-sm text-destructive">{t(error)}</p> : null}
      {state?.validators ? <>
        <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <h4 className="text-sm font-semibold">{t("Période commune des entretiens")}</h4>
              {periodEditor ? <p className="text-sm text-muted-foreground">{t("Ce calendrier sert de base aux confirmations des validateurs.")}</p> : null}
              {state.period ? <PeriodSummary period={state.period} /> : null}
            </div>
            {!periodEditor ? (
              <Button type="button" variant="outline" size="sm" onClick={() => {
                setPeriodError("")
                setPeriodEditor({ period: state.period, revision: state.revision })
              }}>
                {t(state.period ? "Modifier la période" : "Définir la période")}
              </Button>
            ) : null}
          </div>
          {periodEditor ? (
            <AvailabilityPeriodForm initialPeriod={periodEditor.period} busy={savingPeriod} error={periodError} submitLabel="Enregistrer la période"
              onSubmit={savePeriod} onCancel={() => setPeriodEditor(null)} />
          ) : null}
        </div>
        <div className="max-w-sm space-y-1">
          <Label htmlFor="availability-validator">{t("Disponibilités de")}</Label>
          <select id="availability-validator" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={activeId} onChange={(event) => setSelected(event.target.value)}>
            {validators.map((validator) => <option key={validator.id} value={validator.id}>{validator.name}</option>)}
          </select>
        </div>
        <AvailabilityWindows key={activeId} admin period={state.period} revision={state.revision}
          windows={state.validators[activeId] || []} onChange={change} />
      </> : null}
    </section>
  )
}

function useMyAvailability() {
  const { interviews } = useAdminApi()
  const [workspaces, setWorkspaces] = useState([])
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  const refresh = useCallback(async (signal) => {
    try {
      const { data } = await interviews.getMyAvailability({ signal })
      setWorkspaces((current) => {
        const currentById = new Map(current.map((item) => [item.id, item]))
        return data.map((item) => {
          const previous = currentById.get(item.id)
          return previous && previous.revision > item.revision ? previous : item
        })
      })
      setError("")
    } catch (failure) {
      if (!signal?.aborted) setError(failure.message)
    } finally {
      if (!signal?.aborted) setLoading(false)
    }
  }, [interviews])

  useEffect(() => {
    const controller = new AbortController()
    void refresh(controller.signal)
    const timer = setInterval(() => refresh(controller.signal), 30000)
    return () => { clearInterval(timer); controller.abort() }
  }, [refresh])

  async function change(workspace, payload) {
    const { data } = await interviews.updateMyAvailability({
      formation: workspace.formation, campaign_id: workspace.campaign_id, revision: workspace.revision, ...payload,
    })
    setWorkspaces((current) => current.map((item) =>
      item.id === workspace.id && data.revision >= item.revision ? { ...item, ...data } : item))
    return data
  }

  return { workspaces, error, loading, change }
}

export function MyAvailability() {
  const t = useAdminText()
  const { workspaces, error, loading, change } = useMyAvailability()
  const [selected, setSelected] = useState("")
  const workspace = workspaces.find((item) => item.id === selected) || workspaces[0]

  return (
    <section className="space-y-3 rounded-xl border bg-card p-4" aria-labelledby="my-availability-heading">
      <h2 id="my-availability-heading" className="font-semibold">{t("Disponibilités par référentiel")}</h2>
      <p className="text-sm text-muted-foreground">{t("Les plages sont en heure de Dakar.")}</p>
      {error ? <p role="alert" className="text-sm text-destructive">{t(error)}</p> : null}
      {loading ? <p role="status" className="text-sm text-muted-foreground">{t("Chargement des disponibilités…")}</p> : null}
      {!loading && !workspace && !error ? <p className="text-sm text-muted-foreground">{t("Aucun référentiel ne vous est encore attribué.")}</p> : null}
      {workspace ? <>
        <Label htmlFor="my-availability-referential">{t("Référentiel")}</Label>
        <select id="my-availability-referential" className="ml-2 max-w-full rounded-md border border-input bg-background p-2 text-sm"
          value={workspace.id} onChange={(event) => setSelected(event.target.value)}>
          {workspaces.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      <AvailabilityWindows key={workspace.id} period={workspace.period} revision={workspace.revision}
        windows={Object.values(workspace.validators)[0] || []} onChange={(payload) => change(workspace, payload)} />
      </> : null}
    </section>
  )
}

export function MyInterviewPresence({ campaignId }) {
  const t = useAdminText()
  const { workspaces, error, change } = useMyAvailability()
  const [busy, setBusy] = useState(false)
  const [failure, setFailure] = useState("")
  const workspace = workspaces.find((item) => item.id === campaignId)
  const windows = Object.values(workspace?.validators || {})[0] || []
  const active = windows.filter((window) => window.booked > 0 && !window.unavailable && (window.can_confirm || window.ready_at))

  async function confirm(windowId) {
    setBusy(true)
    setFailure("")
    try {
      await change(workspace, { operation: "ready", window_id: windowId })
    } catch (reason) {
      setFailure(reason.message)
    } finally {
      setBusy(false)
    }
  }

  if (!active.length && !error && !failure) return null
  return (
    <div className="w-full space-y-2 border-t border-orange-200 pt-3 dark:border-orange-900">
      {error || failure ? <p role="alert" className="text-sm text-destructive">{t(failure || error)}</p> : null}
      {active.map((window) => (
        <div key={window.id} className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm">
            <p className="font-medium tabular-nums">{formatPlanningDate(window.start)} · {window.start.slice(11, 16)} – {window.end.slice(11, 16)}</p>
            <p className="text-muted-foreground">{t(window.ready_at ? "Présence confirmée" : "Présence à confirmer")}</p>
          </div>
          {!window.ready_at ? <Button type="button" size="sm" disabled={busy} onClick={() => confirm(window.id)}>{t("Je suis prêt")}</Button> : null}
        </div>
      ))}
    </div>
  )
}
