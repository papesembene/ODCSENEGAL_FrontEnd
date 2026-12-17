"use client"

import { useId, useState } from "react"
import { Plus, X } from "lucide-react"
import useAdminText from "@/components/i18n/use-admin-text"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { formatPlanningDate, PlanningDatePicker, PlanningTimeInput } from "./planning-fields"

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]
const DEFAULT_PERIOD = {
  start_date: "", end_date: "", weekdays: [0, 1, 2, 3, 4, 5],
  ranges: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }],
}

export function PeriodSummary({ period }) {
  const t = useAdminText()
  return (
    <div className="space-y-0.5 text-sm text-muted-foreground">
      <p>{formatPlanningDate(period.start_date)} – {formatPlanningDate(period.end_date)}</p>
      <p>{period.weekdays.map((day) => t(DAYS[day])).join(", ")}</p>
      <p className="tabular-nums">{period.ranges.map(({ start, end }) => start + " – " + end).join(" · ")}</p>
    </div>
  )
}

export function AvailabilityPeriodForm({ initialPeriod, onSubmit, onCancel, submitLabel, busy, error }) {
  const t = useAdminText()
  const id = useId()
  const [period, setPeriod] = useState(initialPeriod ?? DEFAULT_PERIOD)
  const update = (field, value) => setPeriod((current) => ({ ...current, [field]: value }))
  const backwards = period.start_date && period.end_date && period.end_date < period.start_date
  const canSave = period.start_date && period.end_date && !backwards && period.weekdays.length

  function toggleDay(day) {
    update("weekdays", period.weekdays.includes(day)
      ? period.weekdays.filter((selectedDay) => selectedDay !== day) : [...period.weekdays, day])
  }

  function updateRange(index, field, value) {
    update("ranges", period.ranges.map((range, position) => position === index ? { ...range, [field]: value } : range))
  }

  return (
    <form onSubmit={(event) => { event.preventDefault(); if (canSave) void onSubmit(period) }}>
      <fieldset className="space-y-4" disabled={busy}>
        <div className="grid max-w-md gap-3 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor={id + "-start"}>{t("Début de période")}</Label>
            <PlanningDatePicker id={id + "-start"} value={period.start_date} onChange={(day) => update("start_date", day)} />
          </div>
          <div className="space-y-1">
            <Label htmlFor={id + "-end"}>{t("Fin de période")}</Label>
            <PlanningDatePicker id={id + "-end"} value={period.end_date} onChange={(day) => update("end_date", day)} />
          </div>
        </div>
        {backwards ? <p role="status" className="text-sm text-destructive">{t("La fin de période doit suivre son début.")}</p> : null}
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t("Jours concernés")}</legend>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((day, index) => (
              <Button key={day} type="button" size="sm" variant={period.weekdays.includes(index) ? "default" : "outline"}
                aria-pressed={period.weekdays.includes(index)} onClick={() => toggleDay(index)}>{t(day)}</Button>
            ))}
          </div>
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t("Horaires de chaque jour")}</legend>
          {period.ranges.map(({ start, end }, index) => (
            <div key={index} className="flex flex-wrap items-end gap-2">
              <div className="w-24 space-y-1">
                <Label htmlFor={id + "-from-" + index}>{t("Début")}</Label>
                <PlanningTimeInput id={id + "-from-" + index} required value={start} onChange={(event) => updateRange(index, "start", event.target.value)} />
              </div>
              <div className="w-24 space-y-1">
                <Label htmlFor={id + "-to-" + index}>{t("Fin")}</Label>
                <PlanningTimeInput id={id + "-to-" + index} required value={end} onChange={(event) => updateRange(index, "end", event.target.value)} />
              </div>
              {period.ranges.length > 1 ? (
                <Button type="button" variant="ghost" size="icon" aria-label={t("Retirer la plage {value0}", { value0: index + 1 })}
                  onClick={() => update("ranges", period.ranges.filter((_, position) => position !== index))}>
                  <X aria-hidden="true" />
                </Button>
              ) : null}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={() => update("ranges", [...period.ranges, { start: "", end: "" }])}>
            <Plus aria-hidden="true" />{t("Ajouter un horaire")}
          </Button>
        </fieldset>
        {error ? <p role="alert" className="text-sm text-destructive">{t(error)}</p> : null}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={!canSave}>{t(submitLabel)}</Button>
          {onCancel ? <Button type="button" variant="ghost" onClick={onCancel}>{t("Annuler")}</Button> : null}
        </div>
      </fieldset>
    </form>
  )
}
