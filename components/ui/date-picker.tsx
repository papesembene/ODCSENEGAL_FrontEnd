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
  date?: Date
  setDate?: (date: Date | undefined) => void
  selected?: Date
  onSelect?: (date: Date | undefined) => void
  disabled?: (date: Date) => boolean
  placeholder?: string
}

export function DatePicker({
  date,
  setDate,
  selected,
  onSelect,
  disabled,
  placeholder,
}: DatePickerProps) {
  const english = useLocale() === "en"
  const text = useSiteText()
  const resolvedDate = date ?? selected
  const handleSelect = setDate ?? onSelect ?? (() => {})

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal",
            !resolvedDate && "text-muted-foreground"
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {resolvedDate ? format(resolvedDate, "PPP", { locale: english ? enGB : fr }) : <span>{placeholder ? text(placeholder) : english ? "Pick a date" : "Choisissez une date"}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={resolvedDate}
          onSelect={handleSelect}
          disabled={disabled}
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}


