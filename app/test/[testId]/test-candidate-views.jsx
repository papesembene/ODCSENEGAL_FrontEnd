"use client"


import usePlatformText from "@/components/i18n/use-platform-text"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { RichTextDisplay } from "@/components/ui/rich-text-display"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  FileText,
  Lock,
  User,
  Phone,
  Mail,
  Shield,
  RefreshCw,
  ClipboardList,
  Wifi,
  UserRound,
  BellRing,
  Monitor,
  ShieldAlert,
  Copy,
  MousePointerClick,
  Camera,
} from "lucide-react"
import { getQuestionCount } from "./test-session-utils"
import { localizedExamQuestion } from "@/lib/platform-localization"

export function TestLoadingState() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-t-2 border-orange-500"></div>
    </div>
  )
}

export function TestNotFoundState({ onBackHome }) {
  const text = usePlatformText()

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="flex items-center text-lg sm:text-xl">
            <AlertCircle className="mr-2 h-5 w-5 text-red-500" />
            {text("Test non trouvé")}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm sm:text-base">{text("Le test demandé n&apos;existe pas ou n&apos;est plus disponible.")}</p>
          <Button className="mt-4 h-12 w-full touch-manipulation text-sm sm:h-10 sm:text-base" onClick={onBackHome}>
            {text("Retour à l&apos;accueil")}</Button>
        </CardContent>
      </Card>
    </div>
  )
}

function StatusCard({ icon, title, description, children, cardClassName = "max-w-md" }) {
  const text = usePlatformText()

  const Icon = icon

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className={`w-full ${cardClassName}`}>
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 dark:bg-orange-900/20 sm:h-20 sm:w-20">
            <Icon className="h-8 w-8 sm:h-10 sm:w-10" />
          </div>
          <CardTitle className="text-xl sm:text-2xl">{text(title)}</CardTitle>
          <CardDescription className="mt-2 text-sm sm:text-base">{text(description)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">{text(children)}</CardContent>
      </Card>
    </div>
  )
}

export function TestTooEarlyState({ scheduledDateTime, countdown, testData, onReload }) {
  const text = usePlatformText()

  const questionCount = getQuestionCount(testData)

  return (
    <StatusCard
      icon={Clock}
      title={text("Test pas encore disponible")}
      description={
        <>
          {text("Ce test sera accessible à partir du")}{text(" ")}
          <strong className="text-orange-600">
            {scheduledDateTime?.toLocaleDateString(text.dateLocale, {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}{" "}
            {text("à")}{" "}{scheduledDateTime?.toLocaleTimeString(text.dateLocale, { hour: "2-digit", minute: "2-digit" })}
          </strong>
        </>
      }
      cardClassName="max-w-2xl"
    >
      <div className="text-center">
        <p className="mb-2 text-xs text-muted-foreground sm:text-sm">{text("Temps restant avant l&apos;ouverture du test :")}</p>
        <div className="font-mono text-2xl font-bold text-orange-600 sm:text-4xl">{text(countdown)}</div>
      </div>

      <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
        <AlertCircle className="h-4 w-4 shrink-0 text-blue-600" />
        <AlertDescription className="text-xs sm:text-sm">
          <strong className="text-sm text-blue-900 dark:text-blue-100 sm:text-base">{text("Informations sur le test")}</strong>
          <div className="mt-2 space-y-1">
            <p><strong>{text("Test :")}</strong> {text.locale === "en" ? testData.translations?.en?.title || testData.title : testData.title}</p>
            <p><strong>{text("Référentiel :")}</strong> {text(testData.referentiel)}</p>
            <p><strong>{text("Durée :")}</strong> {text(testData.duration)} minutes</p>
            <p><strong>{text("Nombre de questions :")}</strong> {text(questionCount)}</p>
          </div>
        </AlertDescription>
      </Alert>

      <div className="rounded-lg border border-orange-200 bg-orange-50 p-4 dark:bg-orange-900/20">
        <h4 className="mb-2 flex items-center gap-2 text-sm font-semibold text-orange-900 dark:text-orange-100 sm:text-base">
          <ClipboardList className="h-4 w-4" />
          {text("Préparez-vous")}</h4>
        <ul className="space-y-1 text-xs text-orange-800 dark:text-orange-200 sm:text-sm">
          <li className="flex items-center gap-2"><Wifi className="h-3.5 w-3.5 shrink-0" /> {text("Vérifiez votre connexion internet")}</li>
          <li className="flex items-center gap-2"><Clock className="h-3.5 w-3.5 shrink-0" /> {text("Assurez-vous d&apos;avoir")}{" "}{text(testData.duration)} {text("minutes disponibles")}</li>
          <li className="flex items-center gap-2"><UserRound className="h-3.5 w-3.5 shrink-0" /> {text("Préparez vos informations (nom, email, téléphone)")}</li>
          <li className="flex items-center gap-2"><RefreshCw className="h-3.5 w-3.5 shrink-0" /> {text("Cette page se mettra à jour automatiquement")}</li>
        </ul>
      </div>

      <Button variant="outline" className="h-12 w-full touch-manipulation text-sm sm:h-10 sm:text-base" onClick={onReload}>
        <RefreshCw className="mr-2 h-4 w-4" />
        {text("Actualiser la page")}</Button>
    </StatusCard>
  )
}

export function TestExpiredState({ scheduledDateTime, testData }) {
  const text = usePlatformText()

  return (
    <StatusCard
      icon={XCircle}
      title={<span className="text-red-600">{text("Test expiré")}</span>}
      description={text("Le créneau horaire pour passer ce test est terminé.")}
    >
      <p className="text-xs text-muted-foreground sm:text-sm">
        {text("Ce test était disponible jusqu&apos;au")}{text(" ")}
        {scheduledDateTime && new Date(scheduledDateTime.getTime() + testData.duration * 60000).toLocaleString(text.dateLocale)}
      </p>
      <Alert>
        <AlertCircle className="h-4 w-4 shrink-0" />
        <AlertDescription className="text-xs sm:text-sm">
          {text("Veuillez contacter l&apos;administration pour plus d&apos;informations.")}</AlertDescription>
      </Alert>
    </StatusCard>
  )
}

export function TestInactiveState() {
  const text = usePlatformText()

  return (
    <StatusCard
      icon={Lock}
      title={text("Test non actif")}
      description={text("Ce test n'est pas actif pour le moment.")}
    >
      <p className="mb-4 text-xs text-muted-foreground sm:text-sm">
        {text("Veuillez contacter l&apos;administration pour plus d&apos;informations.")}</p>
    </StatusCard>
  )
}

export function TestAuthDialog({
  open,
  authData,
  authError,
  loading,
  resuming,
  onOpenChange,
  onChange,
  onAuthenticate,
}) {
  const text = usePlatformText()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="mx-4 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center text-base sm:text-lg">
            <Shield className="mr-2 h-5 w-5 text-orange-500" />
            {text("Authentification requise")}</DialogTitle>
          <DialogDescription className="text-sm">
            {text("Veuillez vous identifier pour accéder au test")}</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">{text("Nom complet *")}</Label>
            <div className="relative">
              <User className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input id="name" className="pl-8" value={authData.name} onChange={(e) => onChange("name", e.target.value)} placeholder={text("Prénom Nom")} />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="email">{text("Email *")}</Label>
            <div className="relative">
              <Mail className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                className="pl-8"
                value={authData.email}
                onChange={(e) => onChange("email", e.target.value)}
                placeholder="votre.email@example.com"
              />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="phone">{text("Téléphone *")}</Label>
            <div className="relative">
              <Phone className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                id="phone"
                className="pl-8"
                value={authData.phone}
                onChange={(e) => onChange("phone", e.target.value)}
                placeholder={text("Numéro international (+220, +221…)")}
              />
            </div>
          </div>

          <Alert>
            <Lock className="h-4 w-4" />
            <AlertDescription>
              {text("Une seule tentative est autorisée. Le test sera bloqué après expiration du temps.")}</AlertDescription>
          </Alert>

          {authError ? (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{text(authError)}</AlertDescription>
            </Alert>
          ) : null}
        </div>

        <DialogFooter>
          <Button onClick={onAuthenticate} className="w-full" disabled={loading || resuming}>
            {text(loading ? "Vérification..." : resuming ? "Reprise en cours..." : "Continuer")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function TestIntroductionCard({ testData, authData, onStart, loadingFullTest }) {
  const text = usePlatformText()

  const questionCount = getQuestionCount(testData)

  return (
    <Card>
      <CardHeader className="bg-linear-to-r/srgb from-orange-500 to-orange-600 text-white">
        <CardTitle className="text-xl sm:text-2xl">{text.locale === "en" ? testData.translations?.en?.title || testData.title : testData.title}</CardTitle>
        <CardDescription className="text-sm text-orange-100 sm:text-base">{text(testData.referentiel)}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        {testData.description && <RichTextDisplay content={text.locale === "en" ? testData.translations?.en?.description || testData.description : testData.description} />}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center space-x-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
            <Clock className="h-6 w-6 shrink-0 text-orange-500 sm:h-8 sm:w-8" />
            <div>
              <p className="text-xs text-muted-foreground sm:text-sm">{text("Durée")}</p>
              <p className="text-base font-semibold sm:text-lg">{text(testData.duration)} minutes</p>
            </div>
          </div>

          <div className="flex items-center space-x-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
            <FileText className="h-6 w-6 shrink-0 text-blue-500 sm:h-8 sm:w-8" />
            <div>
              <p className="text-xs text-muted-foreground sm:text-sm">Questions</p>
              <p className="text-base font-semibold sm:text-lg">{text(questionCount)}</p>
            </div>
          </div>
        </div>

        <Alert className="border-l-4 border-orange-500 bg-orange-50">
          <AlertCircle className="h-4 w-4 shrink-0 text-orange-600" />
          <AlertDescription className="text-xs text-gray-800 sm:text-sm">
            <strong className="inline-flex items-center gap-2 text-sm text-gray-900 sm:text-base">
              <ClipboardList className="h-4 w-4 text-orange-600" />
              {text("Instructions importantes")}</strong>
            <ul className="mt-2 list-inside list-disc space-y-1">
              <li>{text("Vous")}{" "}<span className="font-medium">{text("ne pouvez pas mettre le test en pause")}</span>.</li>
              <li>{text("Le test sera")}{" "}<span className="font-medium">{text("automatiquement soumis")}</span> {text("à l’expiration du temps.")}</li>
              <li>{text("Assurez-vous d’avoir")}{" "}<span className="font-medium">{text("une connexion stable")}</span>.</li>
              <li><span className="font-medium">{text("Une seule tentative")}</span> {text("est autorisée.")}</li>
              <li>{text("Utilisation d&apos;ordinateur fortement recommandée.")}</li>
            </ul>
            <div className="my-4 border-t border-gray-300"></div>
            <strong className="flex items-center gap-2 text-sm text-red-700 sm:text-base">
              <ShieldAlert className="h-4 w-4" />
              {text("Avertissement anti-triche")}</strong>
            <p className="mt-2">{text("Ce test est surveillé par un système avancé de détection.")}</p>
            <ul className="mt-3 list-inside list-disc space-y-1">
              <li className="flex items-start gap-2"><Copy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-700" /><span><span className="font-medium text-gray-900">{text("Blocage du copier/coller")}</span> {text("et des raccourcis suspects.")}</span></li>
              <li className="flex items-start gap-2"><MousePointerClick className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-700" /><span><span className="font-medium text-gray-900">{text("Désactivation du clic droit")}</span> {text("et des outils de développement.")}</span></li>
              <li className="flex items-start gap-2"><Camera className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-700" /><span><span className="font-medium text-gray-900">{text("Détection des captures d’écran")}</span>.</span></li>
              <li className="flex items-start gap-2"><Monitor className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-700" /><span><span className="font-medium text-gray-900">{text("Détection des changements d’onglet")}</span> {text("ou perte de focus.")}</span></li>
              <li className="flex items-start gap-2"><Monitor className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gray-700" /><span><span className="font-medium">{text("Avertissements visuels")}</span> {text("déclenchés automatiquement.")}</span></li>
              <li className="flex items-start gap-2"><BellRing className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" /><span><span className="font-medium text-red-600">{text("Avertissement sonore")}</span> {text("en cas de comportement suspect.")}</span></li>
            </ul>
            <p className="mt-3 font-semibold text-red-700">
              {text("Toute tentative de triche est enregistrée et transmise automatiquement à l’équipe d’évaluation.")}<br />
              {text("Toute violation répétée ou grave entraînera une sanction pouvant aller jusqu’à l’invalidation du test.")}</p>
          </AlertDescription>
        </Alert>

        <div className="flex flex-col items-start justify-between gap-3 rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium sm:text-base">{text("Candidat :")}{" "}{authData.name}</p>
            <p className="truncate text-xs text-muted-foreground sm:text-sm">{authData.email}</p>
          </div>
          <Badge className="shrink-0 bg-green-100 text-xs text-green-800 sm:text-sm">{text("Prêt")}</Badge>
        </div>

        <Button
          onClick={onStart}
          disabled={loadingFullTest}
          className="h-12 w-full bg-orange-500 text-base touch-manipulation hover:bg-orange-600 sm:h-14 sm:text-lg"
        >
          {text(loadingFullTest ? "Préparation du test..." : "Commencer le test")}
        </Button>
      </CardContent>
    </Card>
  )
}

export function ActiveTestView({
  testData,
  currentQuestion,
  currentQuestionData,
  answers,
  timeRemaining,
  progress,
  answeredCount,
  onSingleAnswerChange,
  onMultipleAnswerChange,
  onTextAnswerChange,
  onPrevious,
  onNext,
  onJump,
  onSubmit,
  submittingResult,
}) {
  const text = usePlatformText()
  const displayQuestion = localizedExamQuestion(currentQuestionData, text.locale)
  const missingEnglishQuestion = text.locale === "en" && displayQuestion === currentQuestionData

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm text-muted-foreground">Question {currentQuestion + 1} {text("sur")}{" "}{text(testData.questions.length)}</p>
              <p className="text-sm">{text("Répondues:")}{" "}{text(answeredCount)} / {text(testData.questions.length)}</p>
            </div>

            <div className={`flex w-full items-center justify-center space-x-2 rounded-lg px-4 py-2 sm:w-auto ${
              timeRemaining < 300 ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"
            }`}>
              <Clock className="h-5 w-5" />
              <span className="text-lg font-bold">{text(timeRemaining)}</span>
            </div>
          </div>
          <Progress value={progress} className="mt-4" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
            <CardTitle className="text-lg sm:text-xl">Question {currentQuestion + 1}</CardTitle>
            <div className="flex flex-wrap items-center space-x-2">
              <Badge variant="secondary" className="text-xs sm:text-sm">{text(currentQuestionData.score)} pts</Badge>
              {currentQuestionData.type === "qcm_multiple" ? (
                <Badge variant="outline" className="text-xs sm:text-sm">{text("Choix multiples")}</Badge>
              ) : null}
            </div>
          </div>
          <CardDescription className="mt-2 text-sm sm:text-base">
            <RichTextDisplay content={displayQuestion.question} />
            {missingEnglishQuestion && <span className="mt-2 block text-xs text-muted-foreground">This question is available in French.</span>}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {currentQuestionData.image ? (
            <div className="mb-6">
              <img src={currentQuestionData.image} alt="Question" className="mx-auto h-auto max-h-48 w-full max-w-full rounded-lg border shadow-sm sm:max-h-64" />
            </div>
          ) : null}

          {!currentQuestionData.type || currentQuestionData.type === "qcm_simple" ? (
            <RadioGroup
              value={answers[currentQuestion] !== undefined && answers[currentQuestion] !== null ? answers[currentQuestion].toString() : ""}
              onValueChange={(value) => onSingleAnswerChange(parseInt(value, 10))}
            >
              {displayQuestion.options.map((option, index) => (
                <div
                  key={index}
                  className="flex min-h-[56px] cursor-pointer items-center space-x-3 rounded-lg border p-4 touch-manipulation hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <RadioGroupItem value={index.toString()} id={`option-${index}`} className="h-5 w-5 shrink-0" />
                  <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer text-sm sm:text-base">
                    {option}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          ) : null}

          {currentQuestionData.type === "qcm_multiple" ? (
            <div className="space-y-3">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-sm">
                  {text("Plusieurs réponses possibles. Cochez toutes les bonnes réponses.")}</AlertDescription>
              </Alert>
              {displayQuestion.options.map((option, index) => (
                <div
                  key={index}
                  className="flex min-h-[56px] items-center space-x-3 rounded-lg border p-4 touch-manipulation hover:bg-gray-50 dark:hover:bg-gray-800"
                >
                  <Checkbox
                    id={`option-multiple-${index}`}
                    checked={answers[currentQuestion] ? Array.isArray(answers[currentQuestion]) && answers[currentQuestion].includes(index) : false}
                    onCheckedChange={(checked) => onMultipleAnswerChange(index, checked)}
                    className="h-5 w-5 shrink-0"
                  />
                  <Label htmlFor={`option-multiple-${index}`} className="flex-1 cursor-pointer text-sm sm:text-base">
                    {option}
                  </Label>
                </div>
              ))}
            </div>
          ) : null}

          {currentQuestionData.type === "texte_libre" ? (
            <div className="space-y-3">
              <Textarea
                value={answers[currentQuestion] || ""}
                onChange={(e) => onTextAnswerChange(e.target.value)}
                placeholder={text("Saisissez votre réponse ici...")}
                rows={6}
                className="min-h-[120px] resize-none text-sm sm:text-base"
              />
              <p className="text-xs text-muted-foreground sm:text-sm">
                {text("Cette réponse sera évaluée manuellement par l&apos;équipe ODC.")}</p>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="py-4">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:gap-0">
            <Button variant="outline" onClick={onPrevious} disabled={currentQuestion === 0} className="h-12 w-full touch-manipulation text-base sm:h-10 sm:w-auto sm:text-sm">
              {text("Précédent")}</Button>

            {currentQuestion === testData.questions.length - 1 ? (
              <Button
                onClick={onSubmit}
                disabled={submittingResult}
                className="h-12 w-full bg-green-500 text-base touch-manipulation hover:bg-green-600 sm:h-10 sm:w-auto sm:text-sm"
              >
                {text(submittingResult ? "Enregistrement..." : "Soumettre le test")}
              </Button>
            ) : (
              <Button onClick={onNext} className="h-12 w-full touch-manipulation text-base sm:h-10 sm:w-auto sm:text-sm">
                {text("Suivant")}</Button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm sm:text-base">{text("Navigation rapide")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 md:grid-cols-10">
            {testData.questions.map((_, index) => (
              <Button
                key={index}
                variant={currentQuestion === index ? "default" : "outline"}
                size="sm"
                className={`min-h-[44px] touch-manipulation text-xs sm:text-sm ${
                  answers[index] !== undefined ? "bg-green-100 text-green-800 hover:bg-green-200 dark:bg-green-900/20 dark:text-green-400" : ""
                }`}
                onClick={() => onJump(index)}
              >
                {index + 1}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function SubmitConfirmationDialog({ open, unansweredCount, submittingResult, onOpenChange, onCancel, onConfirm }) {
  const text = usePlatformText()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="mx-4 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center text-base sm:text-lg">
            <AlertCircle className="mr-2 h-5 w-5 text-orange-500" />
            {text("Confirmer la soumission")}</DialogTitle>
          <DialogDescription className="text-sm">
            {text("Êtes-vous sûr(e) de vouloir soumettre votre test ?")}</DialogDescription>
        </DialogHeader>

        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <p>
              <strong>{text("Attention !")}</strong> {text("Il vous reste")}{" "}{text(unansweredCount)} {text("question(s) non répondue(s). Une fois soumis, vous ne pourrez plus modifier vos réponses.")}</p>
          </AlertDescription>
        </Alert>

        <DialogFooter>
          <Button variant="outline" onClick={onCancel} disabled={submittingResult}>{text("Annuler")}</Button>
          <Button onClick={onConfirm} disabled={submittingResult} className="bg-orange-500 hover:bg-orange-600">
            {text(submittingResult ? "Enregistrement..." : "Confirmer la soumission")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function SubmissionSuccessDialog({ open, onBackHome }) {
  const text = usePlatformText()

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onBackHome()}>
      <DialogContent className="mx-4 sm:max-w-md">
        <DialogHeader>
          <div className="mb-4 flex justify-center">
            <div className="rounded-full bg-green-100 p-3">
              <CheckCircle className="h-10 w-10 text-green-600 sm:h-12 sm:w-12" />
            </div>
          </div>
          <DialogTitle className="text-center text-xl sm:text-2xl">{text("Test soumis avec succès !")}</DialogTitle>
          <DialogDescription className="text-center">{text("Votre test a été enregistré avec succès")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Alert className="border-blue-200 bg-blue-50 dark:bg-blue-900/20">
            <CheckCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription>
              <p className="text-sm text-blue-900 dark:text-blue-100">
                {text("Vos résultats ont été transmis à l&apos;équipe d&apos;Orange Digital Center.")}</p>
            </AlertDescription>
          </Alert>

          <Alert className="border-orange-200 bg-orange-50 dark:bg-orange-900/20">
            <AlertCircle className="h-4 w-4 text-orange-600" />
            <AlertDescription>
              <p className="text-sm text-orange-900 dark:text-orange-100">
                <strong>{text("Prochaine étape :")}</strong> {text("Vous serez recontacté(e) une fois votre candidature évaluée pour la suite du processus de sélection.")}</p>
            </AlertDescription>
          </Alert>

          <div className="text-center text-sm text-muted-foreground">
            <p>{text("Merci pour votre participation !")}</p>
            <p className="mt-1">{text("L&apos;équipe Orange Digital Center vous contactera sous peu.")}</p>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={onBackHome} className="w-full bg-orange-500 hover:bg-orange-600">
            {text("Retour à l&apos;accueil")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
