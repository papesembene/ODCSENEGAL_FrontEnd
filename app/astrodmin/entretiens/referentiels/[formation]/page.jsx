import ReferentialInterviewWorkspace from "./referential-interview-workspace"

export default async function FormationInterviewsPage({ params, searchParams }) {
  const { formation } = await params
  const { campaign_id: selectedCampaignId } = await searchParams
  const campaignId = typeof selectedCampaignId === "string" ? selectedCampaignId : ""
  return (
    <div className="mx-auto w-full min-w-0 max-w-7xl p-4 sm:p-6 md:p-8">
      <ReferentialInterviewWorkspace key={JSON.stringify([formation, campaignId])} formation={formation} campaignId={campaignId} />
    </div>
  )
}
