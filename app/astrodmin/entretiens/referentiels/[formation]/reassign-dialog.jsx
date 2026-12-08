"use client"


import useAdminText from "@/components/i18n/use-admin-text"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { nameOf } from "./referential-candidate-groups"

const UNASSIGN = "__none__"

export default function ReassignDialog({ candidate, validators, hasSchedule, onClose, onSubmit }) {
  const adminText = useAdminText()

  const [validatorId, setValidatorId] = useState("")
  const [at, setAt] = useState("")
  const [duration, setDuration] = useState(15)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (!candidate) return
    setValidatorId(validators[0]?.id || "")
    setAt("")
    setError("")
  }, [candidate, validators])

  async function submit(event) {
    event.preventDefault()
    setSaving(true)
    setError("")
    try {
      await onSubmit(validatorId === UNASSIGN
        ? { validator_id: null }
        : { validator_id: validatorId, ...(at ? { at } : {}), ...(hasSchedule ? {} : { duration: Number(duration) }), ...(invited ? { reconvene: true } : {}) })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setSaving(false)
    }
  }

  const unassigning = validatorId === UNASSIGN
  const invited = Boolean(candidate?.email_status && candidate.email_status !== "cancelled")
  return (
    <Dialog open={Boolean(candidate)} onOpenChange={(open) => { if (!open && !saving) onClose() }}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{(candidate?.validator ? adminText("Déplacer") : adminText("Affecter"))} · {(candidate ? nameOf(candidate) : adminText(""))}</DialogTitle>
            <DialogDescription>
              {adminText("Possible tant que l’entretien n’a pas commencé.")}{(candidate?.validator ? adminText(" Validateur actuel : {value0}.", { value0: candidate.validator }) : adminText(""))}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reassign-validator">{adminText("Validateur")}</Label>
            <select id="reassign-validator" required className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              value={validatorId} onChange={(event) => setValidatorId(event.target.value)} disabled={saving}>
              {validators.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.assigned} {adminText("candidat(s)")}</option>)}
              {candidate?.validator && !invited ? <option value={UNASSIGN}>{adminText("Retirer l’affectation")}</option> : null}
            </select>
          </div>
          {!unassigning ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="reassign-at">{adminText("Horaire · heure de Dakar")}</Label>
                <Input id="reassign-at" type="datetime-local" step={300} value={at} required={!hasSchedule}
                  onChange={(event) => setAt(event.target.value)} disabled={saving} />
                <p className="text-xs text-muted-foreground">
                  {(hasSchedule ? adminText("Laissez vide pour prendre le prochain créneau libre de ce validateur, selon les horaires de la répartition.") : adminText("Aucune répartition enregistrée : indiquez l’horaire."))}
                </p>
              </div>
              {!hasSchedule ? (
                <div className="space-y-2">
                  <Label htmlFor="reassign-duration">{adminText("Durée (min)")}</Label>
                  <Input id="reassign-duration" type="number" min={5} max={180} required value={duration}
                    onChange={(event) => setDuration(event.target.value)} disabled={saving} />
                </div>
              ) : null}
            </>
          ) : <p className="text-sm text-muted-foreground">{adminText("Le candidat repassera dans « Sans validateur ».")}</p>}
          {invited ? (
            <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-400/10 dark:text-amber-200">
              {adminText("Ce candidat a déjà reçu sa convocation (ou elle est en cours d’envoi). En enregistrant, une nouvelle convocation « modifiée » lui sera envoyée automatiquement avec le nouvel horaire et le lien Teams du validateur choisi ; l’ancienne convocation, si elle n’est pas encore partie, est annulée.")}</p>
          ) : null}
          {error ? <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{adminText(error)}</p> : null}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>{adminText("Annuler")}</Button>
            <Button type="submit" disabled={saving || !validatorId}>{(saving ? adminText("Enregistrement…") : invited ? adminText("Déplacer et reconvoquer") : adminText("Enregistrer"))}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
