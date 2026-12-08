"use client"


import useAdminText from "@/components/i18n/use-admin-text"
import { Loader2, Upload, X } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { getPublicMediaUrl } from "@/lib/public-api"
import { TRAINING_FIELDS, TRAINING_STATUSES } from "./training-form"
import TrainingSiteFields from "./training-site-fields"

export default function TrainingEditor({ manager }) {
  const adminText = useAdminText()

  const { open, setOpen, form, update, busy, error, save, editing, upload } = manager
  const updateEnglish = (field, value) => update("translations", {
    ...form.translations, en: { ...form.translations?.en, [field]: value },
  })
  return <Dialog open={open} onOpenChange={(value) => { if (!busy) setOpen(value) }}>
    <DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto">
      <DialogHeader>
        <DialogTitle>{(editing ? adminText("Modifier le référentiel") : adminText("Ajouter un référentiel"))}</DialogTitle>
        <DialogDescription>{adminText("Les informations publiées alimentent le site et les listes de sélection de la plateforme.")}</DialogDescription>
      </DialogHeader>
      <form onSubmit={save} className="space-y-5">
        <fieldset disabled={busy} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            {TRAINING_FIELDS.map((field) => <div key={field.name} className={field.name === "title" ? "space-y-2 sm:col-span-2" : "space-y-2"}>
              <Label htmlFor={`training-${field.name}`}>{adminText(field.label)}{(field.required ? adminText(" *") : adminText(""))}</Label>
              <Input id={`training-${field.name}`} type={field.type || "text"} required={field.required}
                min={field.min} max={field.type === "number" ? field.max : undefined}
                maxLength={field.type === "number" ? undefined : field.max}
                placeholder={adminText(field.placeholder)}
                value={form[field.name]} onChange={(event) => update(field.name, event.target.value)} />
              {field.name === "level" && <p className="text-xs text-muted-foreground">{adminText("Ce niveau pilote les choix affichés au candidat. Saisissez « Aucun niveau requis » si la formation n’a pas de minimum.")}</p>}
            </div>)}
          </div>
          <div className="space-y-2"><Label htmlFor="training-description">{adminText("Description")}</Label>
            <Textarea id="training-description" value={form.description} maxLength={10000} rows={4} onChange={(event) => update("description", event.target.value)} />
          </div>
          <div className="space-y-2"><Label htmlFor="training-skills">{adminText("Objectifs et compétences (une ligne par objectif)")}</Label>
            <Textarea id="training-skills" value={form.skills} rows={4} onChange={(event) => update("skills", event.target.value)} />
          </div>
          <div className="space-y-2"><Label htmlFor="training-careers">{adminText("Débouchés professionnels")}</Label>
            <Textarea id="training-careers" value={form.careers} maxLength={3000} onChange={(event) => update("careers", event.target.value)} />
          </div>
          <fieldset className="space-y-4 rounded-lg border p-4">
            <legend className="px-2 text-sm font-medium">{adminText("Version anglaise (facultative)")}</legend>
            <div className="space-y-2"><Label htmlFor="training-title-en">{adminText("Titre en anglais")}</Label>
              <Input id="training-title-en" lang="en" maxLength={200} value={form.translations?.en?.title || ""} onChange={(event) => updateEnglish("title", event.target.value)} />
            </div>
            <div className="space-y-2"><Label htmlFor="training-description-en">{adminText("Description en anglais")}</Label>
              <Textarea id="training-description-en" lang="en" maxLength={10000} value={form.translations?.en?.description || ""} onChange={(event) => updateEnglish("description", event.target.value)} />
            </div>
            <div className="space-y-2"><Label htmlFor="training-skills-en">{adminText("Compétences en anglais (une par ligne)")}</Label>
              <Textarea id="training-skills-en" lang="en" value={form.translations?.en?.skills || ""} onChange={(event) => updateEnglish("skills", event.target.value)} />
            </div>
            <div className="space-y-2"><Label htmlFor="training-careers-en">{adminText("Débouchés en anglais")}</Label>
              <Textarea id="training-careers-en" lang="en" maxLength={3000} value={form.translations?.en?.careers || ""} onChange={(event) => updateEnglish("careers", event.target.value)} />
            </div>
          </fieldset>
          <div className="space-y-2">
            <Label htmlFor="training-image">{adminText("Illustration (facultative, 10 Mo maximum)")}</Label>
            <div className="flex items-center gap-3"><Upload aria-hidden="true" className="h-4 w-4 shrink-0" />
              <Input id="training-image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={(event) => { upload(event.target.files?.[0]); event.target.value = "" }} />
            </div>
            {form.imageUrl && <div className="flex items-start gap-3">
              <img src={getPublicMediaUrl(form.imageUrl)} alt={adminText("Aperçu du référentiel")} className="h-28 w-48 rounded border object-cover" />
              <Button type="button" variant="outline" size="sm" onClick={() => update("imageUrl", "")}><X className="mr-2 h-4 w-4" />{adminText("Retirer")}</Button>
            </div>}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="training-status">{adminText("Publication")}</Label>
              <select id="training-status" className="h-10 w-full rounded-md border bg-background px-3 text-sm" value={form.status} onChange={(event) => update("status", event.target.value)}>
                {Object.entries(TRAINING_STATUSES).map(([value, label]) => <option key={value} value={value}>{adminText(label)}</option>)}
              </select>
            </div>
            <div className="flex items-center gap-2 self-end pb-2">
              <Checkbox id="training-female-only" checked={form.femaleOnly} onCheckedChange={(value) => update("femaleOnly", value === true)} />
              <Label htmlFor="training-female-only">{adminText("Formation réservée aux femmes")}</Label>
            </div>
          </div>
          <TrainingSiteFields manager={manager} />
        </fieldset>
        {error && <Alert variant="destructive" role="alert"><AlertDescription>{adminText(error)}</AlertDescription></Alert>}
        <DialogFooter>
          <Button type="button" variant="outline" disabled={busy} onClick={() => setOpen(false)}>{adminText("Annuler")}</Button>
          <Button type="submit" disabled={busy}>{busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{adminText("Enregistrer le référentiel")}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
}
