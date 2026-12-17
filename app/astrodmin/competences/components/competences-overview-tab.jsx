"use client"


import useAdminText from "@/components/i18n/use-admin-text"
import { useEffect, useState } from "react"
import { BarChart as BarChartIcon, TrendingUp, UserCheck, UserPlus, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"

export default function CompetencesOverviewTab({
  error,
  refreshing,
  fetchCandidates,
  stats,
  daysRange,
  setDaysRange,
  dailyApplicationsData,
  formationData,
  genderData,
  nationalityData,
  dashboardColors,
}) {
  const adminText = useAdminText()

  const [lastUpdatedLabel, setLastUpdatedLabel] = useState("")

  useEffect(() => {
    setLastUpdatedLabel(new Date().toLocaleTimeString())
  }, [stats.total, refreshing])

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{adminText("Total Candidatures")}</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">{adminText("Dernière mise à jour:")}{" "}{lastUpdatedLabel || "--:--:--"}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{adminText("Candidatures Femmes")}</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.femmes}</div>
            <p className="text-xs text-muted-foreground">{(stats.total > 0 ? Math.round((stats.femmes / stats.total) * 100) : 0)}{adminText("% du total")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{adminText("Candidats Acceptés")}</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.acceptes}</div>
            <p className="text-xs text-muted-foreground">{(stats.total > 0 ? Math.round((stats.acceptes / stats.total) * 100) : 0)}{adminText("% du total")}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{adminText("Candidats en Attente")}</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.enAttente}</div>
            <p className="text-xs text-muted-foreground">{(stats.total > 0 ? Math.round((stats.enAttente / stats.total) * 100) : 0)}{adminText("% du total")}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>{adminText("Candidatures par jour")}</CardTitle>
            <CardDescription>{adminText("Derniers")}{" "}{daysRange} {adminText("jour(s)")}</CardDescription>
            <div className="mt-2 flex gap-2">
              <Button variant={daysRange === 7 ? "default" : "outline"} size="sm" onClick={() => setDaysRange(7)}>
                {adminText("7j")}</Button>
              <Button variant={daysRange === 14 ? "default" : "outline"} size="sm" onClick={() => setDaysRange(14)}>
                {adminText("14j")}</Button>
              <Button variant={daysRange === 30 ? "default" : "outline"} size="sm" onClick={() => setDaysRange(30)}>
                {adminText("30j")}</Button>
            </div>
          </CardHeader>
          <CardContent className="pl-2">
            <ResponsiveContainer width="100%" height={350}>
              <LineChart
                data={dailyApplicationsData}
                margin={{
                  top: 5,
                  right: 30,
                  left: 20,
                  bottom: 5,
                }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="applications" stroke="#FF6384" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>{adminText("Répartition par formation")}</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Only formations with applications, every label shown (shortened), full name in the tooltip:
                with all formations, long names hid each other and bars appeared under the wrong label. */}
            {formationData.some((item) => item.total > 0) ? (
              <ResponsiveContainer width="100%" height={350}>
                <BarChart
                  data={formationData.filter((item) => item.total > 0)}
                  margin={{ top: 5, right: 20, left: 0, bottom: 40 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" interval={0} angle={-20} textAnchor="end" height={60}
                    tickFormatter={(value) => (value.length > 22 ? `${value.slice(0, 21)}…` : value)} />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend verticalAlign="top" />
                  <Bar dataKey="femmes" name="Femmes" fill="#FF6384" />
                  <Bar dataKey="hommes" name="Hommes" fill="#36A2EB" />
                </BarChart>
              </ResponsiveContainer>
            ) : <p className="py-16 text-center text-sm text-muted-foreground">{adminText("Aucune candidature pour cette sélection.")}</p>}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>{adminText("Répartition par genre")}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={adminText(({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`)}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={dashboardColors[index % dashboardColors.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>{adminText("Répartition par nationalité")}</CardTitle>
            <CardDescription>{adminText("Diversité des nationalités des candidats (toutes)")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="max-h-[380px] overflow-y-auto">
              <div style={{ width: "100%", height: Math.max(120, nationalityData.length * 26 + 80) }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={nationalityData} layout="vertical" margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="name" type="category" width={180} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => [`${value} candidat(s)`, "Candidatures"]} />
                    <Legend />
                    <Bar dataKey="value" name="Candidatures" fill="#FF6384" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
