"use client"

import { useId, useState } from "react"
import { Plus, X } from "lucide-react"
import useAdminText from "@/components/i18n/use-admin-text"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { formatPlanningDate, PlanningDatePicker, PlanningTimeInput } from "./planning-fields"

const DAYS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"]
const DEFAULT_RANGES = [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }]
const DEFAULT_PERIOD = { start_date: "", end_date: "", weekdays: [0, 1, 2, 3, 4, 5], ranges: DEFAULT_RANGES }

function schedulesFor(period) {
  return period.weekday_ranges ?? period.weekdays.map((weekday) => ({ weekday, ranges: period.ranges }))
}

export function PeriodSummary({ period }) {
  const t = useAdminText()
  const schedules = schedulesFor(period)
  return (
    <div className="space-y-0.5 text-sm text-muted-foreground">
      <p>{formatPlanningDate(period.start_date)} – {formatPlanningDate(period.end_date)}</p>
      {schedules.map(({ weekday, ranges }) => (
        <p key={weekday}>{t(DAYS[weekday])} · <span className="tabular-nums">{ranges.map(({ start, end }) => `${start} – ${end}`).join(" · ")}</span></p>
      ))}
    </div>
  )
}

export function AvailabilityPeriodForm({ initialPeriod, onSubmit, onCancel, submitLabel, busy, error }) {
  const t = useAdminText()
  const id = useId()
  const [period, setPeriod] = useState(() => {
    const initial = initialPeriod ?? DEFAULT_PERIOD
    return { start_date: initial.start_date, end_date: initial.end_date, weekday_ranges: schedulesFor(initial) }
  })
  const update = (field, value) => setPeriod((current) => ({ ...current, [field]: value }))
  const backwards = period.start_date && period.end_date && period.end_date < period.start_date
  const canSave = period.start_date && period.end_date && !backwards && period.weekday_ranges.length > 0 &&
    period.weekday_ranges.every(({ ranges }) => ranges.length > 0 && ranges.every(({ start, end }) => start && end))

  function toggleDay(weekday) {
    const selected = period.weekday_ranges.some((day) => day.weekday === weekday)
    const weekdayRanges = selected
      ? period.weekday_ranges.filter((day) => day.weekday !== weekday)
      : [...period.weekday_ranges, { weekday, ranges: [{ start: "09:00", end: "12:00" }] }]
    update("weekday_ranges", weekdayRanges.sort((left, right) => left.weekday - right.weekday))
  }

  function updateRange(weekday, index, field, value) {
    update("weekday_ranges", period.weekday_ranges.map((day) => day.weekday === weekday
      ? { ...day, ranges: day.ranges.map((range, position) => position === index ? { ...range, [field]: value } : range) }
      : day))
  }

  function updateRanges(weekday, ranges) {
    update("weekday_ranges", period.weekday_ranges.map((day) => day.weekday === weekday ? { ...day, ranges } : day))
  }

  return (
    <form onSubmit={(event) => { event.preventDefault(); if (canSave) void onSubmit(period) }}>
      <fieldset className="space-y-4" disabled={busy}>
        <div className="grid max-w-md gap-3 sm:grid-cols-2">
          <div className="space-y-1"><Label htmlFor={id + "-start"}>{t("Début de période")}</Label><PlanningDatePicker id={id + "-start"} value={period.start_date} onChange={(day) => update("start_date", day)} /></div>
          <div className="space-y-1"><Label htmlFor={id + "-end"}>{t("Fin de période")}</Label><PlanningDatePicker id={id + "-end"} value={period.end_date} onChange={(day) => update("end_date", day)} /></div>
        </div>
        {backwards ? <p role="status" className="text-sm text-destructive">{t("La fin de période doit suivre son début.")}</p> : null}
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">{t("Jours et horaires")}</legend>
          <div className="flex flex-wrap gap-2">
            {DAYS.map((day, weekday) => {
              const selected = period.weekday_ranges.some((item) => item.weekday === weekday)
              return <Button key={day} type="button" size="sm" variant={selected ? "default" : "outline"} aria-pressed={selected} onClick={() => toggleDay(weekday)}>{t(day)}</Button>
            })}
          </div>
          {period.weekday_ranges.map(({ weekday, ranges }) => (
            <fieldset key={weekday} className="space-y-2 rounded-md border px-3 pb-3">
              <legend className="px-1 text-sm font-medium">{t(DAYS[weekday])}</legend>
              {ranges.map(({ start, end }, index) => (
                <div key={index} className="flex flex-wrap items-end gap-2">
                  <div className="w-24 space-y-1"><Label htmlFor={`${id}-${weekday}-from-${index}`}>{t("Début")}</Label><PlanningTimeInput id={`${id}-${weekday}-from-${index}`} required value={start} onChange={(event) => updateRange(weekday, index, "start", event.target.value)} /></div>
                  <div className="w-24 space-y-1"><Label htmlFor={`${id}-${weekday}-to-${index}`}>{t("Fin")}</Label><PlanningTimeInput id={`${id}-${weekday}-to-${index}`} required value={end} onChange={(event) => updateRange(weekday, index, "end", event.target.value)} /></div>
                  {ranges.length > 1 ? <Button type="button" variant="ghost" size="icon" aria-label={t("Retirer la plage {value0}", { value0: index + 1 })} onClick={() => updateRanges(weekday, ranges.filter((_, position) => position !== index))}><X aria-hidden="true" /></Button> : null}
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={() => updateRanges(weekday, [...ranges, { start: "", end: "" }])}><Plus aria-hidden="true" />{t("Ajouter un horaire")}</Button>
            </fieldset>
          ))}
        </fieldset>
        {error ? <p role="alert" className="text-sm text-destructive">{t(error)}</p> : null}
        <div className="flex flex-wrap gap-2"><Button type="submit" disabled={!canSave}>{t(submitLabel)}</Button>{onCancel ? <Button type="button" variant="ghost" onClick={onCancel}>{t("Annuler")}</Button> : null}</div>
      </fieldset>
    </form>
  )
}
