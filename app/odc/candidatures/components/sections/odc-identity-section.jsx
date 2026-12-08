import { User } from "lucide-react"
import { getNationalitiesByLetter } from "../../constants"
import CandidatureSection from "../candidature-section"
import CandidatureField from "../candidature-field"
import { formatTrainingAgeRule, parseTrainingAgeRule } from "@/lib/training-age-eligibility"

export default function OdcIdentitySection({ manager }) {
  const text = manager.t

  const nationalities = getNationalitiesByLetter()
  const ageRule = parseTrainingAgeRule(manager.selectedTraining?.level)
  return <CandidatureSection id="identite-personnelle" title={text("Vos informations personnelles")} icon={User}
    description={text("Renseignez vos informations telles qu'elles figurent sur votre pièce d'identité.")}>
    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      <CandidatureField manager={manager} name="firstName" label={text("Prénom")} autoComplete="given-name" maxLength={100} />
      <CandidatureField manager={manager} name="lastName" label={text("Nom")} autoComplete="family-name" maxLength={100} />
      <CandidatureField manager={manager} name="birthDate" label={text("Date de naissance")} type="date" autoComplete="bday"
        hint={ageRule ? `Âge requis : ${formatTrainingAgeRule(ageRule)} à la date d'inscription.` : undefined} />
      <CandidatureField manager={manager} name="birthPlace" label={text("Lieu de naissance")} maxLength={150} />
      <CandidatureField manager={manager} name="gender" label={text("Genre")} autoComplete="sex" options={[
        { value: "male", label: "Masculin" }, { value: "female", label: "Féminin" },
      ]} />
      <CandidatureField manager={manager} name="nationality" label={text("Nationalité")} options={Object.keys(nationalities).sort()
        .map((letter) => ({ label: letter, options: nationalities[letter] }))} />
      <CandidatureField manager={manager} name="idType" label={text("Pièce d'identité")} options={[
        { value: "cni", label: "CNI sénégalaise" }, { value: "gambia_national_id", label: "Carte nationale gambienne" }, { value: "passport", label: "Passeport" },
      ]} />
      <CandidatureField manager={manager} name="idNumber"
        label={manager.values.idType === "passport" ? "N° Passeport" : manager.values.idType === "gambia_national_id" ? "NIN / N° carte nationale gambienne" : manager.values.idType === "cni" ? "N° CNI" : "Numéro de pièce"}
        maxLength={manager.values.idType === "passport" ? 9 : manager.values.idType === "gambia_national_id" ? 32 : 14} disabled={!manager.values.idType}
        hint={!manager.values.idType ? "Choisissez le type de pièce." : manager.values.idType === "cni"
          ? "13 à 14 caractères, sans espaces." : manager.values.idType === "gambia_national_id"
            ? "Recopiez le NIN ou le numéro imprimé sur votre carte, sans espaces." : "8 à 9 caractères."} />
    </div>
  </CandidatureSection>
}
