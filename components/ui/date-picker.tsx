"use client"

import * as React from "react"
import { format } from "date-fns"
import { fr, enGB } from "date-fns/locale"
import { useLocale } from "next-intl"
import useSiteText from "@/components/i18n/use-site-text"
import { Calendar as CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type DatePickerProps = {
  id?: string
  "aria-describedby"?: string
  date?: Date
  setDate?: (date: Date | undefined) => void
  selected?: Date
  onSelect?: (date: Date | undefined) => void
  disabled?: (date: Date) => boolean
  placeholder?: string
  displayFormat?: string
}

export function DatePicker({
  id,
  "aria-describedby": describedBy,
  date,
  setDate,
  selected,
  onSelect,
  disabled,
  placeholder,
  displayFormat = "PPP",
}: DatePickerProps) {
  const english = useLocale() === "en"
  const text = useSiteText()
  const [open, setOpen] = React.useState(false)
  const resolvedDate = date ?? selected
  const handleSelect = setDate ?? onSelect ?? (() => {})

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          id={id}
          aria-describedby={describedBy}
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal",
            !resolvedDate && "text-muted-foreground"
          )}
        >
          <CalendarIcon aria-hidden="true" className="mr-2 h-4 w-4" />
          {resolvedDate ? format(resolvedDate, displayFormat, { locale: english ? enGB : fr }) : <span>{placeholder ? text(placeholder) : english ? "Pick a date" : "Choisissez une date"}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          defaultMonth={resolvedDate}
          selected={resolvedDate}
          onSelect={(day) => {
            handleSelect(day)
            setOpen(false)
          }}
          disabled={disabled}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}


