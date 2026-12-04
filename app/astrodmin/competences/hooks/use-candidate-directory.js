"use client"

import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"
import { downloadCandidateExport } from "../candidate-exports"

const EMPTY_SUMMARY = {
  stats: { total: 0, femmes: 0, hommes: 0, acceptes: 0, enAttente: 0, refuses: 0 },
  formations: {}, daily: [], nationalities: [],
}

export default function useCandidateDirectory(api, days, listEnabled = true) {
  const [query, setQuery] = useState({ page: 1, per_page: 20, search: "", desired_training: "all", status: "all", gender: "all", training_site: "all", eligibility: "all" })
  const [campaignResult, setCampaignResult] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [response, setResponse] = useState({ data: [], total: 0 })
  const [dashboardResult, setDashboardResult] = useState(null)
  const [listLoading, setListLoading] = useState(listEnabled)
  const [summaryLoading, setSummaryLoading] = useState(true)
  const [listError, setListError] = useState("")
  const [summaryError, setSummaryError] = useState("")
  const [revision, setRevision] = useState(0)
  const [exportingCandidates, setExportingCandidates] = useState(false)
  const fetchCandidates = useCallback(() => setRevision((value) => value + 1), [])
  const pendingSearch = searchTerm.trim() !== query.search
  const campaignLoading = campaignResult?.revision !== revision
  const campaigns = campaignResult?.items || []
  const activeCampaign = campaigns.find((campaign) => campaign.isOpen)
  const campaignError = campaignLoading ? "" : campaignResult.error
  const selectedCampaign = campaignLoading || campaignError ? null : activeCampaign?.id || "all"
  const campaignLabel = selectedCampaign && (activeCampaign
    ? [activeCampaign.title, activeCampaign.promotion].filter(Boolean).join(" · ")
    : "Toutes les campagnes")
  const summary = selectedCampaign && dashboardResult?.campaign === selectedCampaign ? dashboardResult.data : EMPTY_SUMMARY
  const matchingResponse = selectedCampaign && response.campaign === selectedCampaign ? response : null

  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)
    let active = true
    api.getCampaigns({ signal: controller.signal }).then((result) => {
      if (!result.success || !Array.isArray(result.data)) throw new Error("Campagnes indisponibles")
      if (active) setCampaignResult({ revision, items: result.data })
    }).catch(() => {
      if (active) setCampaignResult({ revision, error: "Impossible de charger les campagnes." })
    }).finally(() => clearTimeout(timeout))
    return () => { active = false; controller.abort(); clearTimeout(timeout) }
  }, [api, revision])

  useEffect(() => {
    const timer = setTimeout(() => setQuery((previous) => previous.search === searchTerm.trim()
      ? previous : { ...previous, search: searchTerm.trim(), page: 1 }), 300)
    return () => clearTimeout(timer)
  }, [searchTerm])

  useEffect(() => {
    if (!listEnabled || !selectedCampaign) { setListLoading(false); return }
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)
    let active = true
    setListLoading(true)
    setListError("")
    setResponse({ data: [], total: 0 })
    api.getAll({ ...query, campaign: selectedCampaign }, { signal: controller.signal }).then((result) => {
      if (!result.success || !result.pagination) throw new Error("Reponse de pagination invalide")
      if (active) setResponse({ ...result, campaign: selectedCampaign })
    }).catch((error) => {
      if (active) setListError(error.name === "AbortError" ? "Le chargement a expire. Reessayez." : error.message)
    }).finally(() => {
      clearTimeout(timeout)
      if (active) setListLoading(false)
    })
    return () => { active = false; controller.abort(); clearTimeout(timeout) }
  }, [api, query, selectedCampaign, listEnabled])

  useEffect(() => {
    if (!selectedCampaign) { setSummaryLoading(false); return }
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)
    let active = true
    setSummaryLoading(true)
    setSummaryError("")
    api.dashboard(days, { signal: controller.signal }, selectedCampaign).then((result) => {
      if (!result.success) throw new Error("Statistiques indisponibles")
      if (active) setDashboardResult({ data: result.data, campaign: selectedCampaign })
    }).catch((error) => {
      if (active) setSummaryError(error.name === "AbortError" ? "Le chargement des statistiques a expire." : error.message)
    }).finally(() => {
      clearTimeout(timeout)
      if (active) setSummaryLoading(false)
    })
    return () => { active = false; controller.abort(); clearTimeout(timeout) }
  }, [api, days, selectedCampaign])

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") fetchCandidates()
    }, 60000)
    return () => clearInterval(timer)
  }, [fetchCandidates])

  const changeQuery = (key, value) => setQuery((previous) => ({
    ...previous, page: 1, [key]: typeof value === "function" ? value(previous[key]) : value,
  }))

  const exportCandidates = async (format) => {
    if (!selectedCampaign || exportingCandidates || pendingSearch || listLoading) return
    setExportingCandidates(true)
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 120000)
    try {
      const { page, per_page, ...filters } = query
      const blob = await api.export({ ...filters, campaign: selectedCampaign }, { signal: controller.signal })
      await downloadCandidateExport(blob, format)
      toast.success("Export complet des candidats filtres telecharge")
    } catch {
      toast.error("Impossible d'exporter les candidats. Reessayez.")
    } finally { clearTimeout(timeout); setExportingCandidates(false) }
  }

  return {
    searchTerm, setSearchTerm,
    selectedFormation: query.desired_training, setSelectedFormation: (value) => changeQuery("desired_training", value),
    selectedSite: query.training_site, setSelectedSite: (value) => changeQuery("training_site", value),
    selectedStatus: query.status, setSelectedStatus: (value) => changeQuery("status", value),
    selectedGender: query.gender, setSelectedGender: (value) => changeQuery("gender", value),
    selectedEligibility: query.eligibility, setSelectedEligibility: (value) => changeQuery("eligibility", value),
    campaigns, selectedCampaign, campaignLabel,
    candidatesMainPage: matchingResponse?.pagination?.page ?? query.page,
    setCandidatesMainPage: (value) => changeQuery("page", value),
    candidatesMainItemsPerPage: query.per_page,
    setCandidatesMainItemsPerPage: (value) => changeQuery("per_page", value),
    filteredCandidates: matchingResponse?.data || [], candidatesTotal: matchingResponse?.total || 0,
    stats: summary.stats, formationStats: summary.formations,
    dailyApplicationsData: summary.daily, nationalityData: summary.nationalities,
    loading: campaignLoading || (summaryLoading && summary === EMPTY_SUMMARY),
    refreshing: campaignLoading || listLoading || summaryLoading || pendingSearch,
    candidatesLoading: campaignLoading || listLoading || pendingSearch,
    error: campaignError || listError || summaryError, fetchCandidates, exportingCandidates,
    handleExportCSV: () => exportCandidates("csv"), handleExportExcel: () => exportCandidates("xlsx"),
  }
}
