"use client"

import useAdminText from "@/components/i18n/use-admin-text"
import { useLocale } from "next-intl"
import TrainingName from "@/components/trainings/training-name"
import { useTrainingCatalog } from "@/components/trainings/training-catalog-provider"
import { MoreHorizontal, Search } from "lucide-react"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { PaginationControls } from "@/components/ui/data-pagination"

export default function CompetencesCandidatesTab({
  filteredCandidates,
  candidatesTotal,
  candidatesLoading,
  candidatesMainItemsPerPage,
  setCandidatesMainItemsPerPage,
  candidatesMainPage,
  setCandidatesMainPage,
  searchTerm,
  setSearchTerm,
  selectedFormation,
  setSelectedFormation,
  selectedSite,
  setSelectedSite,
  selectedStatus,
  setSelectedStatus,
  selectedGender,
  setSelectedGender,
  selectedEligibility,
  setSelectedEligibility,
  campaigns = [],
  selectedCampaign = "all",
  setSelectedCampaign,
  formationData,
  getGenderLabel,
  getStatusColor,
  getStatusLabel,
  viewCandidateDetails,
}) {
  const text = useAdminText()
  const locale = useLocale()

  const catalog = useTrainingCatalog()
  return (
    <Card className="col-span-3">
      <CardHeader>
        <CardTitle>{text("Liste des candidats")}</CardTitle>
        <CardDescription>{text("L’âge est évalué selon le référentiel de chaque formation.")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">{text("Afficher")}</span>
            <Select
              value={candidatesMainItemsPerPage.toString()}
              onValueChange={(value) => {
                setCandidatesMainItemsPerPage(parseInt(value))
                setCandidatesMainPage(1)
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
            <span className="text-sm text-muted-foreground">{text("par page")}</span>
          </div>
          <div className="text-sm text-muted-foreground" aria-live="polite">{candidatesLoading ? text("Chargement...") : text("{value0} candidat(s) au total", { value0: candidatesTotal })}</div>
        </div>

        <div className="mb-4 flex flex-col gap-4 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input type="search" aria-label={text("Rechercher un candidat")} placeholder={text("Nom, email, téléphone ou nationalité")} maxLength={200} className="w-full pl-8" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={selectedEligibility} onValueChange={setSelectedEligibility}>
              <SelectTrigger className="w-full sm:w-[230px]" aria-label={text("Éligibilité par âge")}>
                <SelectValue placeholder={text("Éligibilité par âge")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{text("Tous les candidats")}</SelectItem>
                <SelectItem value="eligible">{text("Âge : conforme au référentiel")}</SelectItem>
                <SelectItem value="ineligible">{text("Âge : hors critères")}</SelectItem>
                <SelectItem value="unknown">{text("À vérifier")}</SelectItem>
              </SelectContent>
            </Select>
            {setSelectedCampaign ? (
              <Select value={selectedCampaign} onValueChange={setSelectedCampaign}>
                <SelectTrigger className="w-full sm:w-[220px]" aria-label={text("Campagne de candidature")}><SelectValue placeholder={text("Campagne")} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{text("Toutes les campagnes")}</SelectItem>
                  {campaigns.map((campaign) => (
                    <SelectItem key={campaign.id} value={campaign.id}>{campaign.title}{text(campaign.promotion ? ` · ${campaign.promotion}` : "")}</SelectItem>
                  ))}
                  <SelectItem value="none">{text("Non rattachées à une campagne")}</SelectItem>
                </SelectContent>
              </Select>
            ) : null}
            <Select value={selectedSite} onValueChange={setSelectedSite}><SelectTrigger className="w-full sm:w-[180px]" aria-label={text("Site de formation")}><SelectValue placeholder={text("Site de formation")} /></SelectTrigger>
              <SelectContent><SelectItem value="all">{text("Tous les sites")}</SelectItem>{catalog.sites.map((site) => <SelectItem key={site.code} value={site.code}>{site.name}{text(site.status === "archived" ? " (archivé)" : "")}</SelectItem>)}</SelectContent></Select>
            <Select value={selectedFormation} onValueChange={setSelectedFormation}>
              <SelectTrigger className="w-full sm:w-[160px] md:w-[180px]">
                <SelectValue placeholder={text("Formation")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{text("Toutes les formations")}</SelectItem>
                {formationData.map((formation) => (
                  <SelectItem key={formation.id} value={formation.name}>
                    {formation.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-full sm:w-[160px] md:w-[180px]">
                <SelectValue placeholder={text("Statut")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{text("Tous les statuts")}</SelectItem>
                <SelectItem value="pending">{text("En attente")}</SelectItem>
                <SelectItem value="accepted">{text("Accepté")}</SelectItem>
                <SelectItem value="rejected">{text("Exclu")}</SelectItem>
                <SelectItem value="interview">{text("Entretien")}</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedGender} onValueChange={setSelectedGender}>
              <SelectTrigger className="w-full sm:w-[160px] md:w-[180px]">
                <SelectValue placeholder={text("Genre")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{text("Tous les genres")}</SelectItem>
                <SelectItem value="male">{text("Homme")}</SelectItem>
                <SelectItem value="female">{text("Femme")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-md border" aria-busy={candidatesLoading}>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{text("Nom")}</TableHead>
                <TableHead>{text("Email")}</TableHead>
                <TableHead>{text("Genre")}</TableHead>
                <TableHead>{text("Formation")}</TableHead>
                <TableHead>{text("Site de formation")}</TableHead>
                <TableHead>{text("Campagne")}</TableHead>
                <TableHead>{text("Date")}</TableHead>
                <TableHead>{text("Statut")}</TableHead>
                <TableHead className="text-right">{text("Actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {candidatesLoading ? (
                <TableRow><TableCell colSpan={9} className="py-4 text-center" role="status">{text("Chargement des candidats...")}</TableCell></TableRow>
              ) : filteredCandidates.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="py-4 text-center">
                    {text("Aucun résultat pour les filtres sélectionnés")}</TableCell>
                </TableRow>
              ) : (
                filteredCandidates.map((candidate, index) => (
                  <TableRow key={candidate.id || index}>
                    <TableCell className="font-medium">
                      <div className="flex items-center space-x-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback>
                            {candidate.first_name?.[0] || "?"}
                            {candidate.last_name?.[0] || "?"}
                          </AvatarFallback>
                        </Avatar>
                        <span>
                          {candidate.first_name} {candidate.last_name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{candidate.email}</TableCell>
                    <TableCell>{text(getGenderLabel(candidate.gender))}</TableCell>
                    <TableCell><TrainingName value={candidate.desired_training} /></TableCell>
                    <TableCell>{candidate.training_site_name || "Non renseigné"}</TableCell>
                    <TableCell className="text-sm">{campaigns.find((item) => item.id === candidate.candidature_campaign_id)?.title || <span className="text-muted-foreground">—</span>}</TableCell>
                    <TableCell>{candidate.application_date ? new Date(candidate.application_date).toLocaleDateString(locale === "en" ? "en-GB" : "fr-FR") : "N/A"}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={`${getStatusColor(candidate.status)} text-white`}>
                        {text(getStatusLabel(candidate.status))}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>{text("Actions")}</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => viewCandidateDetails(candidate)}>{text("Voir les détails")}</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {!candidatesLoading && !Number.isNaN(candidatesTotal) ? (
          <div className="mt-4">
            <PaginationControls page={candidatesMainPage} pageSize={candidatesMainItemsPerPage}
              totalItems={candidatesTotal} itemLabel={locale === "en" ? "candidates" : "candidats"} onPageChange={setCandidatesMainPage} />
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
