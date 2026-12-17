"use client"


import useAdminText from "@/components/i18n/use-admin-text"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { QUESTION_SECTIONS } from "./interview-questionnaire"
import { buildInterviewQuestionTranslation } from "@/lib/interview-question-language"

const EMPTY = { section: "technique", profile: "avec", topic: "", prompt: "", options: [], correct: "", points: 1 }
const LETTERS = ["A", "B", "C", "D"]
const selectClass = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm"

export default function InterviewQuestionEditor({ question, onClose, onSave }) {
  const adminText = useAdminText()

  const [draft, setDraft] = useState(() => ({
    ...(question || EMPTY), options: LETTERS.map((_, index) => question?.options[index] || ""),
  }))
  const [withOptions, setWithOptions] = useState(Boolean(question?.options.length))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const technical = draft.section === "technique"
  const multipleChoice = technical || withOptions
  const change = (field, value) => setDraft((current) => ({ ...current, [field]: value }))
  const changeEnglish = (field, value) => setDraft((current) => ({
    ...current,
    translations: { ...current.translations, en: { ...current.translations?.en, [field]: value } },
  }))

  async function submit(event) {
    event.preventDefault()
    if (busy) return
    setError("")
    setBusy(true)
    try {
      if (multipleChoice && !draft.correct) throw new Error("Cochez au moins une bonne réponse.")
      await onSave({
        ...draft, profile: technical ? (draft.profile === "sans" ? "sans" : "avec") : "tous",
        options: multipleChoice ? draft.options : [], correct: multipleChoice ? draft.correct : "",
        points: Number(draft.points),
        translations: buildInterviewQuestionTranslation(draft, multipleChoice),
      })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }

  return <Dialog open onOpenChange={(open) => { if (!open && !busy) onClose() }}>
    <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
      <DialogHeader>
        <DialogTitle>{(question ? adminText("Modifier la question") : adminText("Ajouter une question"))}</DialogTitle>
        <DialogDescription>{adminText("Les questionnaires déjà générés conservent leurs questions.")}</DialogDescription>
      </DialogHeader>
      <form className="space-y-4" onSubmit={submit}>
        <fieldset disabled={busy} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="bank-question-section">{adminText("Catégorie")}</Label>
              <select id="bank-question-section" className={selectClass} value={draft.section} onChange={(event) => change("section", event.target.value)}>
                {Object.entries(QUESTION_SECTIONS).map(([value, label]) => <option key={value} value={value}>{adminText(label)}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              {technical ? <>
                <Label htmlFor="bank-question-profile">{adminText("Profil informatique")}</Label>
                <select id="bank-question-profile" className={selectClass} value={draft.profile === "sans" ? "sans" : "avec"} onChange={(event) => change("profile", event.target.value)}>
                  <option value="avec">{adminText("Avec informatique")}</option>
                  <option value="sans">{adminText("Sans informatique")}</option>
                </select>
              </> : <label className="flex items-center gap-2 pt-6 text-sm">
                <input type="checkbox" checked={withOptions} onChange={(event) => setWithOptions(event.target.checked)} />
                {adminText("Question à choix multiple")}</label>}
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="bank-question-topic">{adminText("Thématique")}</Label>
            <Input id="bank-question-topic" required maxLength={100} value={draft.topic} onChange={(event) => change("topic", event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bank-question-prompt">{adminText("Question")}</Label>
            <Textarea id="bank-question-prompt" required maxLength={1000} value={draft.prompt} onChange={(event) => change("prompt", event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bank-question-topic-en">{adminText("Thématique en anglais (facultatif)")}</Label>
            <Input id="bank-question-topic-en" lang="en" maxLength={100} value={draft.translations?.en?.topic || ""} onChange={(event) => changeEnglish("topic", event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bank-question-prompt-en">{adminText("Question en anglais (facultatif)")}</Label>
            <Textarea id="bank-question-prompt-en" lang="en" maxLength={1000} value={draft.translations?.en?.prompt || ""} onChange={(event) => changeEnglish("prompt", event.target.value)} />
            <p className="text-xs text-muted-foreground">{adminText("La traduction conserve les mêmes réponses et le même barème.")}</p>
          </div>
          {multipleChoice && <div className="grid gap-3 sm:grid-cols-2">
            {LETTERS.map((letter, index) => <div className="space-y-2" key={letter}>
              <Label htmlFor={`bank-option-${letter}`}>{adminText("Réponse")}{" "}{letter}{(index === 3 ? adminText(" (facultative)") : adminText(""))}</Label>
              <Input id={`bank-option-${letter}`} required={index < 3} maxLength={350} value={draft.options[index]} onChange={(event) => {
                const options = [...draft.options]
                options[index] = event.target.value
                change("options", options)
              }} />
              <Input aria-label={adminText("Option anglaise {value0}", { value0: letter })} placeholder={adminText("Option anglaise {value0}", { value0: letter })} lang="en" maxLength={350}
                value={draft.translations?.en?.options?.[index] || ""} onChange={(event) => {
                  const options = LETTERS.map((_, optionIndex) => draft.translations?.en?.options?.[optionIndex] || "")
                  options[index] = event.target.value
                  changeEnglish("options", options)
                }} />
            </div>)}
            <fieldset className="space-y-2 sm:col-span-2">
              <legend className="text-sm font-medium">{adminText("Bonne(s) réponse(s)")}</legend>
              <div className="flex flex-wrap gap-2">
                {LETTERS.map((letter, index) => {
                  const checked = (draft.correct || "").includes(letter)
                  return (
                    <label key={letter} className={`flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm ${checked ? "border-orange-500 bg-orange-50 font-medium dark:bg-orange-400/10" : ""} ${draft.options[index] ? "" : "opacity-50"}`}>
                      <input type="checkbox" className="accent-orange-600" checked={checked} disabled={!draft.options[index]}
                        onChange={() => change("correct", [...LETTERS].filter((item) => (item === letter ? !checked : (draft.correct || "").includes(item))).join(""))} />
                      {letter}
                    </label>
                  )
                })}
              </div>
              <p className="text-xs text-muted-foreground">{adminText("Cochez plusieurs lettres si plusieurs réponses sont attendues : le candidat n’obtient les points que s’il les donne toutes, sans réponse fausse.")}</p>
            </fieldset>
          </div>}
          <div className="max-w-32 space-y-2">
            <Label htmlFor="bank-question-points">{adminText("Points")}</Label>
            <Input id="bank-question-points" type="number" required min={1} max={100} value={draft.points} onChange={(event) => change("points", event.target.value)} />
          </div>
        </fieldset>
        {error && <p role="alert" className="text-sm text-destructive">{adminText(error)}</p>}
        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={busy}>{adminText("Annuler")}</Button>
          <Button type="submit" disabled={busy}>{(busy ? adminText("Enregistrement…") : adminText("Enregistrer la question"))}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
}
