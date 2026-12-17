"use client"

import { format, parseISO } from "date-fns"
import { DatePicker } from "@/components/ui/date-picker"
import { Input } from "@/components/ui/input"

const DATE_FORMAT = "dd/MM/yyyy"
const appointmentFormat = new Intl.DateTimeFormat("fr-FR", {
  dateStyle: "short", timeStyle: "short", timeZone: "Africa/Dakar", hourCycle: "h23",
})

export function formatPlanningDate(value) {
  return format(parseISO(value.slice(0, 10)), DATE_FORMAT)
}

export function formatPlanningAppointment(value) {
  return value ? appointmentFormat.format(new Date(value + "Z")) : "—"
}

export function PlanningDatePicker({ value, onChange, ...props }) {
  return <DatePicker {...props} date={value ? parseISO(value) : undefined}
    setDate={(day) => onChange(day ? format(day, "yyyy-MM-dd") : "")}
    displayFormat={DATE_FORMAT} placeholder="JJ/MM/AAAA" />
}

export function PlanningTimeInput(props) {
  return <Input type="text" pattern="([01][0-9]|2[0-3]):[0-5][0-9]"
    placeholder="HH:MM" maxLength={5} className="tabular-nums" {...props} />
}
