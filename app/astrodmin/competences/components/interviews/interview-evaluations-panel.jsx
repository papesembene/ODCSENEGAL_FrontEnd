"use client"

import useAdminText from "@/components/i18n/use-admin-text"
import { CalendarClock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { InterviewFilters, InterviewPagination, InterviewStats, InterviewTableMessage } from "./interview-workspace-ui"
import {
  FINAL_STATUS_LABELS, INTERVIEW_PROGRESS_LABELS, formatCriterionValue, formatTestScore,
  getCandidateName, getDecisionActionLabel, getEvaluationSectionReview, getReviewDecision,
} from "./interview-presentation"

export default function InterviewEvaluationsPanel({ interviews, onPlan, onOpenEvaluation }) {
  const adminText = useAdminText()

  const showTestScore = !interviews.selectedCampaign?.candidature_campaign_id
  const sections = Object.entries(showTestScore ? interviews.selectedCampaign?.scorecard_config?.sections || {} : {})
    .filter(([, section]) => section.criteria?.length)
  const scoreSections = [["technique", "Technique", 50], ["motivation", "Motivation", 30], ["social", "Situation sociale", 20], ["global", "Score global", 100]]
  const columns = (showTestScore ? 6 : 4 + scoreSections.length) + sections.reduce((total, [, section]) => total + section.criteria.length, 0)
  const summary = interviews.evaluationSummary
  return (
    <Card className="flex min-h-0 flex-col lg:h-[calc(100dvh-22rem)] lg:min-h-[480px]">
      <CardHeader className="shrink-0 pb-4">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <CardTitle role="heading" aria-level={2} className="text-lg">{adminText("Évaluations des candidats")}</CardTitle>
            <CardDescription>{(showTestScore ? adminText("Les critères de cette campagne, dans un seul tableau.") : adminText("Les notes sont disponibles après validation de l’entretien."))}</CardDescription>
          </div>
          <Button onClick={onPlan} disabled={interviews.submitting || !interviews.campaignSlots.length}>
            <CalendarClock className="mr-2 h-4 w-4" />{adminText("Planifier les candidats")}</Button>
        </div>
      </CardHeader>
      <CardContent className="flex min-h-0 flex-1 flex-col gap-4">
        <InterviewStats items={[
          { label: "Évaluations complètes", value: summary.complete },
          { label: "À compléter", value: summary.incomplete },
          ...(showTestScore ? [{ label: "Prêtes à décider", value: summary.ready_for_decision }] : []),
        ]} />
        <InterviewFilters interviews={interviews} progress showDecision={showTestScore} />
        <Table containerClassName="isolate min-h-[160px] max-h-[58vh] flex-1 overscroll-contain rounded-lg border"
          aria-label={adminText("Évaluations de la campagne")} aria-busy={interviews.evaluationsLoading}>
          <TableHeader className="sticky top-0 z-20 bg-background shadow-sm">
            <TableRow>
              <TableHead rowSpan={sections.length ? 2 : 1} className="sticky left-0 z-30 min-w-[220px] bg-background">{adminText("Candidat")}</TableHead>
              {showTestScore ? <TableHead rowSpan={sections.length ? 2 : 1} className="min-w-[110px]">{adminText("Score test")}</TableHead> : null}
              {!showTestScore ? scoreSections.map(([key, label]) => <TableHead key={key}>{adminText(label)}</TableHead>) : null}
              {sections.map(([key, section]) => (
                <TableHead key={key} colSpan={section.criteria.length} className="border-l bg-muted/50 text-center font-semibold text-foreground">
                  {section.title || key}
                </TableHead>
              ))}
              <TableHead rowSpan={sections.length ? 2 : 1}>{adminText("Évaluation")}</TableHead>
              <TableHead rowSpan={sections.length ? 2 : 1}>{adminText("Passage")}</TableHead>
              {showTestScore ? <TableHead rowSpan={sections.length ? 2 : 1}>{adminText("Décision finale")}</TableHead> : null}
              <TableHead rowSpan={sections.length ? 2 : 1} className="sticky right-0 z-30 bg-background text-right">{adminText("Action")}</TableHead>
            </TableRow>
            {sections.length ? <TableRow>
              {sections.flatMap(([key, section]) => section.criteria.map((criterion) => (
                <TableHead key={`${key}-${criterion.key}`} className="min-w-[140px] border-l text-center">{adminText(criterion.label)}</TableHead>
              )))}
            </TableRow> : null}
          </TableHeader>
          <TableBody>
            {interviews.evaluationsLoading || !interviews.evaluations.length ? (
              <InterviewTableMessage colSpan={columns} loading={interviews.evaluationsLoading}>
                {adminText("Aucun candidat pour ces filtres. Vous pouvez les effacer ou planifier des candidats.")}</InterviewTableMessage>
            ) : interviews.evaluations.map((evaluation) => (
              <TableRow key={evaluation.id} className={getReviewDecision(evaluation, "filter") === "echec"
                ? "bg-red-100 text-red-950 hover:bg-red-200/70 dark:bg-red-950/40 dark:text-red-100" : "bg-background"}>
                <TableCell className="sticky left-0 z-10 bg-inherit">
                  <p className="font-medium">{getCandidateName(evaluation)}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{evaluation.candidate_snapshot?.email || "-"}</p>
                  <p className="text-xs text-muted-foreground">{evaluation.candidate_snapshot?.phone || "-"}</p>
                </TableCell>
                {(showTestScore ? <TableCell className="font-medium tabular-nums">{formatTestScore(evaluation.test_score)}</TableCell> : null)}
                {!showTestScore ? scoreSections.map(([key, , maximum]) => {
                  const score = evaluation.questionnaire_scores?.[key]
                  return <TableCell key={key} className="tabular-nums">{(score == null ? adminText("—") : `${score} / ${maximum}`)}</TableCell>
                }) : null}
                {sections.flatMap(([key, section]) => section.criteria.map((criterion) => (
                  <TableCell key={`${key}-${criterion.key}`} className="max-w-[240px] border-l">
                    <span className="line-clamp-3 text-sm" title={adminText(formatCriterionValue(getEvaluationSectionReview(evaluation, key)[criterion.key], criterion))}>
                      {formatCriterionValue(getEvaluationSectionReview(evaluation, key)[criterion.key], criterion)}
                    </span>
                  </TableCell>
                )))}
                <TableCell><Badge variant="secondary">{(evaluation.is_complete ? adminText("Complète") : adminText("À compléter"))}</Badge></TableCell>
                <TableCell className="whitespace-nowrap">{adminText(INTERVIEW_PROGRESS_LABELS[evaluation.interview_progress_status]) || "-"}</TableCell>
                {(showTestScore ? <TableCell><Badge variant="outline">{adminText(FINAL_STATUS_LABELS[evaluation.final_status]) || adminText("En attente")}</Badge></TableCell> : null)}
                <TableCell className="sticky right-0 z-10 bg-inherit text-right">
                  <Button size="sm" variant="outline" onClick={() => onOpenEvaluation(evaluation.id)}>{(showTestScore ? getDecisionActionLabel(evaluation) : adminText("Consulter"))}</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <InterviewPagination interviews={interviews} />
      </CardContent>
    </Card>
  )
}
