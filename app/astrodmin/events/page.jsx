"use client"


import useAdminText from "@/components/i18n/use-admin-text"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Calendar,
  Plus,
  Eye,
  Edit,
  Trash,
  Users,
  MapPin,
  Clock,
  RefreshCw,
  Search,
  AlertCircle,
  Image as ImageIcon
} from "lucide-react"
import { toast } from "sonner"
import { getAdminAuthHeaders } from "@/app/utils/admin-auth"

export default function EventsManagementPage() {
  const adminText = useAdminText()

  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  
  const [eventsData, setEventsData] = useState([])
  const [showDialog, setShowDialog] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  
  const [formData, setFormData] = useState({
    title: "",
    date: "",
    time: "",
    location: "Orange Digital Center Dakar",
    category: "Workshop",
    maxParticipants: 30,
    description: "",
    image: ""
  })

  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"

  useEffect(() => {
    const authenticated = !!localStorage.getItem("admin_token")
    
    if (!authenticated) {
      router.push("/astrodmin")
      return
    }

    setIsAuthenticated(true)
    fetchEvents()
  }, [router])

  const fetchEvents = async () => {
    try {
      setRefreshing(true)
      const response = await fetch(`${API_BASE_URL}/api/admin/events`, {
        headers: getAdminAuthHeaders(),
      })
      const result = await response.json()
      
      if (result.success) {
        setEventsData(result.data || [])
      }
    } catch (error) {
      console.error("Erreur lors du chargement des événements:", error)
      toast.error(adminText("Erreur lors du chargement des événements"))
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const resetForm = () => {
    setFormData({
      title: "",
      date: "",
      time: "",
      location: "Orange Digital Center Dakar",
      category: "Workshop",
      maxParticipants: 30,
      description: "",
      image: ""
    })
    setEditingEvent(null)
  }

  const handleSubmit = async () => {
    // Validation
    if (!formData.title || !formData.date || !formData.time) {
      toast.error(adminText("Veuillez remplir tous les champs obligatoires"))
      return
    }

    try {
      const method = editingEvent ? "PATCH" : "POST"
      const body = editingEvent 
        ? { id: editingEvent.id, ...formData }
        : formData

      const response = await fetch(`${API_BASE_URL}/api/admin/events`, {
        method,
        headers: getAdminAuthHeaders({ "Content-Type": "application/json" }),
        body: JSON.stringify(body)
      })
      
      const result = await response.json()
      
      if (result.success) {
        toast.success((editingEvent ? adminText("Événement modifié avec succès") : adminText("Événement créé avec succès")))
        setShowDialog(false)
        resetForm()
        fetchEvents()
      }
    } catch (error) {
      toast.error(adminText("Erreur lors de l'enregistrement de l'événement"))
    }
  }

  const handleEdit = (event) => {
    setEditingEvent(event)
    setFormData({
      title: event.title,
      date: event.date,
      time: event.time,
      location: event.location,
      category: event.category,
      maxParticipants: event.maxParticipants,
      description: event.description || "",
      image: event.image || ""
    })
    setShowDialog(true)
  }

  const handleDelete = async (eventId) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer cet événement ?")) return
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/events?id=${eventId}`, {
        method: "DELETE",
        headers: getAdminAuthHeaders(),
      })
      
      const result = await response.json()
      
      if (result.success) {
        toast.success(adminText("Événement supprimé avec succès"))
        fetchEvents()
      }
    } catch (error) {
      toast.error(adminText("Erreur lors de la suppression de l'événement"))
    }
  }

  const getCategoryColor = (category) => {
    const colors = {
      Workshop: "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
      Masterclass: "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400",
      Conférence: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
      Pitch: "bg-orange-100 text-orange-800 dark:bg-orange-900/20 dark:text-orange-400",
      Networking: "bg-pink-100 text-pink-800 dark:bg-pink-900/20 dark:text-pink-400",
      Hackathon: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400"
    }
    return colors[category] || "bg-gray-100 text-gray-800"
  }

  const getStatusBadge = (status) => {
    if (status === "upcoming") {
      return <Badge className="bg-green-100 text-green-800">{adminText("À venir")}</Badge>
    } else if (status === "completed") {
      return <Badge className="bg-gray-100 text-gray-800">{adminText("Terminé")}</Badge>
    }
    return <Badge>{adminText("En cours")}</Badge>
  }

  const filteredEvents = eventsData.filter(event => {
    const matchesSearch = searchTerm === "" || 
      event.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.location?.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesCategory = categoryFilter === "all" || event.category === categoryFilter
    const matchesStatus = statusFilter === "all" || event.status === statusFilter
    
    return matchesSearch && matchesCategory && matchesStatus
  })

  const stats = {
    total: eventsData.length,
    upcoming: eventsData.filter(e => e.status === "upcoming").length,
    completed: eventsData.filter(e => e.status === "completed").length,
    totalParticipants: eventsData.reduce((sum, e) => sum + (e.currentParticipants || 0), 0)
  }

  if (!isAuthenticated || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-orange-500"></div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">{adminText("Gestion des Événements")}</h1>
          <p className="text-muted-foreground mt-1">
            {adminText("Créez et gérez les événements de l'Orange Digital Center")}</p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={fetchEvents} disabled={refreshing}>
            <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
            {adminText("Actualiser")}</Button>
          <Button onClick={() => {
            resetForm()
            setShowDialog(true)
          }}>
            <Plus className="mr-2 h-4 w-4" />
            {adminText("Créer un événement")}</Button>
        </div>
      </div>

      {/* Statistiques */}
      <div className="grid gap-4 md:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{adminText("Total Événements")}</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{adminText("À venir")}</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.upcoming}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{adminText("Terminés")}</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{adminText("Participants")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalParticipants}</div>
          </CardContent>
        </Card>
      </div>

      {/* Liste des événements */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>{adminText("Liste des événements")}</CardTitle>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={adminText("Rechercher...")}
                  className="pl-8 w-full sm:w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full sm:w-[140px]">
                  <SelectValue placeholder={adminText("Catégorie")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{adminText("Toutes")}</SelectItem>
                  <SelectItem value="Workshop">{adminText("Workshop")}</SelectItem>
                  <SelectItem value="Masterclass">{adminText("Masterclass")}</SelectItem>
                  <SelectItem value="Conférence">{adminText("Conférence")}</SelectItem>
                  <SelectItem value="Pitch">{adminText("Pitch")}</SelectItem>
                  <SelectItem value="Networking">{adminText("Networking")}</SelectItem>
                  <SelectItem value="Hackathon">{adminText("Hackathon")}</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-[140px]">
                  <SelectValue placeholder={adminText("Statut")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">{adminText("Tous")}</SelectItem>
                  <SelectItem value="upcoming">{adminText("À venir")}</SelectItem>
                  <SelectItem value="completed">{adminText("Terminé")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{adminText("Événement")}</TableHead>
                  <TableHead>{adminText("Catégorie")}</TableHead>
                  <TableHead>{adminText("Date & Heure")}</TableHead>
                  <TableHead>{adminText("Lieu")}</TableHead>
                  <TableHead>{adminText("Participants")}</TableHead>
                  <TableHead>{adminText("Statut")}</TableHead>
                  <TableHead className="text-right">{adminText("Actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEvents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                      <p className="text-muted-foreground">{adminText("Aucun événement trouvé")}</p>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredEvents.map((event) => (
                    <TableRow key={event.id}>
                      <TableCell className="font-medium">{adminText(event.title)}</TableCell>
                      <TableCell>
                        <Badge className={getCategoryColor(event.category)}>
                          {event.category}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span>{new Date(event.date).toLocaleDateString()}</span>
                          <span className="text-sm text-muted-foreground">{event.time}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1 text-muted-foreground" />
                          <span className="text-sm">{event.location}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <span>
                            {event.currentParticipants || 0} / {event.maxParticipants}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{getStatusBadge(event.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end space-x-2">
                          <Button variant="ghost" size="icon">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleEdit(event)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            onClick={() => handleDelete(event.id)}
                          >
                            <Trash className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Dialog de création/modification */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {(editingEvent ? adminText("Modifier l'événement") : adminText("Créer un nouvel événement"))}
            </DialogTitle>
            <DialogDescription>
              {adminText("Remplissez les informations de l'événement")}</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title">{adminText("Titre de l'événement *")}</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder={adminText("Ex: Workshop Design Thinking")}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="date">{adminText("Date *")}</Label>
                <Input
                  id="date"
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="time">{adminText("Heure *")}</Label>
                <Input
                  id="time"
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="location">{adminText("Lieu *")}</Label>
              <Input
                id="location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder={adminText("Orange Digital Center Dakar")}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="category">{adminText("Catégorie *")}</Label>
                <Select 
                  value={formData.category} 
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Workshop">{adminText("Workshop")}</SelectItem>
                    <SelectItem value="Masterclass">{adminText("Masterclass")}</SelectItem>
                    <SelectItem value="Conférence">{adminText("Conférence")}</SelectItem>
                    <SelectItem value="Pitch">{adminText("Pitch")}</SelectItem>
                    <SelectItem value="Networking">{adminText("Networking")}</SelectItem>
                    <SelectItem value="Hackathon">{adminText("Hackathon")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="maxParticipants">{adminText("Nombre de participants max *")}</Label>
                <Input
                  id="maxParticipants"
                  type="number"
                  value={formData.maxParticipants}
                  onChange={(e) => setFormData({ ...formData, maxParticipants: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="image">{adminText("URL de l'image (optionnel)")}</Label>
              <Input
                id="image"
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                placeholder={adminText("https://example.com/image.jpg")}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">{adminText("Description *")}</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder={adminText("Description de l'événement...")}
                rows={4}
              />
            </div>

            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {adminText("Les informations de l'événement seront visibles par tous les utilisateurs de la plateforme.")}</AlertDescription>
            </Alert>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowDialog(false)
              resetForm()
            }}>
              {adminText("Annuler")}</Button>
            <Button onClick={handleSubmit}>
              {(editingEvent ? adminText("Enregistrer les modifications") : adminText("Créer l'événement"))}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
