"use client"

import { useLocale } from "next-intl"
import useAdminText from "@/components/i18n/use-admin-text"
import TrainingName from "@/components/trainings/training-name"
import { TabsContent } from "@/components/ui/tabs"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { useTrainingCatalog } from "@/components/trainings/training-catalog-provider"
import { trainingOptions } from "@/lib/training-catalog"
import { PageSizeSelector, PaginationControls, ResultStatusBadge } from "./test-components"
import { Upload, Download, RefreshCw, Search, List, LayoutGrid, FileText, Eye, AlertCircle, GraduationCap, UsersIcon, CheckCircle, XCircle, Clock } from "lucide-react"

function hasViolations(violationEntry) {
  const totalViolations = Number(
    violationEntry?.totalViolations
      ?? violationEntry?.violations?.length
      ?? 0
  )

  return totalViolations > 0
}

export function ResultsTab({
  testResults,
  resultsTotal,
  resultsSearchTerm,
  setResultsSearchTerm,
  resultsLoading,
  resultsError,
  exportingResults,
  refreshing,
  setShowImportResultsDialog,
  handleExportResults,
  fetchResults,
  resultsReferentielFilter,
  setResultsReferentielFilter,
  resultsStatusFilter,
  setResultsStatusFilter,
  resultsView,
  setResultsView,
  resultsItemsPerPage,
  setResultsItemsPerPage,
  resultsPage,
  setResultsPage,
  filteredResults,
  selectedResults,
  onSendEmails,
  handleSelectAllResults,
  handleSelectResult,
  calculatePoints,
  getViolationSeverityBadge,
  testViolations,
  handleViewDetails,
  handleViewViolations,
  groupedResults,
}) {
  const locale = useLocale()

  const adminText = useAdminText()

  const catalog = useTrainingCatalog()
  const formationOptions = trainingOptions(catalog.items, "value", true)
  return (
    <TabsContent value="results" className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col space-y-4">
          <div className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>{adminText("Résultats des tests")}</CardTitle>
              <CardDescription>
                {adminText("Consultez et gérez les résultats des candidats (")}{resultsTotal} {adminText("résultat")}{(resultsTotal > 1 ? adminText("s") : adminText(""))})
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" onClick={() => setShowImportResultsDialog(true)}>
                <Upload className="h-4 w-4 mr-2" />
                {adminText("Importer")}</Button>
              <Button variant="outline" size="sm" onClick={() => handleExportResults("csv")} disabled={exportingResults || resultsLoading || Boolean(resultsError)}>
                <Download className="h-4 w-4 mr-2" />
                {adminText("Exporter")}</Button>
              <Button variant="outline" size="sm" onClick={fetchResults} disabled={resultsLoading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? "animate-spin" : ""}`} />
                {adminText("Actualiser")}</Button>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" aria-label={adminText("Rechercher un résultat")} maxLength={200}
              placeholder={adminText("Nom, email, téléphone ou titre du test")} className="pl-9"
              value={resultsSearchTerm} onChange={(event) => setResultsSearchTerm(event.target.value)} />
          </div>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div className="flex flex-wrap gap-2">
              <Select value={resultsReferentielFilter} onValueChange={setResultsReferentielFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder={adminText("Formation")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{adminText("Toutes les formations")}</SelectItem>
                  {formationOptions.map((formation) => (
                    <SelectItem key={formation.value} value={formation.value}>
                      {adminText(formation.label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={resultsStatusFilter} onValueChange={setResultsStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={adminText("Statut")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{adminText("Tous les statuts")}</SelectItem>
                  <SelectItem value="admis">{adminText("Passe en entretien")}</SelectItem>
                  <SelectItem value="rejeté">{adminText("Rejeté")}</SelectItem>
                  <SelectItem value="pending">{adminText("En attente")}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2 border rounded-md p-1">
              <Button variant={resultsView === "list" ? "default" : "ghost"} size="sm" onClick={() => setResultsView("list")}>
                <List className="h-4 w-4 mr-2" />
                {adminText("Liste")}</Button>
              <Button variant={resultsView === "grouped" ? "default" : "ghost"} size="sm" onClick={() => setResultsView("grouped")}>
                <LayoutGrid className="h-4 w-4 mr-2" />
                {adminText("Par Formation/Groupe")}</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {resultsError ? <div role="alert" className="mb-4 text-sm text-red-700">{resultsError} <Button variant="outline" size="sm" onClick={fetchResults}>{adminText("Réessayer")}</Button></div> : null}
          {resultsLoading ? <p role="status" className="mb-4 text-sm text-muted-foreground">{adminText("Chargement des résultats...")}</p> : null}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <PageSizeSelector value={resultsItemsPerPage} onChange={setResultsItemsPerPage} />
            <div className="flex items-center gap-3">
              <span className="text-sm text-muted-foreground">{resultsTotal} {adminText("résultat(s) au total")}</span>
              <Button variant="outline" size="sm" disabled={resultsLoading || !selectedResults.length || selectedResults.length > 500} onClick={onSendEmails}>
                {adminText("Notifier la sélection (")}{selectedResults.length})
              </Button>
            </div>
          </div>
          {resultsView === "list" && (
            <>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[50px]">
                        <Checkbox
                          checked={filteredResults.length > 0 && filteredResults.every((result) => selectedResults.includes(result.id))}
                          onCheckedChange={handleSelectAllResults}
                          disabled={resultsLoading}
                          aria-label={adminText("Sélectionner cette page")}
                        />
                      </TableHead>
                      <TableHead>{adminText("Nom")}</TableHead>
                      <TableHead>{adminText("Email")}</TableHead>
                      <TableHead>{adminText("Test")}</TableHead>
                      <TableHead>{adminText("Score")}</TableHead>
                      <TableHead>{adminText("Points")}</TableHead>
                      <TableHead>{adminText("Statut")}</TableHead>
                      <TableHead>{adminText("Date")}</TableHead>
                      <TableHead>{adminText("Infractions")}</TableHead>
                      <TableHead className="text-right">{adminText("Actions")}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {resultsLoading ? (
                      <TableRow><TableCell colSpan={10} className="text-center py-8">{adminText("Chargement des résultats...")}</TableCell></TableRow>
                    ) : filteredResults.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={10} className="text-center py-8">
                          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                          <p className="text-muted-foreground">
                            {adminText("Aucun résultat ne correspond à la recherche ou aux filtres")}</p>
                          <p className="text-xs text-muted-foreground mt-2">
                            {(testResults.length === 0 ? adminText("Les résultats des tests effectués par les candidats apparaîtront ici") : adminText("Essayez de modifier les filtres pour voir plus de résultats"))}
                          </p>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredResults.map((result) => {
                        const candidateName = result.candidate?.name || result.candidateName || "N/A"
                        const candidateEmail = result.candidate?.email || result.candidateEmail || "N/A"
                        const status = result.status || "pending"
                        const points = calculatePoints(result)
                        const displayStatus = status === "admis" ? "selected" : status === "rejeté" ? "not_selected" : status

                        return (
                          <TableRow key={result.id}>
                            <TableCell className="w-12">
                              <Checkbox checked={selectedResults.includes(result.id)} onCheckedChange={() => handleSelectResult(result.id)} />
                            </TableCell>
                            <TableCell className="font-medium">{candidateName}</TableCell>
                            <TableCell className="text-sm">{candidateEmail}</TableCell>
                            <TableCell className="text-sm">{result.testTitle}</TableCell>
                            <TableCell>
                              <div className="flex items-center space-x-2">
                                <span className="font-semibold">{points.obtained}/{points.total} {adminText("pts")}</span>
                                <Progress value={points.total > 0 ? (points.obtained / points.total) * 100 : 0} className="w-16" />
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="font-medium text-sm">{points.obtained}/{points.total}</span>
                            </TableCell>
                            <TableCell><ResultStatusBadge status={displayStatus} /></TableCell>
                            <TableCell className="text-sm">
                              {result.submittedDate || new Date(result.completedAt).toLocaleDateString(locale === "en" ? "en-GB" : "fr-FR")}
                            </TableCell>
                            <TableCell>{getViolationSeverityBadge(testViolations[result.id])}</TableCell>
                            <TableCell className="text-right">
                              <div className="flex justify-end space-x-1">
                                <Button variant="outline" size="sm" onClick={() => handleViewDetails(result)} title={adminText("Voir les réponses détaillées")}>
                                  <Eye className="h-4 w-4" />
                                </Button>
                                {hasViolations(testViolations[result.id]) && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleViewViolations(result)}
                                    title={adminText("Voir les infractions")}
                                    className="border-orange-300 text-orange-700 hover:bg-orange-50"
                                  >
                                    <AlertCircle className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        )
                      })
                    )}
                  </TableBody>
                </Table>
              </div>

            </>
          )}

          {resultsView === "grouped" && (
            <div className="space-y-6">
              <p className="text-sm text-muted-foreground">{adminText("Regroupement des résultats de cette page. Utilisez la pagination pour parcourir la suite.")}</p>
              {groupedResults().length === 0 ? (
                <div className="text-center py-12">
                  <LayoutGrid className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">{adminText("Aucun résultat à afficher")}</h3>
                  <p className="text-muted-foreground">
                    {(testResults.length === 0 ? adminText("Les résultats des tests apparaîtront ici groupés par formation") : adminText("Aucun résultat ne correspond aux filtres sélectionnés"))}
                  </p>
                </div>
              ) : (
                groupedResults().map((formationGroup, index) => (
                  <Card key={index} className="border-2">
                    <CardHeader className="bg-linear-to-r/srgb from-orange-50 to-purple-50 dark:from-gray-800 dark:to-gray-700">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-orange-500 rounded-lg">
                            <GraduationCap className="h-6 w-6 text-white" />
                          </div>
                          <div>
                            <CardTitle className="text-xl"><TrainingName value={formationGroup.formation} /></CardTitle>
                            <CardDescription className="text-sm mt-1">
                              {formationGroup.totalResults} {adminText("résultat")}{(formationGroup.totalResults > 1 ? adminText("s") : adminText(""))} •{adminText(" ")}
                              {Object.keys(formationGroup.groups).length} {adminText("groupe")}{(Object.keys(formationGroup.groups).length > 1 ? adminText("s") : adminText(""))}
                            </CardDescription>
                          </div>
                        </div>
                        <div className="flex space-x-2">
                          <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            {formationGroup.admis} {adminText("Passe en entretien")}</Badge>
                          <Badge variant="outline" className="bg-red-100 text-red-800 border-red-300">
                            <XCircle className="h-3 w-3 mr-1" />
                            {formationGroup.rejected} {adminText("Rejetés")}</Badge>
                          {formationGroup.pending > 0 && (
                            <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-300">
                              <Clock className="h-3 w-3 mr-1" />
                              {formationGroup.pending} {adminText("En attente")}</Badge>
                          )}
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-6">
                      <div className="space-y-4">
                        {Object.values(formationGroup.groups).map((group, groupIndex) => (
                          <Card key={groupIndex} className="border">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2">
                                  <UsersIcon className="h-5 w-5 text-orange-500" />
                                  <CardTitle className="text-base">{group.groupName}</CardTitle>
                                  <Badge variant="outline">
                                    {group.results.length} {adminText("candidat")}{(group.results.length > 1 ? adminText("s") : adminText(""))}
                                  </Badge>
                                </div>
                                <div className="flex space-x-2">
                                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900/20">{group.admis} ✓</Badge>
                                  <Badge className="bg-red-100 text-red-800 dark:bg-red-900/20">{group.rejected} ✗</Badge>
                                  {group.pending > 0 && (
                                    <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20">{group.pending} ⏱</Badge>
                                  )}
                                </div>
                              </div>
                            </CardHeader>
                            <CardContent>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>{adminText("Nom")}</TableHead>
                                    <TableHead>{adminText("Email")}</TableHead>
                                    <TableHead>{adminText("Score")}</TableHead>
                                    <TableHead>{adminText("Points")}</TableHead>
                                    <TableHead>{adminText("Statut")}</TableHead>
                                    <TableHead>{adminText("Date")}</TableHead>
                                    <TableHead>{adminText("Violations")}</TableHead>
                                    <TableHead className="text-right">{adminText("Actions")}</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {group.results.map((result) => {
                                    const candidateName = result.candidate?.name || result.candidateName || "N/A"
                                    const candidateEmail = result.candidate?.email || result.candidateEmail || "N/A"
                                    const status = result.status || "pending"
                                    const points = calculatePoints(result)
                                    const displayStatus = status === "admis" ? "selected" : status === "rejeté" ? "not_selected" : status

                                    return (
                                      <TableRow key={result.id}>
                                        <TableCell className="font-medium">{candidateName}</TableCell>
                                        <TableCell className="text-sm">{candidateEmail}</TableCell>
                                        <TableCell>
                                          <div className="flex items-center space-x-2">
                                            <span className="font-semibold">{points.obtained}/{points.total} {adminText("pts")}</span>
                                            <Progress value={points.total > 0 ? (points.obtained / points.total) * 100 : 0} className="w-16" />
                                          </div>
                                        </TableCell>
                                        <TableCell>
                                          <span className="font-medium text-sm">{points.obtained}/{points.total}</span>
                                        </TableCell>
                                        <TableCell><ResultStatusBadge status={displayStatus} /></TableCell>
                                        <TableCell className="text-sm">
                                          {result.submittedDate || new Date(result.completedAt).toLocaleDateString(locale === "en" ? "en-GB" : "fr-FR")}
                                        </TableCell>
                                        <TableCell>{getViolationSeverityBadge(testViolations[result.id])}</TableCell>
                                        <TableCell className="text-right">
                                          <div className="flex justify-end space-x-1">
                                            <Button variant="outline" size="sm" onClick={() => handleViewDetails(result)} title={adminText("Voir les réponses détaillées")}>
                                              <Eye className="h-4 w-4" />
                                            </Button>
                                            {hasViolations(testViolations[result.id]) && (
                                              <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => handleViewViolations(result)}
                                                title={adminText("Voir les infractions")}
                                                className="border-orange-300 text-orange-700 hover:bg-orange-50"
                                              >
                                                <AlertCircle className="h-4 w-4" />
                                              </Button>
                                            )}
                                          </div>
                                        </TableCell>
                                      </TableRow>
                                    )
                                  })}
                                </TableBody>
                              </Table>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          )}
          <PaginationControls page={resultsPage} itemsPerPage={resultsItemsPerPage}
            totalItems={resultsTotal} itemLabel={adminText("résultats")} onPageChange={setResultsPage} disabled={resultsLoading} />
        </CardContent>
      </Card>
    </TabsContent>
  )
}
