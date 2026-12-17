"use client"


import { useLocale } from "next-intl"
import useAdminText from "@/components/i18n/use-admin-text"
import { useEffect, useState } from "react"
import { AlertTriangle, Eye, Plus, Shuffle, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatPlanningAppointment, PlanningDatePicker, PlanningTimeInput } from "../../components/planning-fields"

const number = (locale = "fr") => new Intl.NumberFormat(locale === "en" ? "en-GB" : "fr-FR")
const MAX_PER_VALIDATOR = 5000
const FULL_DAY = { day_start: "00:00", day_end: "23:59", breaks: [], skip_sunday: false }

function initialSchedule(data) {
  if (data?.schedule) {
    const { skip_weekends: skipWeekends, ...schedule } = data.schedule
    return { ...schedule, start_date: "", skip_sunday: schedule.skip_sunday ?? skipWeekends ?? true }
  }
  return {
    start_date: "", day_start: "09:00", day_end: "17:00", duration: 15,
    breaks: [{ start: "13:00", end: "14:00" }], skip_sunday: true,
  }
}

export default function DispatchPlanner({ data, validators, disabled, onRun, eligibleRemaining }) {
  const locale = useLocale()

  const adminText = useAdminText()

  const [schedule, setSchedule] = useState(() => initialSchedule(data))
  const [restrictHours, setRestrictHours] = useState(false)
  const [capacity, setCapacity] = useState(() => data?.per_validator || "")
  const [validatorId, setValidatorId] = useState("")
  const [preview, setPreview] = useState(null)
  const [running, setRunning] = useState(false)
  const validatorCount = data?.validators?.length || 0
  const teamCapacity = data?.per_validator || (validatorCount && Math.ceil(eligibleRemaining / validatorCount)) || ""
  const selectedValidator = validators.find((item) => item.id === validatorId)
  const scopeReady = validatorId ? Boolean(selectedValidator) : validators.length > 0
  const planningDisabled = disabled || running || !scopeReady

  useEffect(() => {
    setSchedule(initialSchedule(data))
    setRestrictHours(false)
    setCapacity(teamCapacity)
    setValidatorId("")
    setPreview(null)
    // Reset when the referential workspace changes, not on every refresh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.workspace_id])

  const update = (field, value) => setSchedule((current) => ({ ...current, [field]: value }))
  const updateBreak = (index, field, value) => setSchedule((current) => ({
    ...current, breaks: current.breaks.map((item, key) => (key === index ? { ...item, [field]: value } : item)),
  }))
  function changeValidator(nextId) {
    const validator = validators.find((item) => item.id === nextId)
    setValidatorId(nextId)
    update("start_date", "")
    setCapacity(validator ? Math.min(MAX_PER_VALIDATOR, validator.assigned + eligibleRemaining) || "" : teamCapacity)
  }

  async function submit(event) {
    event.preventDefault()
    const request = {
      revision: data.revision,
      require_availability: true,
      per_validator: Number(capacity),
      ...(validatorId ? { validator_id: validatorId } : {}),
      schedule: {
        ...schedule,
        ...(!restrictHours ? FULL_DAY : { breaks: schedule.breaks.filter((item) => item.start && item.end) }),
        duration: Number(schedule.duration),
      },
    }
    setRunning(true)
    const result = await onRun({ ...request, preview: true })
    setRunning(false)
    if (result) setPreview({ ...result, request })
  }

  async function confirm() {
    setRunning(true)
    const result = await onRun({ ...preview.request, seed: preview.seed, plan: preview.plan })
    setRunning(false)
    if (result) setPreview(null)
  }

  return (
    <>
      <form className="space-y-4" onSubmit={submit}>
        <div className="space-y-2 sm:max-w-sm">
          <Label htmlFor="dispatch-validator">{adminText("Affecter les candidats restants à")}</Label>
          <select id="dispatch-validator" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            value={validatorId} disabled={disabled || running || !validators.length}
            onChange={(event) => changeValidator(event.target.value)}>
            <option value="">{adminText("Tous les validateurs sélectionnés")}</option>
            {validators.map((validator) => <option key={validator.id} value={validator.id}>{validator.name}</option>)}
          </select>
        </div>
        <fieldset disabled={planningDisabled} className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="dispatch-start-date">{adminText("Date de départ (facultative)")}</Label>
            <div className="flex gap-2">
              <PlanningDatePicker id="dispatch-start-date" value={schedule.start_date}
                aria-describedby="dispatch-start-date-help" onChange={(value) => update("start_date", value)} />
              {schedule.start_date ? (
                <Button type="button" variant="outline" size="icon" className="shrink-0"
                  aria-label={adminText("Effacer la date")} onClick={() => update("start_date", "")}>
                  <X aria-hidden="true" />
                </Button>
              ) : null}
            </div>
            <p id="dispatch-start-date-help" className="text-xs text-muted-foreground">
              {adminText("Laissez vide pour utiliser les premières plages confirmées.")}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="dispatch-duration">{adminText("Durée d’un entretien (min)")}</Label>
            <Input id="dispatch-duration" type="number" min={5} max={180} required value={schedule.duration} onChange={(event) => update("duration", event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="per-validator">{adminText("Maximum par validateur")}</Label>
            <Input id="per-validator" type="number" min={1} max={MAX_PER_VALIDATOR} required value={capacity} onChange={(event) => setCapacity(event.target.value)} />
          </div>
        </fieldset>
        <div className="flex items-center gap-2">
          <Checkbox id="dispatch-restrict-hours" checked={restrictHours} disabled={planningDisabled}
            onCheckedChange={(checked) => setRestrictHours(checked === true)} />
          <Label htmlFor="dispatch-restrict-hours">{adminText("Limiter les horaires (facultatif)")}</Label>
        </div>
        {restrictHours ? (
          <fieldset disabled={planningDisabled} className="grid gap-3 rounded-lg border bg-muted/20 p-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="dispatch-day-start">{adminText("Début de journée")}</Label>
              <PlanningTimeInput id="dispatch-day-start" required value={schedule.day_start} onChange={(event) => update("day_start", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="dispatch-day-end">{adminText("Fin de journée")}</Label>
              <PlanningTimeInput id="dispatch-day-end" required value={schedule.day_end} onChange={(event) => update("day_end", event.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <span className="text-sm font-medium">{adminText("Pauses")}</span>
              <div className="flex flex-wrap items-center gap-2">
                {schedule.breaks.map((item, index) => (
                  <div key={index} className="flex items-center gap-1 rounded-lg border bg-muted/30 p-1">
                    <PlanningTimeInput aria-label={adminText("Début de la pause {value0}", {value0: index + 1})} required className="h-8 w-28" value={item.start} onChange={(event) => updateBreak(index, "start", event.target.value)} />
                    <span className="text-muted-foreground">–</span>
                    <PlanningTimeInput aria-label={adminText("Fin de la pause {value0}", {value0: index + 1})} required className="h-8 w-28" value={item.end} onChange={(event) => updateBreak(index, "end", event.target.value)} />
                    <Button type="button" variant="ghost" size="icon" className="size-8" aria-label={adminText("Retirer la pause {value0}", {value0: index + 1})}
                      onClick={() => update("breaks", schedule.breaks.filter((_, key) => key !== index))}><X className="size-4" /></Button>
                  </div>
                ))}
                {schedule.breaks.length < 5 ? (
                  <Button type="button" variant="outline" size="sm" onClick={() => update("breaks", [...schedule.breaks, { start: "", end: "" }])}>
                    <Plus aria-hidden="true" />{adminText("Ajouter une pause")}</Button>
                ) : null}
              </div>
            </div>
            <Label htmlFor="dispatch-sunday" className="flex items-center gap-2 font-normal">
              <Checkbox id="dispatch-sunday" checked={schedule.skip_sunday} disabled={planningDisabled}
                onCheckedChange={(checked) => update("skip_sunday", checked === true)} />
              {adminText("Pas d’entretien le dimanche")}</Label>
          </fieldset>
        ) : null}
        <div className="flex">
          <Button type="submit" className="ml-auto" disabled={planningDisabled}>
            <Eye aria-hidden="true" />{(running && !preview ? adminText("Calcul…") : adminText("Prévisualiser la répartition"))}
          </Button>
        </div>
      </form>

      <Dialog open={Boolean(preview)} onOpenChange={(open) => { if (!open && !running) setPreview(null) }}>
        <DialogContent className="flex max-h-[90dvh] flex-col gap-0 p-0 sm:max-w-3xl">
          <DialogHeader className="border-b px-5 py-4 pr-12">
            <DialogTitle>{adminText("Aperçu de la répartition")}</DialogTitle>
            <DialogDescription>{adminText("Rien n’est enregistré tant que vous n’avez pas confirmé. Les horaires sont en heure de Dakar.")}</DialogDescription>
          </DialogHeader>
          {preview ? (
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
              <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <div className="rounded-lg bg-muted/50 px-3 py-2"><dt className="text-xs text-muted-foreground">{adminText("Nouvelles affectations")}</dt><dd className="text-lg font-semibold tabular-nums">{number(locale).format(preview.new_assignments)}</dd></div>
                <div className="rounded-lg bg-muted/50 px-3 py-2"><dt className="text-xs text-muted-foreground">{adminText("Validateurs")}</dt><dd className="text-lg font-semibold tabular-nums">{number(locale).format(preview.validators.length)}</dd></div>
                <div className="rounded-lg bg-muted/50 px-3 py-2"><dt className="text-xs text-muted-foreground">{adminText("Durée d’un entretien")}</dt><dd className="text-lg font-semibold tabular-nums">{preview.schedule.duration} {adminText("min")}</dd></div>
              </dl>
              {preview.unassigned > 0 ? (
                <p className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-400/10 dark:text-amber-200">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  {number(locale).format(preview.unassigned)} {adminText("candidat(s) restent à planifier. Vérifiez les disponibilités et le maximum par validateur.")}</p>
              ) : null}
              {!preview.new_assignments && !preview.unassigned ? (
                <p className="rounded-lg border bg-muted/40 p-3 text-sm text-muted-foreground">
                  {adminText("Tous les candidats sont déjà affectés. Utilisez « Déplacer » dans l’onglet Candidats pour modifier un rendez-vous.")}</p>
              ) : null}
              <ul className="space-y-2">
                {preview.validators.map((validator) => (
                  <li key={validator.id} className="rounded-lg border">
                    <details>
                      <summary className="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
                        <span className="min-w-0 flex-1 font-medium">{validator.name}</span>
                        <span className="text-sm tabular-nums"><strong>+{validator.new}</strong> <span className="text-muted-foreground">({validator.existing} {adminText("déjà affecté(s))")}</span></span>
                        <span className="text-sm text-muted-foreground">{(validator.new ? `${formatPlanningAppointment(validator.first)} → ${formatPlanningAppointment(validator.last)}` : adminText("Aucun nouveau créneau"))}</span>
                      </summary>
                      {(validator.candidates?.length ? (
                        <ol className="max-h-56 divide-y overflow-y-auto border-t text-sm">
                          {validator.candidates.map((row, index) => (
                            <li key={index} className="flex justify-between gap-3 px-4 py-1.5">
                              <span className="truncate capitalize">{row.name || adminText("Candidat")}</span>
                              <span className="shrink-0 tabular-nums text-muted-foreground">{formatPlanningAppointment(row.at)}</span>
                            </li>
                          ))}
                        </ol>
                      ) : null)}
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
          <DialogFooter className="border-t px-5 py-3">
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={running}>{adminText("Retour aux paramètres")}</Button>
            </DialogClose>
            <Button type="button" onClick={confirm} disabled={running || !preview?.new_assignments}>
              <Shuffle aria-hidden="true" />{(running ? adminText("Enregistrement…") : adminText("Confirmer la répartition"))}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
