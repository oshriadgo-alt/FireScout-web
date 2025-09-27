"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { FileText, Download, Filter, Calendar, MapPin, Users, AlertTriangle } from "lucide-react"
import type { Shift, PostShiftReport } from "../types/user"
import { FIRE_STATIONS } from "../types/user"

interface DetailedReportsModalProps {
  isOpen: boolean
  onClose: () => void
  shifts: Shift[]
  reports: PostShiftReport[]
}

export default function DetailedReportsModal({ isOpen, onClose, shifts, reports }: DetailedReportsModalProps) {
  const [selectedTab, setSelectedTab] = useState("overview")
  const [filterStation, setFilterStation] = useState("all")
  const [filterDateFrom, setFilterDateFrom] = useState("")
  const [filterDateTo, setFilterDateTo] = useState("")

  const completedShifts = shifts.filter((shift) => shift.status === "completed")
  const filteredShifts = completedShifts.filter((shift) => {
    if (filterStation !== "all" && shift.station !== filterStation) return false
    if (filterDateFrom && shift.date < filterDateFrom) return false
    if (filterDateTo && shift.date > filterDateTo) return false
    return true
  })

  const totalCallouts = reports.reduce((sum, report) => sum + report.callouts, 0)
  const averageCallouts = reports.length > 0 ? (totalCallouts / reports.length).toFixed(1) : "0"

  const stationStats = FIRE_STATIONS.map((station) => {
    const stationShifts = completedShifts.filter((shift) => shift.station === station.name)
    const stationReports = reports.filter((report) => stationShifts.some((shift) => shift.id === report.shiftId))
    const stationCallouts = stationReports.reduce((sum, report) => sum + report.callouts, 0)

    return {
      station: station.name,
      type: station.type,
      shifts: stationShifts.length,
      callouts: stationCallouts,
      averageCallouts: stationShifts.length > 0 ? (stationCallouts / stationShifts.length).toFixed(1) : "0",
    }
  })

  const exportReports = () => {
    const csvContent = [
      ["תאריך", "תחנה", "מפקד משמרת", "מפקד צוות", "קריאות", "הערות"],
      ...filteredShifts.map((shift) => {
        const report = reports.find((r) => r.shiftId === shift.id)
        return [
          new Date(shift.date).toLocaleDateString("he-IL"),
          shift.station,
          report?.watchCommander || "",
          report?.teamCommand || "",
          report?.callouts?.toString() || "0",
          report?.additionalNotes || "",
        ]
      }),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `fire_watch_reports_${new Date().toISOString().split("T")[0]}.csv`
    link.click()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            דוחות מפורטים - מערכת ניהול משמרות צופי אש
          </DialogTitle>
          <DialogDescription>צפייה וניתוח מפורט של דוחות משמרות, סטטיסטיקות ונתונים</DialogDescription>
        </DialogHeader>

        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">סקירה כללית</TabsTrigger>
            <TabsTrigger value="detailed">דוחות מפורטים</TabsTrigger>
            <TabsTrigger value="statistics">סטטיסטיקות</TabsTrigger>
            <TabsTrigger value="export">ייצוא נתונים</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    סך משמרות
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{completedShifts.length}</div>
                  <p className="text-xs text-muted-foreground">משמרות שהושלמו</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    סך קריאות
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{totalCallouts}</div>
                  <p className="text-xs text-muted-foreground">קריאות כולל</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    ממוצע קריאות
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{averageCallouts}</div>
                  <p className="text-xs text-muted-foreground">קריאות למשמרת</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    תחנות פעילות
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{FIRE_STATIONS.length}</div>
                  <p className="text-xs text-muted-foreground">תחנות כולל</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>סטטיסטיקות לפי תחנות</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stationStats.map((stat, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Badge variant={stat.type === "main" ? "destructive" : "secondary"}>
                          {stat.type === "main" ? "ראשית" : "משנה"}
                        </Badge>
                        <span className="font-medium">{stat.station}</span>
                      </div>
                      <div className="flex gap-6 text-sm">
                        <div className="text-center">
                          <div className="font-bold">{stat.shifts}</div>
                          <div className="text-muted-foreground">משמרות</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold">{stat.callouts}</div>
                          <div className="text-muted-foreground">קריאות</div>
                        </div>
                        <div className="text-center">
                          <div className="font-bold">{stat.averageCallouts}</div>
                          <div className="text-muted-foreground">ממוצע</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="detailed" className="space-y-4">
            <div className="flex gap-4 items-end">
              <div className="space-y-2">
                <Label>סנן לפי תחנה</Label>
                <Select value={filterStation} onValueChange={setFilterStation}>
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">כל התחנות</SelectItem>
                    {FIRE_STATIONS.map((station) => (
                      <SelectItem key={station.id} value={station.name}>
                        {station.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>מתאריך</Label>
                <Input
                  type="date"
                  value={filterDateFrom}
                  onChange={(e) => setFilterDateFrom(e.target.value)}
                  className="w-40"
                />
              </div>
              <div className="space-y-2">
                <Label>עד תאריך</Label>
                <Input
                  type="date"
                  value={filterDateTo}
                  onChange={(e) => setFilterDateTo(e.target.value)}
                  className="w-40"
                />
              </div>
              <Button
                variant="outline"
                onClick={() => {
                  setFilterStation("all")
                  setFilterDateFrom("")
                  setFilterDateTo("")
                }}
              >
                <Filter className="h-4 w-4 ml-2" />
                נקה סינון
              </Button>
            </div>

            <div className="space-y-4">
              {filteredShifts.map((shift) => {
                const report = reports.find((r) => r.shiftId === shift.id)
                return (
                  <Card key={shift.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline">{shift.station}</Badge>
                            <span className="text-sm text-muted-foreground">
                              {new Date(shift.date).toLocaleDateString("he-IL")} • {shift.startTime}-{shift.endTime}
                            </span>
                          </div>
                          {report && (
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div>
                                <strong>מפקד משמרת:</strong> {report.watchCommander}
                              </div>
                              <div>
                                <strong>מפקד צוות:</strong> {report.teamCommand}
                              </div>
                              <div>
                                <strong>מספר קריאות:</strong> {report.callouts}
                              </div>
                              <div>
                                <strong>דווח על ידי:</strong> {shift.assignedOfficer}
                              </div>
                              {report.additionalNotes && (
                                <div className="col-span-2">
                                  <strong>הערות:</strong> {report.additionalNotes}
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                        <Badge variant={report ? "default" : "secondary"}>{report ? "דוח הוגש" : "ללא דוח"}</Badge>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          <TabsContent value="statistics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>התפלגות קריאות לפי תחנות</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stationStats.map((stat, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm">{stat.station}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{
                                width: `${(stat.callouts / Math.max(...stationStats.map((s) => s.callouts))) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm font-medium w-8">{stat.callouts}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>ממוצע קריאות לפי תחנות</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stationStats.map((stat, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <span className="text-sm">{stat.station}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-green-600 h-2 rounded-full"
                              style={{
                                width: `${(Number.parseFloat(stat.averageCallouts) / Math.max(...stationStats.map((s) => Number.parseFloat(s.averageCallouts)))) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-sm font-medium w-8">{stat.averageCallouts}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="export" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>ייצוא נתונים</CardTitle>
                <DialogDescription>ייצא את נתוני הדוחות לקובץ CSV לצורך ניתוח נוסף או גיבוי</DialogDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">דוחות משמרות מלאים</h4>
                    <p className="text-sm text-muted-foreground">
                      כולל את כל הנתונים: תאריכים, תחנות, מפקדים, קריאות והערות
                    </p>
                  </div>
                  <Button onClick={exportReports}>
                    <Download className="h-4 w-4 ml-2" />
                    ייצא CSV
                  </Button>
                </div>

                <div className="text-sm text-muted-foreground">
                  <p>
                    הקובץ יכלול {filteredShifts.length} משמרות מתוך {completedShifts.length} משמרות שהושלמו
                  </p>
                  <p>סינון נוכחי: {filterStation === "all" ? "כל התחנות" : filterStation}</p>
                  {filterDateFrom && <p>מתאריך: {filterDateFrom}</p>}
                  {filterDateTo && <p>עד תאריך: {filterDateTo}</p>}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={onClose}>
            סגור
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
