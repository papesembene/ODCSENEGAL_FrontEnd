"use client"

import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, Archive, Download, Search } from "lucide-react"
import { useAdminApi } from "@/app/hooks/useAdminApi"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import Link from "@/components/ui/interactive-link"
import { Skeleton } from "@/components/ui/skeleton"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { exportInterviewDecisions } from "../../competences/components/interviews/interview-export"
import {
  FINAL_STATUS_LABELS, INTERVIEW_PROGRESS_LABELS, formatTestScore, getCandidateName, getEvaluationSectionReview, getFormationLabel,
} from "../../competences/components/interviews/interview-presentation"

// Read-only archive of the former interview workflow (time slots, filter / validator / motivation juries).
const SECTIONS = [["filter", "Jury filtre"], ["validator", "Validateur / coach"], ["motivation", "Jury motivation"]]
const PAGE_SIZE = 25
const dateFormat = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short", timeZone: "Africa/Dakar" })
const formatDate = (value) => (value ? dateFormat.format(new Date(/(?:Z|[+-]\d{2}:\d{2})$/.test(value) ? value : `${value}Z`)) : "—")
const HIDDEN_REVIEW_KEYS = new Set(["decision", "verdict", "status", "comment", "notes", "updated_at", "updated_by", "reviewer_id"])

function reviewSummary(review) {
  return review.decision || review.verdict || review.status || ""
}

function ReviewBlock({ title, review }) {
  const extra = Object.entries(review).filter(([key, value]) => !HIDDEN_REVIEW_KEYS.has(key) && value !== "" && value != null)
  const empty = !reviewSummary(review) && !review.comment && !review.notes && !extra.length
  return (
    <section className="space-y-1.5 rounded-lg border p-3 text-sm">
      <h3 className="font-semibold">{title}</h3>
      {empty ? <p className="text-muted-foreground">Aucun avis enregistré.</p> : <>
        {reviewSummary(review) ? <p><span className="text-muted-foreground">Avis : </span>{reviewSummary(review)}</p> : null}
        {review.comment || review.notes ? <p className="whitespace-pre-wrap">{review.comment || review.notes}</p> : null}
        {extra.length ? (
          <dl className="grid gap-1 sm:grid-cols-2">
            {extra.map(([key, value]) => (
              <div key={key} className="flex justify-between gap-2 rounded bg-muted/40 px-2 py-1">
                <dt className="text-muted-foreground">{key.replaceAll("_", " ")}</dt>
                <dd className="text-right font-medium">{typeof value === "object" ? JSON.stringify(value) : String(value)}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </>}
    </section>
  )
}

export default function InterviewHistoryPage() {
  const { interviews } = useAdminApi()
  const [campaigns, setCampaigns] = useState(null)
  const [campaignId, setCampaignId] = useState("")
  const [rows, setRows] = useState([])
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1, total: 0 })
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    interviews.getCampaigns().then(({ data }) => {
      const legacy = (data || []).filter((item) => !item.uses_questionnaire)
      setCampaigns(legacy)
      setCampaignId((current) => current || legacy[0]?.id || "")
    }).catch((failure) => { setCampaigns([]); setError(failure.message) })
  }, [interviews])

  useEffect(() => { setPage(1) }, [campaignId, search])

  useEffect(() => {
    if (!campaignId) return undefined
    let active = true
    setLoading(true)
    const timer = setTimeout(() => {
      interviews.getEvaluations({ campaignId, search: search.trim(), page, pageSize: PAGE_SIZE })
        .then((result) => {
          if (!active) return
          setRows(result.data || [])
          setPagination(result.pagination || { page: 1, total_pages: 1, total: 0 })
        })
        .catch((failure) => { if (active) setError(failure.message) })
        .finally(() => { if (active) setLoading(false) })
    }, 250)
    return () => { active = false; clearTimeout(timer) }
  }, [campaignId, interviews, page, search])

  const campaign = useMemo(() => campaigns?.find((item) => item.id === campaignId), [campaignId, campaigns])

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 p-4 sm:p-6 md:p-8">
      <header className="space-y-3">
        <Link href="/astrodmin/entretiens" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden="true" />Entretiens</Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl"><Archive className="size-6 text-muted-foreground" aria-hidden="true" />Historique des anciens entretiens</h1>
            <p className="text-sm text-muted-foreground">Campagnes menées avec l’ancien système (créneaux et jurys filtre, validateur, motivation). Consultation uniquement.</p>
          </div>
          <Button variant="outline" size="sm" disabled={!campaignId}
            onClick={() => exportInterviewDecisions({ selectedCampaignId: campaignId, statusFilter: "all", formationFilter: "all", searchTerm: search })
              .catch((failure) => setError(failure.message))}>
            <Download aria-hidden="true" />Exporter la campagne
          </Button>
        </div>
      </header>

      {error ? <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p> : null}

      {campaigns === null ? <Skeleton className="h-64 rounded-xl" /> : !campaigns.length ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">Aucune campagne de l’ancien système.</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <nav aria-label="Anciennes campagnes" className="space-y-1.5">
            {campaigns.map((item) => (
              <button key={item.id} type="button" onClick={() => setCampaignId(item.id)} aria-current={item.id === campaignId}
                className={cn("w-full rounded-lg border px-3 py-2.5 text-left text-sm transition", item.id === campaignId ? "border-orange-500 bg-orange-50 dark:bg-orange-400/10" : "bg-card hover:bg-muted/50")}>
                <span className="block font-medium">{item.name}</span>
                <span className="block text-xs text-muted-foreground">{getFormationLabel(item.formation)} · {item.evaluation_count} fiche(s) · {formatDate(item.created_at)}</span>
              </button>
            ))}
          </nav>

          <section className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input aria-label="Rechercher un candidat" className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nom, e-mail ou téléphone" />
              </div>
              <span className="text-sm text-muted-foreground" role="status">{loading ? "Chargement…" : `${pagination.total} fiche(s) · ${campaign?.name || ""}`}</span>
            </div>
            <div className="overflow-hidden rounded-xl border bg-card">
              <Table aria-label="Fiches de la campagne" className="min-w-[860px]">
                <TableHeader className="bg-muted/40">
                  <TableRow><TableHead>Candidat</TableHead><TableHead>Créneau</TableHead><TableHead>Test</TableHead><TableHead>Avis des jurys</TableHead><TableHead>Entretien</TableHead><TableHead>Décision</TableHead><TableHead className="text-right">Fiche</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell><span className="font-medium capitalize">{getCandidateName(row)}</span><span className="block text-xs text-muted-foreground">{row.candidate_snapshot?.email}</span></TableCell>
                      <TableCell className="text-sm">{row.slot_label || "—"}<span className="block text-xs text-muted-foreground">{formatDate(row.slot_start_at)}</span></TableCell>
                      <TableCell className="whitespace-nowrap text-sm">{row.requires_online_test ? formatTestScore(row.test_score) : "—"}</TableCell>
                      <TableCell className="max-w-56 text-xs text-muted-foreground">
                        {SECTIONS.map(([key, label]) => {
                          const summary = reviewSummary(getEvaluationSectionReview(row, key))
                          return summary ? <span key={key} className="block truncate">{label} : {summary}</span> : null
                        })}
                      </TableCell>
                      <TableCell className="text-sm">{INTERVIEW_PROGRESS_LABELS[row.interview_progress_status] || "—"}</TableCell>
                      <TableCell className="text-sm font-medium">{FINAL_STATUS_LABELS[row.final_status] || "—"}</TableCell>
                      <TableCell className="text-right"><Button size="sm" variant="outline" onClick={() => setSelected(row)}>Consulter</Button></TableCell>
                    </TableRow>
                  ))}
                  {!loading && !rows.length ? <TableRow><TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">Aucune fiche.</TableCell></TableRow> : null}
                </TableBody>
              </Table>
            </div>
            {pagination.total_pages > 1 ? (
              <div className="flex items-center justify-between gap-2 text-sm">
                <Button variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}>Précédent</Button>
                <span>Page {pagination.page} sur {pagination.total_pages}</span>
                <Button variant="outline" size="sm" disabled={page >= pagination.total_pages || loading} onClick={() => setPage(page + 1)}>Suivant</Button>
              </div>
            ) : null}
          </section>
        </div>
      )}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null) }}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
          {selected ? <>
            <DialogHeader>
              <DialogTitle className="capitalize">{getCandidateName(selected)}</DialogTitle>
              <DialogDescription>{selected.campaign_name} · fiche de l’ancien système, en lecture seule.</DialogDescription>
            </DialogHeader>
            <dl className="grid gap-2 rounded-lg border p-3 text-sm sm:grid-cols-2">
              {[["E-mail", selected.candidate_snapshot?.email], ["Téléphone", selected.candidate_snapshot?.phone],
                ["Référentiel", getFormationLabel(selected.candidate_snapshot?.desired_training)],
                ["Créneau", `${selected.slot_label || "—"} · ${formatDate(selected.slot_start_at)}`],
                ["Score au test", selected.requires_online_test ? formatTestScore(selected.test_score) : "—"],
                ["Entretien", INTERVIEW_PROGRESS_LABELS[selected.interview_progress_status] || "—"],
                ["Décision finale", FINAL_STATUS_LABELS[selected.final_status] || "—"],
                ["Fiche complète", selected.is_complete ? "Oui" : "Non"]].map(([label, value]) => (
                <div key={label}><dt className="text-xs text-muted-foreground">{label}</dt><dd className="break-words">{value || "—"}</dd></div>
              ))}
            </dl>
            <div className="space-y-2">
              {SECTIONS.map(([key, label]) => <ReviewBlock key={key} title={label} review={getEvaluationSectionReview(selected, key)} />)}
            </div>
          </> : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
