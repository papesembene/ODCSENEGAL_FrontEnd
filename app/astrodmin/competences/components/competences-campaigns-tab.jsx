"use client"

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

function formatDateTime(value) {
  const timestamp = parseCampaignDate(value)
  if (timestamp === null) return "-"
  return new Date(timestamp).toLocaleString("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Dakar",
  })
}

export default function CompetencesCampaignsTab({ onCampaignSaved }) {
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
      toast.error(error.message || "Impossible de charger les campagnes")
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
        toast.success("Campagne mise à jour")
      } else {
        await candidatures.createCampaign(formData)
        toast.success("Campagne créée")
      }
      resetForm()
      onCampaignSaved()
      await fetchCampaigns()
    } catch (error) {
      setFormError(error.message || "Enregistrement impossible")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(320px,420px)_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>{editingId ? "Modifier la campagne" : "Créer une campagne"}</CardTitle>
          <CardDescription>
            Les dates d’ouverture et de fermeture sont en heure de Dakar.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <Field id="campaign-title" inputRef={titleRef} label="Titre" value={formData.title} onChange={(value) => updateField("title", value)} />
            <Field id="campaign-promotion" label="Promotion" value={formData.promotion} placeholder="Ex: Promotion 2026" onChange={(value) => updateField("promotion", value)} />

            <div className="space-y-2">
              <Label htmlFor="campaign-formation">Formation concernée</Label>
              <Select value={formData.formation} onValueChange={(value) => {
                if (value) updateField("formation", value)
              }}>
                <SelectTrigger id="campaign-formation">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {formationOptions.map((formation) => (
                    <SelectItem key={formation.value} value={formation.value}>{formation.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="campaign-opening" label="Ouverture" type="datetime-local" value={formData.startAt} onChange={(value) => updateField("startAt", value)} />
              <Field id="campaign-closing" label="Fermeture" type="datetime-local" value={formData.endAt} onChange={(value) => updateField("endAt", value)} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="campaign-status">Statut</Label>
              <Select value={formData.status} onValueChange={(value) => updateField("status", value)}>
                <SelectTrigger id="campaign-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="draft">Brouillon</SelectItem>
                  <SelectItem value="published">Publiée</SelectItem>
                  <SelectItem value="archived">Archivée</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="campaign-description">Message interne</Label>
              <Textarea
                id="campaign-description"
                value={formData.description}
                placeholder="Optionnel"
                onChange={(event) => updateField("description", event.target.value)}
              />
            </div>

            <div className="sticky bottom-0 z-10 space-y-2 border-t bg-card py-3">
              {formError ? <p role="alert" className="text-sm text-destructive">{formError}</p> : null}
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={saving}>
                  {saving ? "Enregistrement…" : editingId ? "Enregistrer les modifications" : "Créer"}
                </Button>
                {editingId ? <Button type="button" variant="outline" disabled={saving} onClick={resetForm}>Annuler</Button> : null}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle>Campagnes de candidature</CardTitle>
            <CardDescription>Une campagne publiée et dans ses dates ouvre automatiquement les candidatures.</CardDescription>
          </div>
          <Button variant="outline" onClick={fetchCampaigns} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Actualiser
          </Button>
        </CardHeader>
        <CardContent className="space-y-3">
          {campaigns.length === 0 && !loading ? (
            <div className="rounded-xl border border-dashed p-6 text-sm text-muted-foreground">
              Aucune campagne créée pour le moment.
            </div>
          ) : null}

          {campaigns.map((campaign) => (
            <div key={campaign.id} className="rounded-xl border p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{campaign.title}</h3>
                    <Badge variant={campaign.isOpen ? "default" : "secondary"}>
                      {LIFECYCLE_LABELS[campaign.lifecycleStatus] || campaign.lifecycleStatus}
                    </Badge>
                    <Badge variant="outline">{STATUS_LABELS[campaign.status] || campaign.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {campaign.promotion || "Promotion non renseignée"} · {campaign.formation === "all" ? "Toutes les formations" : <TrainingName value={campaign.formation} />}
                  </p>
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarClock className="h-4 w-4" />
                    {formatDateTime(campaign.startAt)} - {formatDateTime(campaign.endAt)}
                  </p>
                </div>
                <Button variant="outline" size="sm" disabled={saving} onClick={() => editCampaign(campaign)}>
                  Modifier
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

function Field({ id, inputRef, label, value, onChange, type = "text", placeholder = "" }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        ref={inputRef}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
