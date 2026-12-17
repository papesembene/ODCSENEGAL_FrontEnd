"use client"


import { useLocale } from "next-intl"
import useAdminText from "@/components/i18n/use-admin-text"
import TrainingName from "@/components/trainings/training-name"

import { useState } from "react"
import { Download, FileText, Mail, Phone, Trash2, UserCheck, UserX, X } from "lucide-react"
import { educationLabel } from "@/app/odc/candidatures/education-options"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"

export default function CompetencesCandidateDetailsModal({
  candidate,
  onClose,
  onExclude,
  onReinstate,
  onDelete,
  getStatusColor,
  getStatusLabel,
  getGenderLabel,
}) {
  const locale = useLocale()

  const adminText = useAdminText()

  const [confirmDelete, setConfirmDelete] = useState(false)
  const [confirmExclude, setConfirmExclude] = useState(false)
  if (!candidate) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-auto rounded-lg bg-white shadow-lg dark:bg-gray-800">
        <div className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-2xl font-bold">{adminText("Détails du candidat")}</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="md:col-span-1">
              <div className="flex flex-col items-center space-y-4">
                <Avatar className="h-24 w-24">
                  <AvatarFallback className="text-2xl">
                    {candidate.first_name?.[0] || "?"}
                    {candidate.last_name?.[0] || "?"}
                  </AvatarFallback>
                </Avatar>
                <div className="text-center">
                  <h3 className="text-xl font-semibold">
                    {candidate.first_name} {candidate.last_name}
                  </h3>
                  <p className="text-sm text-muted-foreground"><TrainingName value={candidate.desired_training} /></p>
                  <Badge variant="outline" className={`${getStatusColor(candidate.status)} mt-2 text-white`}>
                    {adminText(getStatusLabel(candidate.status))}
                  </Badge>
                </div>
                <div className="mt-4 w-full space-y-2">
                  {candidate.status === "rejected" ? (
                    <>
                      <p className="rounded-md bg-muted p-2 text-xs text-muted-foreground">{adminText("Exclu du processus : ce candidat ne peut pas être affecté à un entretien.")}</p>
                      <Button variant="outline" className="w-full" onClick={onReinstate}>
                        <UserCheck className="mr-2 h-4 w-4" />
                        {adminText("Réintégrer dans le processus")}</Button>
                    </>
                  ) : (
                    <Button variant="outline" className="w-full" onClick={() => setConfirmExclude(true)}>
                      <UserX className="mr-2 h-4 w-4" />
                      {adminText("Exclure du processus")}</Button>
                  )}
                  {onDelete ? (
                    <Button variant="outline" className="w-full border-destructive/40 text-destructive hover:bg-destructive/10" onClick={() => setConfirmDelete(true)}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      {adminText("Supprimer la candidature")}</Button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
              <ScrollArea className="h-[500px] pr-4">
                <div className="space-y-6">
                  <div>
                    <h4 className="mb-2 text-sm font-semibold">{adminText("Informations personnelles")}</h4>
                    <Card>
                      <CardContent className="space-y-4 p-4">
                        <div className="flex items-center">
                          <Mail className="mr-2 h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{candidate.email}</span>
                        </div>
                        <div className="flex items-center">
                          <Phone className="mr-2 h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{candidate.phone}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Date de naissance")}</Label>
                            <p className="text-sm">
                              {(candidate.date_of_birth ? new Date(candidate.date_of_birth).toLocaleDateString(locale === "en" ? "en-GB" : "fr-FR") : adminText("Non renseigné"))}
                            </p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Lieu de naissance")}</Label>
                            <p className="text-sm">{candidate.place_of_birth || adminText("Non renseigné")}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Genre")}</Label>
                            <p className="text-sm">{adminText(getGenderLabel(candidate.gender))}</p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Nationalité")}</Label>
                            <p className="text-sm">{candidate.nationality || adminText("Non renseigné")}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("CNI / Passeport")}</Label>
                            <p className="text-sm">{candidate.cni_or_passport_number || adminText("Non renseigné")}</p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Région de résidence")}</Label>
                            <p className="text-sm">{candidate.region_of_residence || adminText("Non renseigné")}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div>
                    <h4 className="mb-2 text-sm font-semibold">{adminText("Informations académiques et professionnelles")}</h4>
                    <Card>
                      <CardContent className="space-y-4 p-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Structure actuelle")}</Label>
                            <p className="text-sm">{candidate.current_structure || adminText("Non renseigné")}</p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Niveau d'études")}</Label>
                            <p className="text-sm">{educationLabel(candidate.education_level) || adminText("Non renseigné")}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Spécialité")}</Label>
                            <p className="text-sm">{candidate.speciality || adminText("Non renseigné")}</p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("En emploi")}</Label>
                            <p className="text-sm">{(candidate.is_working ? adminText("Oui") : adminText("Non"))}</p>
                          </div>
                        </div>
                        {candidate.is_working ? (
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Type de contrat")}</Label>
                            <p className="text-sm">{candidate.contract_type || adminText("Non renseigné")}</p>
                          </div>
                        ) : null}
                      </CardContent>
                    </Card>
                  </div>

                  <div>
                    <h4 className="mb-2 text-sm font-semibold">{adminText("Formation et disponibilité")}</h4>
                    <Card>
                      <CardContent className="space-y-4 p-4">
                        <div><Label className="text-xs text-muted-foreground">{adminText("Site de formation choisi")}</Label>
                          <p className="text-sm font-medium">{candidate.training_site_name || adminText("Non renseigné (ancien dossier)")}</p></div>
                        <div>
                          <Label className="text-xs text-muted-foreground">{adminText("Formation souhaitée")}</Label>
                          <p className="text-sm font-medium"><TrainingName value={candidate.desired_training} /></p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Compétences informatiques")}</Label>
                            <p className="text-sm">{(candidate.computer_skills ? adminText("Oui") : adminText("Non"))}</p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Disponible 10 mois")}</Label>
                            <p className="text-sm">{(candidate.available_for_10_months ? adminText("Oui") : adminText("Non"))}</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Conditions acceptées")}</Label>
                            <div className="text-sm">
                              {candidate.accept_conditions ? (
                                <Badge variant="outline" className="border-green-300 bg-green-100 text-green-800">
                                  {adminText("✓ Oui")}</Badge>
                              ) : (
                                <Badge variant="outline" className="border-red-300 bg-red-100 text-red-800">
                                  {adminText("✗ Non")}</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {candidate.cv_file || candidate.motivation_letter ? (
                    <div>
                      <h4 className="mb-2 text-sm font-semibold">{adminText("Documents")}</h4>
                      <Card>
                        <CardContent className="space-y-3 p-4">
                          {candidate.cv_file ? (
                            <div className="flex items-center justify-between rounded-md bg-gray-50 p-3 dark:bg-gray-900">
                              <div className="flex items-center">
                                <FileText className="mr-3 h-5 w-5 text-blue-600" />
                                <div>
                                  <p className="text-sm font-medium">{adminText("Curriculum Vitae")}</p>
                                  <p className="text-xs text-muted-foreground">{adminText("Document PDF ou Word")}</p>
                                </div>
                              </div>
                              <Button size="sm" variant="outline" onClick={() => window.open(candidate.cv_file, "_blank")}>
                                <Download className="mr-2 h-4 w-4" />
                                {adminText("Télécharger")}</Button>
                            </div>
                          ) : null}
                          {candidate.motivation_letter ? (
                            <div className="flex items-center justify-between rounded-md bg-gray-50 p-3 dark:bg-gray-900">
                              <div className="flex items-center">
                                <FileText className="mr-3 h-5 w-5 text-purple-600" />
                                <div>
                                  <p className="text-sm font-medium">{adminText("Lettre de motivation")}</p>
                                  <p className="text-xs text-muted-foreground">{adminText("Document PDF ou Word")}</p>
                                </div>
                              </div>
                              <Button size="sm" variant="outline" onClick={() => window.open(candidate.motivation_letter, "_blank")}>
                                <Download className="mr-2 h-4 w-4" />
                                {adminText("Télécharger")}</Button>
                            </div>
                          ) : null}
                        </CardContent>
                      </Card>
                    </div>
                  ) : null}

                  <div>
                    <h4 className="mb-2 text-sm font-semibold">{adminText("Informations de suivi")}</h4>
                    <Card>
                      <CardContent className="space-y-4 p-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Date de création")}</Label>
                            <p className="text-sm">
                              {(candidate.application_date ? new Date(candidate.application_date).toLocaleDateString(locale === "en" ? "en-GB" : "fr-FR", {
                                    day: "2-digit",
                                    month: "long",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }) : adminText("N/A"))}
                            </p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Dernière mise à jour")}</Label>
                            <p className="text-sm">
                              {(candidate.updated_at ? new Date(candidate.updated_at).toLocaleDateString(locale === "en" ? "en-GB" : "fr-FR", {
                                    day: "2-digit",
                                    month: "long",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  }) : adminText("N/A"))}
                            </p>
                          </div>
                        </div>
                        {candidate.application_date || candidate.created_at ? (
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Date de soumission")}</Label>
                            <p className="text-sm">
                              {new Date(candidate.application_date || candidate.created_at).toLocaleDateString(locale === "en" ? "en-GB" : "fr-FR", {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        ) : null}
                        {candidate.interview_date ? (
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Date d'entretien")}</Label>
                            <p className="text-sm font-medium text-blue-600">
                              {new Date(candidate.interview_date).toLocaleDateString(locale === "en" ? "en-GB" : "fr-FR", {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                        ) : null}
                        {candidate.score ? (
                          <div>
                            <Label className="text-xs text-muted-foreground">{adminText("Score du test")}</Label>
                            <p className="text-sm font-semibold text-green-600">{candidate.score}</p>
                          </div>
                        ) : null}
                      </CardContent>
                    </Card>
                  </div>

                  {candidate.admin_notes ? (
                    <div>
                      <h4 className="mb-2 text-sm font-semibold">{adminText("Notes administratives")}</h4>
                      <Card>
                        <CardContent className="p-4">
                          <p className="whitespace-pre-wrap text-sm">{candidate.admin_notes}</p>
                        </CardContent>
                      </Card>
                    </div>
                  ) : null}
                </div>
              </ScrollArea>
            </div>
          </div>
        </div>
      </div>
      <AlertDialog open={confirmExclude} onOpenChange={setConfirmExclude}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{adminText("Exclure")}{" "}{candidate.first_name} {candidate.last_name} {adminText("du processus ?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {adminText("Pour écarter un dossier incomplet, un doublon ou une fraude. Le candidat n’est plus éligible aux entretiens : s’il était affecté et que son entretien n’a pas commencé, il est retiré du planning du validateur et sa convocation en attente est annulée. Un entretien déjà commencé est conservé mais n’apparaît plus dans le classement. Impossible s’il est déjà inscrit dans un Bootcamp. Vous pourrez le réintégrer ensuite.")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{adminText("Annuler")}</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setConfirmExclude(false); onExclude() }}>{adminText("Exclure")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{adminText("Supprimer la candidature de")}{" "}{candidate.first_name} {candidate.last_name} {adminText("?")}</AlertDialogTitle>
            <AlertDialogDescription>
              {adminText("Suppression définitive : la candidature, son affectation et son évaluation d’entretien, sa place dans la présélection et dans un Bootcamp. Les e-mails non encore envoyés sont annulés. L’adresse e-mail et le numéro de pièce d’identité pourront être réutilisés pour une nouvelle candidature.")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{adminText("Annuler")}</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={() => { setConfirmDelete(false); onDelete() }}>{adminText("Supprimer")}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
