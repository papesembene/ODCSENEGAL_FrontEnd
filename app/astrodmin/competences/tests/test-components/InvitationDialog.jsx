"use client"

import useAdminText from "@/components/i18n/use-admin-text"
import TrainingName from "@/components/trainings/training-name"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Mail, RefreshCw, Copy, AlertCircle } from "lucide-react"
import { toast } from "sonner"
import { InvitationDeliveryStatus } from "./InvitationDeliveryStatus"

export function InvitationDialog({
  open,
  onOpenChange,
  selectedGroupForInvitation,
  invitationDetails,
  setInvitationDetails,
  testsData,
  handleTestSelection,
  sendingInvitations,
  handleConfirmAndSendInvitations,
}) {
  const adminText = useAdminText()

  const [testLinkBase, setTestLinkBase] = useState("")
  const [minTestDate, setMinTestDate] = useState("")

  useEffect(() => {
    setTestLinkBase(window.location.origin)
    setMinTestDate(new Date().toISOString().split("T")[0])
  }, [])

  const testLink = invitationDetails.test_id ? `${testLinkBase}/test/${invitationDetails.test_id}` : ""

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[95vw] sm:max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader>
          <DialogTitle>{adminText("Envoyer les invitations")}</DialogTitle>
          <DialogDescription>
            {adminText("Configurez les détails du test avant d'envoyer les invitations à")}{adminText(" ")}
            {selectedGroupForInvitation?.candidate_count} {adminText("candidat(s)")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 overflow-y-auto flex-1 pr-2 -mr-2">
          {(selectedGroupForInvitation?.id ? <InvitationDeliveryStatus groupId={selectedGroupForInvitation.id} refreshToken={sendingInvitations} /> : null)}
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md">
            <h4 className="font-medium mb-2">{adminText("Groupe :")}{" "}{selectedGroupForInvitation?.name}</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div>
                <span className="text-muted-foreground">{adminText("Formation :")}</span>
                <span className="ml-2 font-medium"><TrainingName value={selectedGroupForInvitation?.formation} /></span>
              </div>
              <div>
                <span className="text-muted-foreground">{adminText("Candidats :")}</span>
                <span className="ml-2 font-medium">{selectedGroupForInvitation?.candidate_count}</span>
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="invitation-test">
              {adminText("Test à passer")}{" "}<span className="text-red-500">*</span>
            </Label>
            <Select value={invitationDetails.test_id} onValueChange={handleTestSelection}>
              <SelectTrigger id="invitation-test">
                <SelectValue placeholder={adminText("Sélectionnez un test")} />
              </SelectTrigger>
              <SelectContent>
                {testsData.length === 0 ? (
                  <SelectItem value="none" disabled>
                    {adminText("Aucun test disponible")}</SelectItem>
                ) : (
                  testsData.map((test) => (
                    <SelectItem key={test.id} value={test.id}>
                      {adminText(test.title)} (<TrainingName value={test.referentiel} />) - {(test.scheduledDate ? `📅 ${test.scheduledDate}` : adminText(""))}{adminText(" ")}
                      {(test.scheduledTime ? `🕐 ${test.scheduledTime}` : adminText(""))} - {test.duration} {adminText("min")}</SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="invitation-date">{adminText("Date du test *")}</Label>
              <Input
                id="invitation-date"
                type="date"
                value={invitationDetails.test_date}
                onChange={(e) => setInvitationDetails({ ...invitationDetails, test_date: e.target.value })}
                min={minTestDate}
                disabled={!!invitationDetails.test_id}
                className={invitationDetails.test_id ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed" : ""}
              />
            </div>
            <div>
              <Label htmlFor="invitation-time">{adminText("Heure de début *")}</Label>
              <Input
                id="invitation-time"
                type="time"
                value={invitationDetails.test_time}
                onChange={(e) => setInvitationDetails({ ...invitationDetails, test_time: e.target.value })}
                disabled={!!invitationDetails.test_id}
                className={invitationDetails.test_id ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed" : ""}
              />
            </div>
          </div>

          <div>
            <Label htmlFor="invitation-duration">{adminText("Durée (minutes)")}</Label>
            <Input
              id="invitation-duration"
              type="number"
              min="5"
              max="300"
              value={invitationDetails.duration}
              onChange={(e) => setInvitationDetails({ ...invitationDetails, duration: parseInt(e.target.value) || 60 })}
              disabled={!!invitationDetails.test_id}
              className={invitationDetails.test_id ? "bg-gray-100 dark:bg-gray-800 cursor-not-allowed" : ""}
            />
          </div>

          {invitationDetails.test_id && (
            <div>
              <Label htmlFor="test-link">{adminText("Lien du test")}</Label>
              <div className="flex gap-2">
                <Input
                  id="test-link"
                  type="text"
                  value={testLink}
                  readOnly
                  className="bg-gray-50 dark:bg-gray-900"
                />
                <Button
                  variant="outline"
                  onClick={() => {
                    navigator.clipboard.writeText(testLink).then(() => toast.success(adminText("Lien copié !")))
                  }}
                  disabled={!testLink}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}

          <div>
            <Label htmlFor="invitation-location">{adminText("Lieu du test")}</Label>
            <Input
              id="invitation-location"
              value={invitationDetails.location}
              onChange={(e) => setInvitationDetails({ ...invitationDetails, location: e.target.value })}
              placeholder={adminText("Ex: En ligne, Salle A...")}
            />
          </div>

          <div>
            <Label htmlFor="invitation-instructions">{adminText("Instructions particulières")}</Label>
            <Textarea
              id="invitation-instructions"
              value={invitationDetails.instructions}
              onChange={(e) => setInvitationDetails({ ...invitationDetails, instructions: e.target.value })}
              placeholder={adminText("Instructions à communiquer aux candidats...")}
              rows={3}
            />
          </div>
        </div>

        <DialogFooter className="mt-4 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={sendingInvitations}>
            {adminText("Fermer")}</Button>
          <Button
            onClick={handleConfirmAndSendInvitations}
            disabled={sendingInvitations || !invitationDetails.test_id || !invitationDetails.test_date || !invitationDetails.test_time}
          >
            {sendingInvitations ? (
              <>
                <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                {adminText("Envoi en cours...")}</>
            ) : (
              <>
                <Mail className="mr-2 h-4 w-4" />
                {adminText("Confirmer et envoyer")}</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
