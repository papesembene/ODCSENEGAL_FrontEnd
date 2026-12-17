import { fr as publicFr, en as publicEn } from "./public.js"
import { fr as candidatureFr, en as candidatureEn } from "./candidature.js"
import { fr as secondaryFr, en as secondaryEn } from "./secondary.js"
import { fr as adminFr, en as adminEn } from "./admin.js"
import { fr as platformFr, en as platformEn } from "./platform.js"
import campaignMessages from "./campaign.js"

const messages = {
  fr: { Public: publicFr, Candidature: candidatureFr, Secondary: secondaryFr, Admin: adminFr, Platform: platformFr, Campaign: campaignMessages.fr },
  en: { Public: publicEn, Candidature: candidatureEn, Secondary: secondaryEn, Admin: adminEn, Platform: platformEn, Campaign: campaignMessages.en },
}

export default messages
