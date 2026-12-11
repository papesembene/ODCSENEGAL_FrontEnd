"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { parseCampaignDate } from "@/lib/candidature-availability"

const ACTIONS = {
  close: ["Fermer les inscriptions", "Les nouvelles candidatures seront bloquées. L’équipe pourra poursuivre les entretiens et les bootcamps."],
  open: ["Rouvrir les inscriptions", "Les candidats pourront à nouveau déposer un dossier pour cette campagne."],
  resume_selection: ["Reprendre la sélection", "L’équipe pourra reprendre les entretiens et les bootcamps. Les inscriptions resteront fermées."],
}

export default function CampaignRegistrationAction({ campaign, disabled, onConfirm }) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [endAt, setEndAt] = useState("")
  const [error, setError] = useState("")
  let action
  if (campaign.canResumeSelection) action = "resume_selection"
  else if (campaign.status === "published" && campaign.isOpen) action = "close"
  else if (campaign.status === "published" && campaign.lifecycleStatus === "closed") action = "open"
  else return null

  const [label, description] = ACTIONS[action]
  const needsEndDate = action === "open" && parseCampaignDate(campaign.endAt) <= Date.now()
  const submit = async (event) => {
    event.preventDefault()
    setError("")
    if (needsEndDate && !(parseCampaignDate(endAt) > Date.now())) {
      setError("Choisissez une date de fermeture dans le futur.")
      return
    }
    try {
      await onConfirm(campaign, needsEndDate ? { action, endAt } : { action })
      setDialogOpen(false)
    } catch (failure) {
      setError(failure.message || "La modification a échoué. Réessayez.")
    }
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={(open) => {
      if (disabled) return
      setError("")
      setEndAt("")
      setDialogOpen(open)
    }}>
      <DialogTrigger asChild><Button type="button" size="sm" disabled={disabled}>{label}</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{label} · {campaign.title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={submit}>
          {needsEndDate && <div className="space-y-2">
            <Label htmlFor={`closing-${campaign.id}`}>Nouvelle fermeture (heure de Dakar)</Label>
            <Input id={`closing-${campaign.id}`} type="datetime-local" required value={endAt} onChange={(event) => setEndAt(event.target.value)} />
          </div>}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={disabled} onClick={() => setDialogOpen(false)}>Annuler</Button>
            <Button type="submit" disabled={disabled}>Confirmer</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
