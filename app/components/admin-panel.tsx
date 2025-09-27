"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Users,
  Calendar,
  FileText,
  Settings,
  Package,
  Bell,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  Zap,
  MapPin,
} from "lucide-react"
import type { Shift, User, EquipmentRequest, Notification, PostShiftReport } from "../types/user"
import CreateNotificationModal from "./create-notification-modal"
import DetailedReportsModal from "./detailed-reports-modal"
import UserManagementModal from "./user-management-modal"
import StationManagementModal from "./station-management-modal"
import SystemLogsModal from "./system-logs-modal"
import DataBackupModal from "./data-backup-modal"
import { NotificationService } from "../services/notification-service"
import { PREDEFINED_ACCOUNTS } from "../types/user"

interface AdminPanelProps {
  shifts: Shift[]
  onUpdateShifts: (shifts: Shift[]) => void
  currentUser: User
  onAddNotification: (notification: Notification) => void
  equipmentRequests: EquipmentRequest[]
  onUpdateEquipmentRequests: (requests: EquipmentRequest[]) => void
}

export default function AdminPanel({
  shifts,
  onUpdateShifts,
  currentUser,
  onAddNotification,
  equipmentRequests,
  onUpdateEquipmentRequests,
}: AdminPanelProps) {
  const [selectedTab, setSelectedTab] = useState("overview")
  const [showNotificationModal, setShowNotificationModal] = useState(false)
  const [showDetailedReports, setShowDetailedReports] = useState(false)
  const [showUserManagement, setShowUserManagement] = useState(false)
  const [showStationManagement, setShowStationManagement] = useState(false)
  const [showSystemLogs, setShowSystemLogs] = useState(false)
  const [showDataBackup, setShowDataBackup] = useState(false)
  const [shiftReports, setShiftReports] = useState<PostShiftReport[]>([])

  const pendingRequests = shifts.filter((shift) => shift.status === "requested")
  const completedShifts = shifts.filter((shift) => shift.status === "completed")
  const activeShifts = shifts.filter((shift) => shift.status === "assigned")
  const pendingEquipmentRequests = equipmentRequests.filter((req) => req.status === "pending")

  const approveRequest = async (shiftId: string) => {
    const shift = shifts.find((s) => s.id === shiftId)
    if (!shift) return

    const updatedShifts = shifts.map((s) =>
      s.id === shiftId ? { ...s, status: "assigned" as const, assignedOfficer: s.requestedBy } : s,
    )
    onUpdateShifts(updatedShifts)

    // Send notification to officer
    const officerUser = PREDEFINED_ACCOUNTS.find((acc) => acc.user.name === shift.requestedBy)?.user
    if (officerUser) {
      const shiftDetails = `${shift.station} בתאריך ${new Date(shift.date).toLocaleDateString("he-IL")} (${shift.startTime}-${shift.endTime})`
      const notification = await NotificationService.notifyShiftApproval(officerUser, shiftDetails, true)
      onAddNotification(notification)
    }
  }

  const rejectRequest = async (shiftId: string) => {
    const shift = shifts.find((s) => s.id === shiftId)
    if (!shift) return

    const updatedShifts = shifts.filter((s) => s.id !== shiftId)
    onUpdateShifts(updatedShifts)

    // Send notification to officer
    const officerUser = PREDEFINED_ACCOUNTS.find((acc) => acc.user.name === shift.requestedBy)?.user
    if (officerUser) {
      const shiftDetails = `${shift.station} בתאריך ${new Date(shift.date).toLocaleDateString("he-IL")} (${shift.startTime}-${shift.endTime})`
      const notification = await NotificationService.notifyShiftApproval(officerUser, shiftDetails, false)
      onAddNotification(notification)
    }
  }

  const approveEquipmentRequest = (requestId: string) => {
    const updatedRequests = equipmentRequests.map((req) =>
      req.id === requestId
        ? { ...req, status: "approved" as const, approvedBy: currentUser.name, approvedDate: new Date() }
        : req,
    )
    onUpdateEquipmentRequests(updatedRequests)

    // Send notification to requester
    const request = equipmentRequests.find((req) => req.id === requestId)
    if (request) {
      const notification: Notification = {
        id: Date.now().toString(),
        title: "בקשת ציוד אושרה",
        message: `בקשתך עבור ${request.equipmentType} (כמות: ${request.quantity}) אושרה על ידי ${currentUser.name}`,
        type: "success",
        timestamp: new Date(),
        read: false,
      }
      onAddNotification(notification)
    }
  }

  const rejectEquipmentRequest = (requestId: string) => {
    const updatedRequests = equipmentRequests.map((req) =>
      req.id === requestId
        ? { ...req, status: "rejected" as const, approvedBy: currentUser.name, approvedDate: new Date() }
        : req,
    )
    onUpdateEquipmentRequests(updatedRequests)

    // Send notification to requester
    const request = equipmentRequests.find((req) => req.id === requestId)
    if (request) {
      const notification: Notification = {
        id: Date.now().toString(),
        title: "בקשת ציוד נדחתה",
        message: `בקשתך עבור ${request.equipmentType} (כמות: ${request.quantity}) נדחתה על ידי ${currentUser.name}`,
        type: "error",
        timestamp: new Date(),
        read: false,
      }
      onAddNotification(notification)
    }
  }

  const handleCreateNotification = (notificationData: {
    title: string
    message: string
    type: "info" | "success" | "warning" | "error"
  }) => {
    const notification: Notification = {
      id: Date.now().toString(),
      title: notificationData.title,
      message: notificationData.message,
      type: notificationData.type,
      timestamp: new Date(),
      read: false,
    }
    onAddNotification(notification)
    setShowNotificationModal(false)
  }

  const getUrgencyIcon = (urgency: string) => {
    switch (urgency) {
      case "high":
        return <Zap className="h-4 w-4 text-red-600" />
      case "medium":
        return <AlertTriangle className="h-4 w-4 text-yellow-600" />
      case "low":
        return <Clock className="h-4 w-4 text-green-600" />
      default:
        return <Clock className="h-4 w-4 text-gray-600" />
    }
  }

  const getUrgencyText = (urgency: string) => {
    switch (urgency) {
      case "high":
        return "גבוהה"
      case "medium":
        return "בינונית"
      case "low":
        return "נמוכה"
      default:
        return "לא צוין"
    }
  }

  const updateEquipmentUrgency = (requestId: string, newUrgency: "low" | "medium" | "high") => {
    const updatedRequests = equipmentRequests.map((req) =>
      req.id === requestId ? { ...req, urgency: newUrgency } : req,
    )
    onUpdateEquipmentRequests(updatedRequests)
  }

  const markEquipmentFulfilled = (requestId: string) => {
    const updatedRequests = equipmentRequests.map((req) =>
      req.id === requestId ? { ...req, status: "fulfilled" as const } : req,
    )
    onUpdateEquipmentRequests(updatedRequests)

    // Send notification to requester
    const request = equipmentRequests.find((req) => req.id === requestId)
    if (request) {
      const notification: Notification = {
        id: Date.now().toString(),
        title: "ציוד מוכן לאיסוף",
        message: `הציוד ${request.equipmentType} (כמות: ${request.quantity}) מוכן לאיסוף`,
        type: "info",
        timestamp: new Date(),
        read: false,
      }
      onAddNotification(notification)
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-2">
          <Badge variant="destructive" className="text-sm w-fit">
            {currentUser.rank}
          </Badge>
          <Button onClick={() => setShowNotificationModal(true)} size="sm" variant="outline" className="w-fit">
            <Bell className="h-4 w-4 ml-2" />
            צור הודעה
          </Button>
        </div>
        <div className="text-center sm:text-right">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">לוח בקרה מפקד צופי אש</h2>
          <p className="text-sm sm:text-base text-gray-600">ניהול משמרות, ציוד, צופי אש והגדרות מערכת</p>
        </div>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab}>
        <div className="overflow-x-auto">
          <TabsList className="grid w-full grid-cols-5 min-w-[500px] sm:min-w-0">
            <TabsTrigger value="overview" className="text-xs sm:text-sm">
              <Users className="h-4 w-4 ml-1 sm:ml-2" />
              <span className="hidden sm:inline">סקירה</span>
            </TabsTrigger>
            <TabsTrigger value="requests" className="text-xs sm:text-sm">
              <Calendar className="h-4 w-4 ml-1 sm:ml-2" />
              <span className="hidden sm:inline">בקשות</span> ({pendingRequests.length})
            </TabsTrigger>
            <TabsTrigger value="equipment" className="text-xs sm:text-sm">
              <Package className="h-4 w-4 ml-1 sm:ml-2" />
              <span className="hidden sm:inline">ציוד</span> ({pendingEquipmentRequests.length})
            </TabsTrigger>
            <TabsTrigger value="reports" className="text-xs sm:text-sm">
              <FileText className="h-4 w-4 ml-1 sm:ml-2" />
              <span className="hidden sm:inline">דוחות</span>
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-xs sm:text-sm">
              <Settings className="h-4 w-4 ml-1 sm:ml-2" />
              <span className="hidden sm:inline">הגדרות</span>
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="overview" className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-6">
            <Card>
              <CardHeader className="pb-2 px-3 sm:px-4">
                <CardTitle className="text-xs sm:text-sm font-medium text-center">סך הכל משמרות</CardTitle>
              </CardHeader>
              <CardContent className="px-3 sm:px-4 text-center">
                <div className="text-xl sm:text-2xl font-bold">{shifts.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2 px-3 sm:px-4">
                <CardTitle className="text-xs sm:text-sm font-medium text-center">בקשות ממתינות</CardTitle>
              </CardHeader>
              <CardContent className="px-3 sm:px-4 text-center">
                <div className="text-xl sm:text-2xl font-bold text-yellow-600">{pendingRequests.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2 px-3 sm:px-4">
                <CardTitle className="text-xs sm:text-sm font-medium text-center">משמרות פעילות</CardTitle>
              </CardHeader>
              <CardContent className="px-3 sm:px-4 text-center">
                <div className="text-xl sm:text-2xl font-bold text-blue-600">{activeShifts.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2 px-3 sm:px-4">
                <CardTitle className="text-xs sm:text-sm font-medium text-center">הושלמו</CardTitle>
              </CardHeader>
              <CardContent className="px-3 sm:px-4 text-center">
                <div className="text-xl sm:text-2xl font-bold text-green-600">{completedShifts.length}</div>
              </CardContent>
            </Card>
            <Card className="col-span-2 sm:col-span-1">
              <CardHeader className="pb-2 px-3 sm:px-4">
                <CardTitle className="text-xs sm:text-sm font-medium text-center">בקשות ציוד</CardTitle>
              </CardHeader>
              <CardContent className="px-3 sm:px-4 text-center">
                <div className="text-xl sm:text-2xl font-bold text-purple-600">{pendingEquipmentRequests.length}</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="requests" className="space-y-3 sm:space-y-4">
          {pendingRequests.length === 0 ? (
            <Card>
              <CardContent className="text-center py-6 sm:py-8">
                <p className="text-gray-500">אין בקשות משמרת ממתינות</p>
              </CardContent>
            </Card>
          ) : (
            pendingRequests.map((shift) => (
              <Card key={shift.id}>
                <CardContent className="p-4 sm:p-6">
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                      <div className="space-y-2 text-right order-2 sm:order-1">
                        <div className="flex items-center justify-end space-x-2 space-x-reverse">
                          <span className="font-medium">{shift.requestedBy}</span>
                          <Badge variant="outline">בקשה</Badge>
                        </div>
                        <div className="text-sm text-gray-600 space-y-1">
                          <div>תחנה: {shift.station}</div>
                          <div>תאריך: {new Date(shift.date).toLocaleDateString("he-IL")}</div>
                          <div>
                            שעות: {shift.startTime} - {shift.endTime}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-2 order-1 sm:order-2">
                        <Button
                          size="sm"
                          onClick={() => approveRequest(shift.id)}
                          className="bg-green-600 hover:bg-green-700 flex-1 sm:flex-none"
                        >
                          אשר
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => rejectRequest(shift.id)}
                          className="text-red-600 border-red-600 hover:bg-red-50 flex-1 sm:flex-none"
                        >
                          דחה
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="equipment" className="space-y-3 sm:space-y-4">
          {pendingEquipmentRequests.length === 0 ? (
            <Card>
              <CardContent className="text-center py-6 sm:py-8">
                <p className="text-gray-500">אין בקשות ציוד ממתינות</p>
              </CardContent>
            </Card>
          ) : (
            pendingEquipmentRequests.map((request) => (
              <Card key={request.id}>
                <CardContent className="p-4 sm:p-6">
                  <div className="space-y-4">
                    <div className="flex flex-col gap-3">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-2">
                          {getUrgencyIcon(request.urgency)}
                          <span className="text-sm font-medium">דחיפות: {getUrgencyText(request.urgency)}</span>
                          <Select
                            value={request.urgency}
                            onValueChange={(value: "low" | "medium" | "high") =>
                              updateEquipmentUrgency(request.id, value)
                            }
                          >
                            <SelectTrigger className="w-24 h-6 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="low">נמוכה</SelectItem>
                              <SelectItem value="medium">בינונית</SelectItem>
                              <SelectItem value="high">גבוהה</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex items-center space-x-2 space-x-reverse">
                          <span className="font-medium text-sm sm:text-base">{request.requestedBy}</span>
                          <Badge variant="outline" className="text-xs">
                            בקשת ציוד
                          </Badge>
                        </div>
                      </div>
                      <div className="text-sm text-gray-600 space-y-1 text-right">
                        <div>
                          <strong>סוג ציוד:</strong> {request.equipmentType}
                        </div>
                        <div>
                          <strong>כמות:</strong> {request.quantity}
                        </div>
                        <div>
                          <strong>תאריך בקשה:</strong> {request.requestDate.toLocaleDateString("he-IL")}
                        </div>
                        <div>
                          <strong>תיאור:</strong> {request.description}
                        </div>
                      </div>
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          onClick={() => approveEquipmentRequest(request.id)}
                          className="bg-green-600 hover:bg-green-700 flex-1"
                        >
                          <CheckCircle className="h-4 w-4 ml-1" />
                          אשר
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => markEquipmentFulfilled(request.id)}
                          className="bg-blue-600 hover:bg-blue-700 flex-1"
                        >
                          <Package className="h-4 w-4 ml-1" />
                          מוכן
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => rejectEquipmentRequest(request.id)}
                          className="text-red-600 border-red-600 hover:bg-red-50 flex-1"
                        >
                          <XCircle className="h-4 w-4 ml-1" />
                          דחה
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
            <h3 className="text-lg font-medium text-center sm:text-right">דוחות ונתונים</h3>
            <Button onClick={() => setShowDetailedReports(true)} size="sm" className="w-full sm:w-auto">
              <FileText className="h-4 w-4 ml-2" />
              דוחות מפורטים
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2 px-3 sm:px-4">
                <CardTitle className="text-sm sm:text-base font-medium text-center">משמרות שהושלמו</CardTitle>
              </CardHeader>
              <CardContent className="px-3 sm:px-4 text-center">
                <div className="text-xl sm:text-2xl font-bold">{completedShifts.length}</div>
                <p className="text-xs sm:text-sm text-muted-foreground">עם דוחות</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 px-3 sm:px-4">
                <CardTitle className="text-sm sm:text-base font-medium text-center">סך קריאות</CardTitle>
              </CardHeader>
              <CardContent className="px-3 sm:px-4 text-center">
                <div className="text-xl sm:text-2xl font-bold">
                  {shiftReports.reduce((sum, report) => sum + report.callouts, 0)}
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">קריאות כולל</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2 px-3 sm:px-4">
                <CardTitle className="text-sm sm:text-base font-medium text-center">ממוצע קריאות</CardTitle>
              </CardHeader>
              <CardContent className="px-3 sm:px-4 text-center">
                <div className="text-xl sm:text-2xl font-bold">
                  {shiftReports.length > 0
                    ? (shiftReports.reduce((sum, report) => sum + report.callouts, 0) / shiftReports.length).toFixed(1)
                    : "0"}
                </div>
                <p className="text-xs sm:text-sm text-muted-foreground">למשמרת</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-center sm:text-right">דוחות אחרונים</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {completedShifts.length === 0 ? (
                <p className="text-gray-500">אין משמרות שהושלמו עם דוחות</p>
              ) : (
                completedShifts.slice(0, 5).map((shift) => (
                  <div key={shift.id} className="border-r-4 border-r-green-500 pr-4 py-2 text-right">
                    <div className="font-medium">{shift.assignedOfficer}</div>
                    <div className="text-sm text-gray-600">
                      {shift.station} • {new Date(shift.date).toLocaleDateString("he-IL")} • {shift.startTime}-
                      {shift.endTime}
                    </div>
                    <Badge variant="secondary" className="mt-1">
                      דוח הוגש
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-center sm:text-right">הגדרות מערכת</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                variant="outline"
                className="w-full justify-center sm:justify-start bg-transparent"
                onClick={() => setShowUserManagement(true)}
              >
                <Users className="h-4 w-4 ml-2" />
                ניהול משתמשים
              </Button>
              <Button
                variant="outline"
                className="w-full justify-center sm:justify-start bg-transparent"
                onClick={() => setShowStationManagement(true)}
              >
                <MapPin className="h-4 w-4 ml-2" />
                ניהול תחנות
              </Button>
              <Button
                variant="outline"
                className="w-full justify-center sm:justify-start bg-transparent"
                onClick={() => setShowSystemLogs(true)}
              >
                <FileText className="h-4 w-4 ml-2" />
                יומני מערכת
              </Button>
              <Button
                variant="outline"
                className="w-full justify-center sm:justify-start bg-transparent"
                onClick={() => setShowDataBackup(true)}
              >
                <Settings className="h-4 w-4 ml-2" />
                גיבוי נתונים
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CreateNotificationModal
        isOpen={showNotificationModal}
        onClose={() => setShowNotificationModal(false)}
        onSubmit={handleCreateNotification}
      />

      <DetailedReportsModal
        isOpen={showDetailedReports}
        onClose={() => setShowDetailedReports(false)}
        shifts={shifts}
        reports={shiftReports}
      />

      <UserManagementModal
        isOpen={showUserManagement}
        onClose={() => setShowUserManagement(false)}
        currentUser={currentUser}
      />

      <StationManagementModal isOpen={showStationManagement} onClose={() => setShowStationManagement(false)} />

      <SystemLogsModal isOpen={showSystemLogs} onClose={() => setShowSystemLogs(false)} />

      <DataBackupModal isOpen={showDataBackup} onClose={() => setShowDataBackup(false)} />
    </div>
  )
}
