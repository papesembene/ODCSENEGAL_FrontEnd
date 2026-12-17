"use client"


import useAdminText from "@/components/i18n/use-admin-text"
import { useLocale } from "next-intl"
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
  FINAL_STATUS_LABELS, INTERVIEW_PROGRESS_LABELS, getCandidateName, getEvaluationSectionReview, getFormationLabel,
} from "../../competences/components/interviews/interview-presentation"

// Read-only archive of the former interview workflow (time slots, filter / validator / motivation juries).
const SECTIONS = [["filter", "Jury filtre"], ["validator", "Validateur / coach"], ["motivation", "Jury motivation"]]
const PAGE_SIZE = 25
const formatDate = (value, locale) => (value ? new Intl.DateTimeFormat(locale === "en" ? "en-GB" : "fr-FR", {
  dateStyle: "short", timeStyle: "short", timeZone: "Africa/Dakar",
}).format(new Date(/(?:Z|[+-]\d{2}:\d{2})$/.test(value) ? value : `${value}Z`)) : "—")
const formatScore = (score, locale, translate) => score !== null && score !== undefined && score !== "" && Number.isFinite(Number(score))
  ? `${new Intl.NumberFormat(locale === "en" ? "en-GB" : "fr-FR").format(Number(score))} pts` : translate("Non renseigné")
const REVIEW_LABELS = { validateur: "Validateur", echec: "Échec", oui: "Oui", non: "Non", reserve: "Avec réserve", a_revoir: "À revoir" }
const HIDDEN_REVIEW_KEYS = new Set(["decision", "verdict", "status", "comment", "notes", "updated_at", "updated_by", "reviewer_id"])

function reviewSummary(review) {
  return review.decision || review.verdict || review.status || ""
}

function ReviewBlock({ title, review }) {
  const adminText = useAdminText()

  const extra = Object.entries(review).filter(([key, value]) => !HIDDEN_REVIEW_KEYS.has(key) && value !== "" && value != null)
  const empty = !reviewSummary(review) && !review.comment && !review.notes && !extra.length
  return (
    <section className="space-y-1.5 rounded-lg border p-3 text-sm">
      <h3 className="font-semibold">{adminText(title)}</h3>
      {empty ? <p className="text-muted-foreground">{adminText("Aucun avis enregistré.")}</p> : <>
        {reviewSummary(review) ? <p><span className="text-muted-foreground">{adminText("Avis :")}{" "}</span>{adminText(REVIEW_LABELS[reviewSummary(review)] || reviewSummary(review))}</p> : null}
        {(review.comment || review.notes ? <p className="whitespace-pre-wrap">{review.comment || review.notes}</p> : null)}
        {extra.length ? (
          <dl className="grid gap-1 sm:grid-cols-2">
            {extra.map(([key, value]) => (
              <div key={key} className="flex justify-between gap-2 rounded bg-muted/40 px-2 py-1">
                <dt className="text-muted-foreground">{adminText(key.replaceAll("_", " "))}</dt>
                <dd className="text-right font-medium">{(typeof value === "object" ? JSON.stringify(value) : String(value))}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </>}
    </section>
  )
}

export default function InterviewHistoryPage() {
  const adminText = useAdminText()
  const locale = useLocale()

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
        <Link href="/astrodmin/entretiens" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" aria-hidden="true" />{adminText("Entretiens")}</Link>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight sm:text-3xl"><Archive className="size-6 text-muted-foreground" aria-hidden="true" />{adminText("Historique des anciens entretiens")}</h1>
            <p className="text-sm text-muted-foreground">{adminText("Campagnes menées avec l’ancien système (créneaux et jurys filtre, validateur, motivation). Consultation uniquement.")}</p>
          </div>
          <Button variant="outline" size="sm" disabled={!campaignId}
            onClick={() => exportInterviewDecisions({ selectedCampaignId: campaignId, statusFilter: "all", formationFilter: "all", searchTerm: search })
              .catch((failure) => setError(failure.message))}>
            <Download aria-hidden="true" />{adminText("Exporter la campagne")}</Button>
        </div>
      </header>

      {error ? <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{adminText(error)}</p> : null}

      {campaigns === null ? <Skeleton className="h-64 rounded-xl" /> : !campaigns.length ? (
        <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">{adminText("Aucune campagne de l’ancien système.")}</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[280px_minmax(0,1fr)]">
          <nav aria-label={adminText("Anciennes campagnes")} className="space-y-1.5">
            {campaigns.map((item) => (
              <button key={item.id} type="button" onClick={() => setCampaignId(item.id)} aria-current={item.id === campaignId}
                className={cn("w-full rounded-lg border px-3 py-2.5 text-left text-sm transition", item.id === campaignId ? "border-orange-500 bg-orange-50 dark:bg-orange-400/10" : "bg-card hover:bg-muted/50")}>
                <span className="block font-medium">{item.name}</span>
                <span className="block text-xs text-muted-foreground">{adminText(getFormationLabel(item.formation))} · {item.evaluation_count} {adminText("fiche(s) ·")}{" "}{formatDate(item.created_at, locale)}</span>
              </button>
            ))}
          </nav>

          <section className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <Input aria-label={adminText("Rechercher un candidat")} className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={adminText("Nom, e-mail ou téléphone")} />
              </div>
              <span className="text-sm text-muted-foreground" role="status">{(loading ? adminText("Chargement…") : adminText("{value0} fiche(s) · {value1}", { value0: pagination.total, value1: campaign?.name || "" }))}</span>
            </div>
            <div className="overflow-hidden rounded-xl border bg-card">
              <Table aria-label={adminText("Fiches de la campagne")} className="min-w-[860px]">
                <TableHeader className="bg-muted/40">
                  <TableRow><TableHead>{adminText("Candidat")}</TableHead><TableHead>{adminText("Créneau")}</TableHead><TableHead>{adminText("Test")}</TableHead><TableHead>{adminText("Avis des jurys")}</TableHead><TableHead>{adminText("Entretien")}</TableHead><TableHead>{adminText("Décision")}</TableHead><TableHead className="text-right">{adminText("Fiche")}</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {rows.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell><span className="font-medium capitalize">{getCandidateName(row)}</span><span className="block text-xs text-muted-foreground">{row.candidate_snapshot?.email}</span></TableCell>
                      <TableCell className="text-sm">{row.slot_label || "—"}<span className="block text-xs text-muted-foreground">{formatDate(row.slot_start_at, locale)}</span></TableCell>
                      <TableCell className="whitespace-nowrap text-sm">{(row.requires_online_test ? formatScore(row.test_score, locale, adminText) : adminText("—"))}</TableCell>
                      <TableCell className="max-w-56 text-xs text-muted-foreground">
                        {SECTIONS.map(([key, label]) => {
                          const summary = reviewSummary(getEvaluationSectionReview(row, key))
                          return summary ? <span key={key} className="block truncate">{adminText(label)} : {adminText(REVIEW_LABELS[summary] || summary)}</span> : null
                        })}
                      </TableCell>
                      <TableCell className="text-sm">{adminText(INTERVIEW_PROGRESS_LABELS[row.interview_progress_status]) || "—"}</TableCell>
                      <TableCell className="text-sm font-medium">{adminText(FINAL_STATUS_LABELS[row.final_status]) || "—"}</TableCell>
                      <TableCell className="text-right"><Button size="sm" variant="outline" onClick={() => setSelected(row)}>{adminText("Consulter")}</Button></TableCell>
                    </TableRow>
                  ))}
                  {!loading && !rows.length ? <TableRow><TableCell colSpan={7} className="py-8 text-center text-sm text-muted-foreground">{adminText("Aucune fiche.")}</TableCell></TableRow> : null}
                </TableBody>
              </Table>
            </div>
            {pagination.total_pages > 1 ? (
              <div className="flex items-center justify-between gap-2 text-sm">
                <Button variant="outline" size="sm" disabled={page <= 1 || loading} onClick={() => setPage(page - 1)}>{adminText("Précédent")}</Button>
                <span>{adminText("Page")}{" "}{pagination.page} {adminText("sur")}{" "}{pagination.total_pages}</span>
                <Button variant="outline" size="sm" disabled={page >= pagination.total_pages || loading} onClick={() => setPage(page + 1)}>{adminText("Suivant")}</Button>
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
              <DialogDescription>{selected.campaign_name} {adminText("· fiche de l’ancien système, en lecture seule.")}</DialogDescription>
            </DialogHeader>
            <dl className="grid gap-2 rounded-lg border p-3 text-sm sm:grid-cols-2">
              {[["E-mail", selected.candidate_snapshot?.email], ["Téléphone", selected.candidate_snapshot?.phone],
                ["Référentiel", adminText(getFormationLabel(selected.candidate_snapshot?.desired_training))],
                ["Créneau", `${selected.slot_label || "—"} · ${formatDate(selected.slot_start_at, locale)}`],
                ["Score au test", selected.requires_online_test ? formatScore(selected.test_score, locale, adminText) : "—"],
                ["Entretien", adminText(INTERVIEW_PROGRESS_LABELS[selected.interview_progress_status]) || "—"],
                ["Décision finale", adminText(FINAL_STATUS_LABELS[selected.final_status]) || "—"],
                ["Fiche complète", adminText(selected.is_complete ? "Oui" : "Non")]].map(([label, value]) => (
                <div key={label}><dt className="text-xs text-muted-foreground">{adminText(label)}</dt><dd className="break-words">{value || "—"}</dd></div>
              ))}
            </dl>
            <div className="space-y-2">
              {SECTIONS.map(([key, label]) => <ReviewBlock key={key} title={adminText(label)} review={getEvaluationSectionReview(selected, key)} />)}
            </div>
          </> : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
