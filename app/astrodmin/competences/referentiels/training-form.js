export const TRAINING_STATUSES = { published: "Publié", draft: "Brouillon", archived: "Archivé" }
export const TRAINING_FIELDS = [
  { name: "title", label: "Nom du référentiel", max: 200, required: true },
  { name: "durationMonths", label: "Durée (mois)", type: "number", min: 1, max: 36, required: true },
  { name: "level", label: "Niveau requis", max: 500, required: true,
    placeholder: "Ex. Troisième (avec ou sans BFEM), Bac, Licence ou Aucun niveau requis" },
  { name: "location", label: "Lieu ou mode de formation", max: 300 },
  { name: "startDate", label: "Début prévu", max: 100 },
  { name: "endDate", label: "Fin prévue", max: 100 },
  { name: "displayOrder", label: "Ordre d'affichage", type: "number", min: 0, max: 10000, required: true },
]

export function trainingForm(item) {
  return {
    title: item?.title || "", description: item?.description || "",
    durationMonths: String(item?.durationMonths || ""), level: item?.level || "",
    careers: item?.careers || "", location: item?.location || "",
    startDate: item?.startDate || "", endDate: item?.endDate || "",
    skills: (item?.skills || []).join("\n"), femaleOnly: item?.femaleOnly || false,
    status: item?.status || "published", displayOrder: String(item?.displayOrder ?? 0), imageUrl: item?.imageUrl || "",
    siteIds: [...(item?.siteIds || [])],
    translations: { en: {
      title: item?.translations?.en?.title || "", description: item?.translations?.en?.description || "",
      careers: item?.translations?.en?.careers || "", skills: (item?.translations?.en?.skills || []).join("\n"),
    } },
  }
}

export function trainingPayload(form, version, translate = (value, values) => value.replace(/\{(\w+)\}/g, (match, key) => values?.[key] ?? match)) {
  if (form.status === "published" && !form.siteIds.length) throw new Error(translate("Choisissez au moins un site de formation."))
  if (!form.level?.trim()) throw new Error(translate("Indiquez le niveau requis, ou précisez « Aucun niveau requis »."))
  for (const [field, min, max] of [["durationMonths", 1, 36], ["displayOrder", 0, 10000]]) {
    if (!/^\d+$/.test(form[field]) || Number(form[field]) < min || Number(form[field]) > max) {
      throw new Error(translate(field === "durationMonths" ? "La durée doit être comprise entre {value0} et {value1}." : "L'ordre doit être compris entre {value0} et {value1}.", { value0: min, value1: max }))
    }
  }
  return { ...form, title: form.title.trim(), durationMonths: Number(form.durationMonths),
    translations: { en: Object.fromEntries(Object.entries(form.translations?.en || {}).flatMap(([key, value]) => {
      if (key === "skills") {
        const skills = String(value || "").split("\n").map((line) => line.trim()).filter(Boolean)
        return skills.length ? [[key, skills]] : []
      }
      return typeof value === "string" && value.trim() ? [[key, value.trim()]] : []
    })) },
    siteIds: [...form.siteIds],
    displayOrder: Number(form.displayOrder), skills: form.skills.split("\n").map((line) => line.trim()).filter(Boolean),
    ...(version !== undefined ? { version } : {}),
  }
}
