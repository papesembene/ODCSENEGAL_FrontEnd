"use client"

import { findTraining } from "@/lib/training-catalog"
import { useTrainingCatalog } from "./training-catalog-provider"
import { useLocale } from "next-intl"
import { localizeTrainingName } from "@/lib/training-localization"

export default function TrainingName({ value }) {
  const { items } = useTrainingCatalog()
  const locale = useLocale()
  return localizeTrainingName(findTraining(value, items)?.title || value, items, locale) || "-"
}
