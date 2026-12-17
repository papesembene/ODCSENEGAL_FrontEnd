"use client"

import useAdminText from "@/components/i18n/use-admin-text"
import { X } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatTrainingAgeRule, parseTrainingAgeRule } from "../training-age-eligibility"

export default function CompetencesFormationCandidatesDialog({
  open,
  selectedFormationData,
  formationCandidates,
  eligibleCandidates,
  ineligibleCandidates,
  assignedCandidateIds,
  candidateToGroupMap,
  eligiblePage,
  setEligiblePage,
  eligibleItemsPerPage,
  setEligibleItemsPerPage,
  setShowAutoGroupDialog,
  onClose,
}) {
  const adminText = useAdminText()

  if (!open || !selectedFormationData) return null

  const totalPages = Math.ceil(eligibleCandidates.length / eligibleItemsPerPage)
  const visibleEligibleCandidates = eligibleCandidates.slice((eligiblePage - 1) * eligibleItemsPerPage, eligiblePage * eligibleItemsPerPage)
  const unassignedEligibleCount = eligibleCandidates.filter((candidate) => !assignedCandidateIds.includes(candidate.id)).length
  const unknownAgeCount = ineligibleCandidates.filter((candidate) => candidate.ageEligibility === "unknown" || candidate.age === "N/A").length
  const ageIneligibleCount = ineligibleCandidates.length - unknownAgeCount
  const ageRuleLabel = formatTrainingAgeRule(parseTrainingAgeRule(selectedFormationData.level))

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" role="dialog" aria-modal="true" aria-label={adminText("Candidats {value0}", {value0: selectedFormationData.name})}>
      <div className="m-4 max-h-[90vh] w-full max-w-7xl overflow-auto rounded-lg bg-white shadow-lg dark:bg-gray-800">
        <div className="p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">{selectedFormationData.name}</h2>
              <p className="mt-1 text-muted-foreground">
                {formationCandidates.length} {adminText("candidat(s) au total -")}<span className="ml-2 font-medium text-green-600">{eligibleCandidates.length} {adminText("âge conforme")}</span> -
                <span className="ml-2 font-medium text-red-600">{ageIneligibleCount} {adminText("âge hors critères")}</span>
                {unknownAgeCount > 0 ? <span className="ml-2 font-medium text-amber-700">- {unknownAgeCount} {adminText("à vérifier")}</span> : null}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{adminText("Critère d’âge :")}{" "}{ageRuleLabel}</p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} aria-label={adminText("Fermer la liste des candidats")}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          <Tabs defaultValue="eligible" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="eligible">{adminText("Âge conforme (")}{eligibleCandidates.length})</TabsTrigger>
              <TabsTrigger value="ineligible">{adminText("Âge hors critères / à vérifier (")}{ineligibleCandidates.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="eligible" className="space-y-4">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{adminText("Candidats dont l’âge est conforme au référentiel")}</CardTitle>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => setShowAutoGroupDialog(true)}
                        variant="default"
                        className="bg-orange-600 hover:bg-orange-700"
                        disabled={unassignedEligibleCount === 0}
                      >
                        {adminText("Créer groupes automatiquement")}</Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {eligibleCandidates.length === 0 ? (
                    <div className="py-8 text-center">
                      <p className="text-muted-foreground">{adminText("Aucun candidat éligible")}</p>
                    </div>
                  ) : (
                    <>
                      <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">{adminText("Afficher")}</span>
                          <Select
                            value={eligibleItemsPerPage.toString()}
                            onValueChange={(value) => {
                              setEligibleItemsPerPage(parseInt(value))
                              setEligiblePage(1)
                            }}
                          >
                            <SelectTrigger className="w-[80px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="10">10</SelectItem>
                              <SelectItem value="20">20</SelectItem>
                              <SelectItem value="30">30</SelectItem>
                              <SelectItem value="50">50</SelectItem>
                              <SelectItem value="100">100</SelectItem>
                            </SelectContent>
                          </Select>
                          <span className="text-sm text-muted-foreground">{adminText("par page")}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">{eligibleCandidates.length} {adminText("candidat(s) au total")}</div>
                      </div>

                      <div className="overflow-x-auto rounded-md border">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>{adminText("Nom")}</TableHead>
                              <TableHead>{adminText("Email")}</TableHead>
                              <TableHead>{adminText("Téléphone")}</TableHead>
                              <TableHead>{adminText("Âge")}</TableHead>
                              <TableHead>{adminText("Statut")}</TableHead>
                              <TableHead>{adminText("Groupe assigné")}</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {visibleEligibleCandidates.map((candidate) => {
                              const isAssigned = assignedCandidateIds.includes(candidate.id)
                              const groupName = candidateToGroupMap[candidate.id]

                              return (
                                <TableRow key={candidate.id} className={isAssigned ? "bg-gray-50 opacity-70 dark:bg-gray-900/30" : ""}>
                                  <TableCell className="font-medium">
                                    {candidate.first_name} {candidate.last_name}
                                  </TableCell>
                                  <TableCell>{candidate.email}</TableCell>
                                  <TableCell>{candidate.phone}</TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className="bg-green-50 text-green-700">
                                      {candidate.age} {adminText("ans")}</Badge>
                                  </TableCell>
                                  <TableCell>
                                    {candidate.status === "pending" ? <Badge variant="secondary">{adminText("En attente")}</Badge> : null}
                                    {candidate.status === "accepted" ? <Badge className="bg-green-500">{adminText("Accepté")}</Badge> : null}
                                    {candidate.status === "rejected" ? <Badge variant="destructive">{adminText("Exclu")}</Badge> : null}
                                    {candidate.status === "interview" ? <Badge className="bg-blue-500">{adminText("Entretien")}</Badge> : null}
                                  </TableCell>
                                  <TableCell>
                                    {isAssigned ? (
                                      <Badge className="bg-green-100 text-xs text-green-700 dark:bg-green-900 dark:text-green-300">{groupName}</Badge>
                                    ) : (
                                      <Badge variant="outline" className="text-xs text-gray-500">
                                        {adminText("Non assigné")}</Badge>
                                    )}
                                  </TableCell>
                                </TableRow>
                              )
                            })}
                          </TableBody>
                        </Table>
                      </div>

                      <div className="mt-4 flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                          {adminText("Affichage de")}{" "}{Math.min((eligiblePage - 1) * eligibleItemsPerPage + 1, eligibleCandidates.length)} à{adminText(" ")}
                          {Math.min(eligiblePage * eligibleItemsPerPage, eligibleCandidates.length)} {adminText("sur")}{" "}{eligibleCandidates.length} {adminText("candidats")}</div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={() => setEligiblePage((prev) => Math.max(1, prev - 1))} disabled={eligiblePage === 1}>
                            {adminText("Précédent")}</Button>

                          <div className="flex gap-1">
                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                              .filter((page) => {
                                if (totalPages <= 7) return true
                                if (page === 1 || page === totalPages) return true
                                if (Math.abs(page - eligiblePage) <= 1) return true
                                if (page === eligiblePage - 2 || page === eligiblePage + 2) return "..."
                                return false
                              })
                              .map((page, index) => {
                                if (page === "...") {
                                  return (
                                    <span key={`ellipsis-${index}`} className="px-2 text-muted-foreground">
                                      ...
                                    </span>
                                  )
                                }

                                return (
                                  <Button
                                    key={page}
                                    variant={eligiblePage === page ? "default" : "outline"}
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                    onClick={() => setEligiblePage(page)}
                                  >
                                    {page}
                                  </Button>
                                )
                              })}
                          </div>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEligiblePage((prev) => Math.min(totalPages, prev + 1))}
                            disabled={eligiblePage >= totalPages}
                          >
                            {adminText("Suivant")}</Button>
                        </div>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="ineligible" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>{adminText("Âge hors critères ou à vérifier")}</CardTitle>
                  <CardDescription>{adminText("Âge hors du critère de la formation, ou date de naissance / règle d’âge à vérifier.")}</CardDescription>
                </CardHeader>
                <CardContent>
                  {ineligibleCandidates.length === 0 ? (
                    <div className="py-8 text-center">
                      <p className="text-muted-foreground">{adminText("Aucun candidat inéligible")}</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{adminText("Nom")}</TableHead>
                            <TableHead>{adminText("Email")}</TableHead>
                            <TableHead>{adminText("Téléphone")}</TableHead>
                            <TableHead>{adminText("Âge")}</TableHead>
                            <TableHead>{adminText("Statut")}</TableHead>
                            <TableHead>{adminText("Raison")}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {ineligibleCandidates.map((candidate) => (
                            <TableRow key={candidate.id}>
                              <TableCell className="font-medium">
                                {candidate.first_name} {candidate.last_name}
                              </TableCell>
                              <TableCell>{candidate.email}</TableCell>
                              <TableCell>{candidate.phone}</TableCell>
                              <TableCell>
                                <Badge variant="outline" className="bg-red-50 text-red-700">
                                  {(candidate.age === "N/A" ? adminText("À vérifier") : adminText("{value0} ans", { value0: candidate.age }))}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {candidate.status === "pending" ? <Badge variant="secondary">{adminText("En attente")}</Badge> : null}
                                {candidate.status === "accepted" ? <Badge className="bg-green-500">{adminText("Accepté")}</Badge> : null}
                                {candidate.status === "rejected" ? <Badge variant="destructive">{adminText("Exclu")}</Badge> : null}
                                {candidate.status === "interview" ? <Badge className="bg-blue-500">{adminText("Entretien")}</Badge> : null}
                              </TableCell>
                              <TableCell>
                                <span className="text-sm text-red-600">{(candidate.ageEligibilityReason === "missing_age_rule" ? adminText("Règle d’âge à vérifier dans le référentiel") : candidate.age === "N/A" ? adminText("Date de naissance manquante, invalide ou future") : adminText("Âge hors du critère de la formation"))}</span>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  )
}
