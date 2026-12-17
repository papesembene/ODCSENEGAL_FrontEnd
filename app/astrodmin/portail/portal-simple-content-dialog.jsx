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
import { Textarea } from "@/components/ui/textarea"
import { HOME_LINK_OPTIONS } from "./portal-content-config"

export default function PortalSimpleContentDialog({
  open,
  onOpenChange,
  title,
  description,
  formData,
  saving,
  showButtonFields = false,
  onFieldChange,
  onSubmit,
}) {
  const adminText = useAdminText()
  const changeEnglish = (field, value) => onFieldChange("translations", {
    ...formData.translations, en: { ...formData.translations?.en, [field]: value },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{adminText(title)}</DialogTitle>
          <DialogDescription>{adminText(description)}</DialogDescription>
        </DialogHeader>

        <form className="space-y-4" onSubmit={onSubmit}>
          <fieldset className="space-y-3 rounded-lg border p-4">
            <legend className="px-2 text-sm font-medium">{adminText("Version anglaise (facultative)")}</legend>
            <div className="space-y-2"><Label htmlFor="portal-content-title-en">{adminText("Titre en anglais")}</Label>
              <Input id="portal-content-title-en" lang="en" maxLength={180} value={formData.translations?.en?.title || ""} onChange={(event) => changeEnglish("title", event.target.value)} />
            </div>
            <div className="space-y-2"><Label htmlFor="portal-content-summary-en">{adminText("Texte en anglais")}</Label>
              <Textarea id="portal-content-summary-en" lang="en" maxLength={280} value={formData.translations?.en?.summary || ""} onChange={(event) => changeEnglish("summary", event.target.value)} />
            </div>
            {showButtonFields ? <div className="space-y-2"><Label htmlFor="portal-content-button-en">{adminText("Texte du bouton en anglais")}</Label>
              <Input id="portal-content-button-en" lang="en" maxLength={180} value={formData.translations?.en?.linkLabel || ""} onChange={(event) => changeEnglish("linkLabel", event.target.value)} />
            </div> : null}
          </fieldset>
          <div className="space-y-2">
            <Label>{adminText("Titre")}</Label>
            <Input
              value={formData.title}
              onChange={(event) => onFieldChange("title", event.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>{adminText("Texte")}</Label>
            <Textarea
              className="min-h-28"
              value={formData.summary}
              onChange={(event) => onFieldChange("summary", event.target.value)}
              placeholder={adminText("Écrivez le message visible par les visiteurs.")}
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>{adminText("Afficher à partir du")}</Label>
              <Input
                type="datetime-local"
                value={formData.startsAt}
                onChange={(event) => onFieldChange("startsAt", event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>{adminText("Afficher jusqu'au")}</Label>
              <Input
                type="datetime-local"
                value={formData.endsAt}
                onChange={(event) => onFieldChange("endsAt", event.target.value)}
              />
            </div>
          </div>

          {showButtonFields && (
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label>{adminText("Texte du bouton")}</Label>
                <Input
                  value={formData.linkLabel}
                  placeholder={adminText("Lire, Découvrir, Postuler...")}
                  onChange={(event) => onFieldChange("linkLabel", event.target.value)}
                />
              </div>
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
            </div>
          )}

          <div className="space-y-2">
            <Label>{adminText("Statut")}</Label>
            <Select value={formData.status} onValueChange={(value) => onFieldChange("status", value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">{adminText("Brouillon")}</SelectItem>
                <SelectItem value="published">{adminText("Publié")}</SelectItem>
                <SelectItem value="archived">{adminText("Archivé")}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {adminText("Annuler")}</Button>
            <Button type="submit" disabled={saving} className="bg-orange-500 text-black hover:bg-orange-600">
              {(saving ? adminText("Enregistrement...") : adminText("Enregistrer"))}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
