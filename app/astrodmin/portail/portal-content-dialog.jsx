"use client"


import useAdminText from "@/components/i18n/use-admin-text"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { getPublicMediaUrl } from "@/lib/public-api"
import { HOME_LINK_OPTIONS } from "./portal-content-config"

export default function PortalContentDialog({
  open,
  onOpenChange,
  editingItem,
  formData,
  saving,
  uploadingImage,
  onFieldChange,
  onImageUpload,
  onSubmit,
}) {
  const adminText = useAdminText()

  const isCandidatureSlide = formData.slotKey === "candidature" || editingItem?.slotKey === "candidature"
  const changeEnglish = (field, value) => onFieldChange("translations", {
    ...formData.translations, en: { ...formData.translations?.en, [field]: value },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{adminText("Modifier le slide d'accueil")}</DialogTitle>
          <DialogDescription>
            {adminText("Changez le texte, l'image et le bouton affichés sur la page d'accueil.")}</DialogDescription>
        </DialogHeader>

        <form className="space-y-5" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label>{adminText("Titre du slide")}</Label>
            <Input value={formData.title} onChange={(event) => onFieldChange("title", event.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>{adminText("Texte affiché sous le titre")}</Label>
            <Textarea
              value={formData.summary}
              onChange={(event) => onFieldChange("summary", event.target.value)}
              placeholder={adminText("Exemple : Les candidatures ouvrent prochainement...")}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-[1fr_220px]">
            <div className="space-y-3">
              <FieldInput
                label={adminText("Image")}
                value={formData.imageUrl}
                placeholder={adminText("/odc1Accueil.jpg")}
                onChange={(value) => onFieldChange("imageUrl", value)}
              />
              <div className="space-y-2">
                <Label>{adminText("Changer l'image")}</Label>
                <Input
                  type="file"
                  accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                  disabled={uploadingImage}
                  onChange={(event) => onImageUpload(event.target.files?.[0])}
                />
                <p className="text-xs text-muted-foreground">
                  {(uploadingImage ? adminText("Upload en cours...") : adminText("Formats acceptés : JPG, PNG, WEBP, GIF."))}
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <Label>{adminText("Aperçu")}</Label>
              <div className="overflow-hidden rounded-lg border bg-muted">
                {formData.imageUrl ? (
                  <img src={getPublicMediaUrl(formData.imageUrl)} alt={adminText("Aperçu du slide")} className="h-40 w-full object-cover" />
                ) : (
                  <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">
                    {adminText("Aucune image")}</div>
                )}
              </div>
            </div>
          </div>

          <div className={`grid gap-4 ${isCandidatureSlide ? "" : "md:grid-cols-2"}`}>
            <FieldInput
              label={adminText("Texte du bouton")}
              value={formData.linkLabel}
              placeholder={adminText("Exemple : Postuler")}
              onChange={(value) => onFieldChange("linkLabel", value)}
            />
            {isCandidatureSlide ? (
              <div className="rounded-lg border bg-orange-50 p-3 text-sm text-orange-900">
                {adminText("La destination du bouton est automatique: elle dépend de la campagne de candidature définie par l'admin compétences ou le super admin.")}</div>
            ) : (
              <div className="space-y-2">
                <Label>{adminText("Destination du bouton")}</Label>
                <Select value={formData.linkUrl} onValueChange={(value) => onFieldChange("linkUrl", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder={adminText("Choisir une page")} />
                  </SelectTrigger>
                  <SelectContent>
                    {HOME_LINK_OPTIONS.map((option) => (
                      <SelectItem key={option.value} value={option.value}>{adminText(option.label)}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          <fieldset className="space-y-3 rounded-lg border p-4">
            <legend className="px-2 text-sm font-medium">{adminText("Version anglaise (facultative)")}</legend>
            <div className="space-y-2"><Label htmlFor="portal-slide-title-en">{adminText("Titre en anglais")}</Label>
              <Input id="portal-slide-title-en" lang="en" maxLength={180} value={formData.translations?.en?.title || ""} onChange={(event) => changeEnglish("title", event.target.value)} />
            </div>
            <div className="space-y-2"><Label htmlFor="portal-slide-summary-en">{adminText("Texte en anglais")}</Label>
              <Textarea id="portal-slide-summary-en" lang="en" maxLength={280} value={formData.translations?.en?.summary || ""} onChange={(event) => changeEnglish("summary", event.target.value)} />
            </div>
            <div className="space-y-2"><Label htmlFor="portal-slide-button-en">{adminText("Texte du bouton en anglais")}</Label>
              <Input id="portal-slide-button-en" lang="en" maxLength={180} value={formData.translations?.en?.linkLabel || ""} onChange={(event) => changeEnglish("linkLabel", event.target.value)} />
            </div>
          </fieldset>
          <div className="grid gap-4 md:grid-cols-2">
            <FieldInput
              label={adminText("Afficher à partir du")}
              type="datetime-local"
              value={formData.startsAt}
              onChange={(value) => onFieldChange("startsAt", value)}
            />
            <FieldInput
              label={adminText("Afficher jusqu'au")}
              type="datetime-local"
              value={formData.endsAt}
              onChange={(value) => onFieldChange("endsAt", value)}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <Label>{adminText("Mettre ce slide en premier")}</Label>
              <p className="text-sm text-muted-foreground">
                {adminText("Utile lorsqu'une candidature ou annonce importante est en cours.")}</p>
            </div>
            <Switch
              checked={formData.isPinned}
              onCheckedChange={(checked) => onFieldChange("isPinned", checked)}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {adminText("Annuler")}</Button>
            <Button type="submit" disabled={saving} className="bg-orange-500 text-black hover:bg-orange-600">
                {(saving ? adminText("Enregistrement...") : adminText("Enregistrer le slide"))}
              </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function FieldInput({ label, value, onChange, placeholder = "", type = "text" }) {
  const adminText = useAdminText()

  return (
    <div className="space-y-2">
      <Label>{adminText(label)}</Label>
      <Input
        type={type}
        value={value}
        placeholder={adminText(placeholder)}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  )
}
