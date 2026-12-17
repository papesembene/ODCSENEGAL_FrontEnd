"use client"

import useStartupText from "@/app/startups/use-startup-text"
import { AlertCircle, ArrowLeft, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { StartupRegulationDialog } from "../../ui-sections"

export default function StartupCandidatureStepThree({
  formData,
  errors,
  isSubmitting,
  isRegulationOpen,
  setIsRegulationOpen,
  setFieldValue,
  handleChange,
  handleBlur,
  handleRadioChange,
  onPrevious,
}) {
  const text = useStartupText()

  return (
    <div className="space-y-6">
      <h3 className="text-lg font-medium">{text("Informations sur le produit/service")}</h3>

      <div className="space-y-2">
        <Label htmlFor="productName">
          {text("Nom du produit/service")}<span className="text-red-500">*</span>
        </Label>
        <Input
          id="productName"
          name="productName"
          value={formData.productName}
          onChange={handleChange}
          onBlur={handleBlur}
          required
          className={errors.productName ? "border-red-500" : ""}
        />
        {errors.productName ? (
          <Alert variant="destructive" className="mt-2 py-2">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{text(errors.productName)}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="productDescription">
          {text("Description du produit/service")}<span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="productDescription"
          name="productDescription"
          value={formData.productDescription}
          onChange={handleChange}
          onBlur={handleBlur}
          rows={4}
          required
          className={errors.productDescription ? "border-red-500" : ""}
        />
        {errors.productDescription ? (
          <Alert variant="destructive" className="mt-2 py-2">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{text(errors.productDescription)}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="activityDescription">
          {text("Description de l'activité")}<span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="activityDescription"
          name="activityDescription"
          value={formData.activityDescription}
          onChange={handleChange}
          onBlur={handleBlur}
          rows={4}
          required
          className={errors.activityDescription ? "border-red-500" : ""}
        />
        {errors.activityDescription ? (
          <Alert variant="destructive" className="mt-2 py-2">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{text(errors.activityDescription)}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      <div className="space-y-2">
        <Label>
          {text("Avez-vous un produit ou un service fonctionnel ?")}<span className="text-red-500">*</span>
        </Label>
        <RadioGroup
          value={formData.hasWorkingProduct}
          onValueChange={(value) => handleRadioChange("hasWorkingProduct", value)}
          className="flex flex-row space-x-6"
        >
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Oui" id="product-yes" />
            <Label htmlFor="product-yes">{text("Oui")}</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="Non" id="product-no" />
            <Label htmlFor="product-no">{text("Non")}</Label>
          </div>
        </RadioGroup>
        {errors.hasWorkingProduct ? (
          <Alert variant="destructive" className="mt-2 py-2">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{text(errors.hasWorkingProduct)}</AlertDescription>
          </Alert>
        ) : null}
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="acceptTerms"
          checked={formData.acceptTerms}
          onCheckedChange={(checked) => setFieldValue("acceptTerms", Boolean(checked))}
          required
        />
        <Label htmlFor="acceptTerms" className="text-sm">
          {text("J'ai lu et accepté le")}{" "}
          <StartupRegulationDialog isOpen={isRegulationOpen} onOpenChange={setIsRegulationOpen} />
          . <span className="text-red-500">*</span>
        </Label>
      </div>
      {errors.acceptTerms ? (
        <Alert variant="destructive" className="mt-2 py-2">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{text(errors.acceptTerms)}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex justify-between">
        <Button type="button" variant="outline" onClick={onPrevious}>
          <ArrowLeft className="mr-2 h-4 w-4" /> {text("Précédent")}</Button>
        <Button type="submit" disabled={isSubmitting} className="bg-orange-500 transition-colors hover:bg-orange-600">
          {isSubmitting ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              {text("Envoi en cours...")}</>
          ) : (
            <>
              {text("Soumettre ma candidature")}<ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
