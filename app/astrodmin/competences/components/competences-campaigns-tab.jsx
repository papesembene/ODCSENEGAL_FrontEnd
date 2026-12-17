"use client"


import { useLocale } from "next-intl"
import useAdminText from "@/components/i18n/use-admin-text"
import TrainingName from "@/components/trainings/training-name"

import { useEffect, useRef, useState } from "react"
import { CalendarClock, RefreshCw } from "lucide-react"
import { toast } from "sonner"

import { useAdminApi } from "@/app/hooks/useAdminApi"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useTrainingCatalog } from "@/components/trainings/training-catalog-provider"
import { parseCampaignDate } from "@/lib/candidature-availability"
import CampaignRegistrationAction from "./campaign-registration-action"

const EMPTY_CAMPAIGN_FORM = {
  title: "",
  promotion: "",
  formation: "all",
  startAt: "",
  endAt: "",
  status: "draft",
  description: "",
}

const STATUS_LABELS = {
  draft: "Brouillon",
  published: "Publiée",
  archived: "Archivée",
}

const LIFECYCLE_LABELS = {
  open: "Ouverte",
  upcoming: "À venir",
  closed: "Fermée",
  inactive: "Inactive",
}

function toDatetimeLocal(value) {
  const timestamp = parseCampaignDate(value)
  return timestamp === null ? "" : new Date(timestamp).toISOString().slice(0, 16)
}

function formatDateTime(value, locale = "fr") {
  const timestamp = parseCampaignDate(value)
  if (timestamp === null) return "-"
  return new Date(timestamp).toLocaleString(locale === "en" ? "en-GB" : "fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Dakar",
  })
}

export default function CompetencesCampaignsTab({ onCampaignSaved }) {
  const locale = useLocale()

  const adminText = useAdminText()

  const catalog = useTrainingCatalog()
  const { candidatures } = useAdminApi()
  const [campaigns, setCampaigns] = useState([])
  const [formData, setFormData] = useState(EMPTY_CAMPAIGN_FORM)
  const [editingId, setEditingId] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState("")
  const titleRef = useRef(null)

  const formationOptions = [
    { value: "all", label: "Toutes les formations" },
    ...catalog.allOptions.filter((option) => option.value === formData.formation
      || catalog.options.some((active) => active.value === option.value)),
  ]
  if (!formationOptions.some((option) => option.value === formData.formation)) {
    formationOptions.push({ value: formData.formation, label: formData.formation })
  }

  const fetchCampaigns = async () => {
    try {
      setLoading(true)
      const response = await candidatures.getCampaigns()
      setCampaigns(response.data || [])
    } catch (error) {
      toast.error(adminText(error.message || "Impossible de charger les campagnes"))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCampaigns()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const updateField = (field, value) => {
    setFormData((current) => ({ ...current, [field]: value }))
  }

  const resetForm = () => {
    setFormError("")
    setEditingId("")
    setFormData(EMPTY_CAMPAIGN_FORM)
  }

  const editCampaign = (campaign) => {
    setFormError("")
    setEditingId(campaign.id)
    setFormData({
      title: campaign.title || "",
      promotion: campaign.promotion || "",
      formation: campaign.formation || "all",
      startAt: toDatetimeLocal(campaign.startAt),
      endAt: toDatetimeLocal(campaign.endAt),
      status: campaign.status || "draft",
      description: campaign.description || "",
    })
    titleRef.current?.focus()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!formData.title.trim() || !formData.startAt || !formData.endAt) {
      setFormError("Titre, date d’ouverture et date de fermeture sont requis.")
      return
    }
    if (formData.endAt <= formData.startAt) {
      setFormError("La fermeture doit être après l’ouverture.")
      return
    }

    try {
      setFormError("")
      setSaving(true)
      if (editingId) {
        await candidatures.updateCampaign(editingId, formData)
        toast.success(adminText("Campagne mise à jour"))
      } else {
        await candidatures.createCampaign(formData)
        toast.success(adminText("Campagne créée"))
      }
      resetForm()
      await fetchCampaigns()
      onCampaignSaved?.()
    } catch (error) {
      setFormError(error.message || "Enregistrement impossible")
    } finally {
      setSaving(false)
    }
  }

  const changeRegistrations = async (campaign, payload) => {
    setSaving(true)
    try {
      const { data } = await candidatures.changeRegistrations(campaign.id, payload)
      setCampaigns((current) => current.map((item) => item.id === data.id ? data : item))
      if (editingId === campaign.id) resetForm()
      toast.success(data.isOpen ? "Inscriptions ouvertes" : "Inscriptions fermées")
      await fetchCampaigns()
      onCampaignSaved?.()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(320px,420px)_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>{(editingId ? adminText("Modifier la campagne") : adminText("Créer une campagne"))}</CardTitle>
          <CardDescription>
            {adminText("Les dates d’ouverture et de fermeture sont en heure de Dakar.")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Field id="campaign-title" inputRef={titleRef} label={adminText("Titre")} value={formData.title} onChange={(value) => updateField("title", value)} />
            <Field id="campaign-promotion" label={adminText("Promotion")} value={formData.promotion} placeholder={adminText("Ex: Promotion 2026")} onChange={(value) => updateField("promotion", value)} />

            <div className="space-y-2">
              <Label htmlFor="campaign-formation">{adminText("Formation concernée")}</Label>
              <Select value={formData.formation} onValueChange={(value) => {
                if (value) updateField("formation", value)
              }}>
                <SelectTrigger id="campaign-formation">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {formationOptions.map((formation) => (
                    <SelectItem key={formation.value} value={formation.value}>{adminText(formation.label)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="campaign-opening" label={adminText("Ouverture")} type="datetime-local" value={formData.startAt} onChange={(value) => updateField("startAt", value)} />
              <Field id="campaign-closing" label={adminText("Fermeture")} type="datetime-local" value={formData.endAt} onChange={(value) => updateField("endAt", value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="campaign-status">{adminText("Statut")}</Label>
              <Select value={formData.status} onValueChange={(value) => updateField("status", value)}>
                <SelectTrigger id="campaign-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">{adminText("Brouillon")}</SelectItem>
                  <SelectItem value="published">{adminText("Publiée")}</SelectItem>
                  <SelectItem value="archived">{adminText("Archivée")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="campaign-description">{adminText("Message interne")}</Label>
              <Textarea
                id="campaign-description"
                value={formData.description}
                placeholder={adminText("Optionnel")}
                onChange={(event) => updateField("description", event.target.value)}
              />
            </div>

            <div className="sticky bottom-0 z-10 space-y-2 border-t bg-card py-3">
              {(formError ? <p role="alert" className="text-sm text-destructive">{formError}</p> : null)}
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={saving}>
                  {(saving ? adminText("Enregistrement…") : editingId ? adminText("Enregistrer les modifications") : adminText("Créer"))}
                </Button>
                {editingId ? <Button type="button" variant="outline" disabled={saving} onClick={resetForm}>{adminText("Annuler")}</Button> : null}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>{adminText("Campagnes de candidature")}</CardTitle>
            <CardDescription>Vous pouvez fermer les inscriptions et poursuivre les entretiens.</CardDescription>
          </div>
          <Button variant="outline" onClick={fetchCampaigns} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            {adminText("Actualiser")}</Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {campaigns.length === 0 && !loading ? (
            <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
              {adminText("Aucune campagne créée pour le moment.")}</div>
          ) : null}

          {campaigns.map((campaign) => (
            <div key={campaign.id} className="rounded-xl border p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{adminText(campaign.title)}</h3>
                    <Badge variant={campaign.isOpen ? "default" : "secondary"}>
                      {adminText(LIFECYCLE_LABELS[campaign.lifecycleStatus]) || campaign.lifecycleStatus}
                    </Badge>
                    <Badge variant="outline">{adminText(STATUS_LABELS[campaign.status]) || campaign.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {campaign.promotion || adminText("Promotion non renseignée")} · {(campaign.formation === "all" ? adminText("Toutes les formations") : <TrainingName value={campaign.formation} />)}
                  </p>
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarClock className="h-4 w-4" />
                    {formatDateTime(campaign.startAt, locale)} - {formatDateTime(campaign.endAt, locale)}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <CampaignRegistrationAction campaign={campaign} disabled={loading || saving} onConfirm={changeRegistrations} />
                  <Button variant="outline" size="sm" disabled={saving} onClick={() => editCampaign(campaign)}>
                    {adminText("Modifier")}</Button>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function Field({ id, inputRef, label, value, onChange, type = "text", placeholder = "" }) {
  const adminText = useAdminText()

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{adminText(label)}</Label>
      <Input
        id={id}
        ref={inputRef}
        type={type}
        value={value}
        placeholder={adminText(placeholder)}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
