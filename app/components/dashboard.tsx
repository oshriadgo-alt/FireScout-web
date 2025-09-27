"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Calendar,
  LogOut,
  Plus,
  Clock,
  MapPin,
  UserIcon,
  Package,
  Menu,
  X,
  CheckCircle,
  Zap,
  AlertTriangle,
} from "lucide-react"
import type { User, Shift, Notification, EquipmentRequest } from "../types/user"
import ShiftCalendar from "./shift-calendar"
import RequestShiftModal from "./request-shift-modal"
import PostShiftModal from "./post-shift-modal"
import AdminPanel from "./admin-panel"
import NotificationPopup from "./notification-popup"
import EquipmentRequestModal from "./equipment-request-modal"
import { NotificationService } from "../services/notification-service"
import { PREDEFINED_ACCOUNTS } from "../types/user"

interface DashboardProps {
  user: User
  onLogout: () => void
}

export default function Dashboard({ user, onLogout }: DashboardProps) {
  const [showRequestModal, setShowRequestModal] = useState(false)
  const [showPostShiftModal, setShowPostShiftModal] = useState(false)
  const [showEquipmentModal, setShowEquipmentModal] = useState(false)
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null)
  const [shifts, setShifts] = useState<Shift[]>([
    {
      id: "1",
      date: "2024-01-15",
      startTime: "06:00",
      endTime: "14:00",
      station: "תחנת לוד (ראשית)",
      status: "available",
    },
    {
      id: "2",
      date: "2024-01-15",
      startTime: "14:00",
      endTime: "22:00",
      station: "תחנת מודיעין (משנה)",
      status: "assigned",
      assignedOfficer: "שוטר כהן",
    },
    {
      id: "3",
      date: "2024-01-16",
      startTime: "22:00",
      endTime: "06:00",
      station: "תחנת לוד (ראשית)",
      status: "requested",
      requestedBy: "שוטר לוי",
    },
  ])
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [equipmentRequests, setEquipmentRequests] = useState<EquipmentRequest[]>([])
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleRequestShift = async (request: any) => {
    const newShift: Shift = {
      id: Date.now().toString(),
      date: request.date,
      startTime: request.startTime,
      endTime: request.endTime,
      station: request.station,
      status: "requested",
      requestedBy: user.name,
    }
    setShifts([...shifts, newShift])
    setShowRequestModal(false)

    // Send notification to admin
    const adminUser = PREDEFINED_ACCOUNTS.find((acc) => acc.user.role === "admin")?.user
    if (adminUser) {
      const shiftDetails = `${request.station} בתאריך ${new Date(request.date).toLocaleDateString("he-IL")} (${request.startTime}-${request.endTime})`
      const notification = await NotificationService.notifyShiftRequest(adminUser, user.name, shiftDetails)

      // Add notification to state (in real app, this would be sent to admin's session)
      setNotifications((prev) => [...prev, notification])
    }
  }

  const handleEquipmentRequest = async (request: any) => {
    const newRequest: EquipmentRequest = {
      id: Date.now().toString(),
      requestedBy: user.name,
      requestedById: user.id,
      equipmentType: request.equipmentType,
      quantity: request.quantity,
      urgency: request.urgency,
      description: request.description,
      status: "pending",
      requestDate: new Date(),
    }

    setEquipmentRequests([...equipmentRequests, newRequest])
    setShowEquipmentModal(false)

    // Send notification to admins
    const adminUsers = PREDEFINED_ACCOUNTS.filter((acc) => acc.user.role === "admin")
    for (const adminAccount of adminUsers) {
      const notification: Notification = {
        id: Date.now().toString() + Math.random(),
        title: "בקשת ציוד חדשה",
        message: `${user.name} ביקש ${request.equipmentType} (כמות: ${request.quantity}) - דחיפות: ${request.urgency === "high" ? "גבוהה" : request.urgency === "medium" ? "בינונית" : "נמוכה"}`,
        type: request.urgency === "high" ? "error" : request.urgency === "medium" ? "warning" : "info",
        timestamp: new Date(),
        read: false,
      }
      setNotifications((prev) => [...prev, notification])
    }
  }

  const handleCompleteShift = (shift: Shift) => {
    setSelectedShift(shift)
    setShowPostShiftModal(true)
  }

  const handlePostShiftReport = (report: any) => {
    if (selectedShift) {
      setShifts(
        shifts.map((shift) => (shift.id === selectedShift.id ? { ...shift, status: "completed" as const } : shift)),
      )
    }
    setShowPostShiftModal(false)
    setSelectedShift(null)
  }

  const confirmEquipmentReceipt = (requestId: string) => {
    const updatedRequests = equipmentRequests.map((req) =>
      req.id === requestId ? { ...req, status: "completed" as const } : req,
    )
    setEquipmentRequests(updatedRequests)

    // Send notification to admins
    const request = equipmentRequests.find((req) => req.id === requestId)
    if (request) {
      const notification: Notification = {
        id: Date.now().toString(),
        title: "ציוד התקבל",
        message: `${user.name} אישר קבלת ${request.equipmentType} (כמות: ${request.quantity})`,
        type: "success",
        timestamp: new Date(),
        read: false,
      }
      setNotifications((prev) => [...prev, notification])
    }
  }

  const isAdmin = user.role === "admin"
  const [showAdminPanel, setShowAdminPanel] = useState(false)

  const dismissNotification = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary">ממתין לאישור</Badge>
      case "approved":
        return (
          <Badge variant="default" className="bg-blue-600">
            אושר
          </Badge>
        )
      case "fulfilled":
        return (
          <Badge variant="default" className="bg-green-600">
            מוכן לאיסוף
          </Badge>
        )
      case "rejected":
        return <Badge variant="destructive">נדחה</Badge>
      case "completed":
        return (
          <Badge variant="default" className="bg-gray-600">
            הושלם
          </Badge>
        )
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  const userEquipmentRequests = equipmentRequests.filter((req) => req.requestedById === user.id)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            {/* Mobile menu button */}
            <div className="flex items-center">
              <Button
                variant="ghost"
                size="sm"
                className="md:hidden p-2"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
              <div className="flex items-center space-x-2 space-x-reverse ml-2 md:ml-0">
                <Calendar className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
                <h1 className="text-sm sm:text-xl font-semibold text-gray-900 hidden sm:block">ניהול משמרות צופי אש</h1>
                <h1 className="text-sm font-semibold text-gray-900 sm:hidden">צופי אש</h1>
              </div>
            </div>

            {/* Desktop user info */}
            <div className="hidden md:flex items-center space-x-4 space-x-reverse">
              <div className="flex items-center space-x-2 space-x-reverse">
                <UserIcon className="h-5 w-5 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">{user.name}</span>
                <Badge variant="secondary" className="text-xs">
                  {user.badge}
                </Badge>
                <Badge variant={isAdmin ? "destructive" : "default"} className="text-xs">
                  {user.role === "admin" ? user.rank : "צופה אש"}
                </Badge>
              </div>
              {isAdmin && (
                <Button variant="outline" size="sm" onClick={() => setShowAdminPanel(!showAdminPanel)}>
                  {showAdminPanel ? "לוח בקרה" : "פאנל מנהל"}
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={onLogout}>
                <LogOut className="h-4 w-4 ml-2" />
                התנתק
              </Button>
            </div>

            {/* Mobile user badge */}
            <div className="md:hidden flex items-center space-x-2 space-x-reverse">
              <Badge variant={isAdmin ? "destructive" : "default"} className="text-xs">
                {isAdmin ? "מנהל" : "צופה"}
              </Badge>
              <Button variant="ghost" size="sm" onClick={onLogout} className="p-2">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden border-t bg-white py-4 space-y-3">
              <div className="px-4 space-y-2">
                <div className="text-sm font-medium text-gray-900">{user.name}</div>
                <div className="flex space-x-2 space-x-reverse">
                  <Badge variant="secondary" className="text-xs">
                    {user.badge}
                  </Badge>
                  <Badge variant={isAdmin ? "destructive" : "default"} className="text-xs">
                    {user.role === "admin" ? user.rank : "צופה אש"}
                  </Badge>
                </div>
              </div>
              <div className="border-t pt-3 px-4 space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start bg-transparent"
                  onClick={() => {
                    setShowEquipmentModal(true)
                    setMobileMenuOpen(false)
                  }}
                >
                  <Package className="h-4 w-4 ml-2" />
                  בקש ציוד
                </Button>
                <Button
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => {
                    setShowRequestModal(true)
                    setMobileMenuOpen(false)
                  }}
                >
                  <Plus className="h-4 w-4 ml-2" />
                  בקש משמרת
                </Button>
                {isAdmin && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full justify-start bg-transparent"
                    onClick={() => {
                      setShowAdminPanel(!showAdminPanel)
                      setMobileMenuOpen(false)
                    }}
                  >
                    {showAdminPanel ? "לוח בקרה" : "פאנל מנהל"}
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="px-4 sm:px-6 lg:px-8 py-4 sm:py-8 max-w-7xl mx-auto">
        {showAdminPanel && isAdmin ? (
          <AdminPanel
            shifts={shifts}
            onUpdateShifts={setShifts}
            currentUser={user}
            onAddNotification={(notification) => setNotifications((prev) => [...prev, notification])}
            equipmentRequests={equipmentRequests}
            onUpdateEquipmentRequests={setEquipmentRequests}
          />
        ) : (
          <>
            <div className="mb-4 sm:mb-6">
              <div className="text-center sm:text-right mb-4">
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900">לוח משמרות צופי אש</h2>
                <p className="text-sm sm:text-base text-gray-600">צפה ובקש משמרות זמינות</p>
              </div>

              <div className="hidden sm:flex gap-2 justify-center sm:justify-end">
                <Button onClick={() => setShowEquipmentModal(true)} variant="outline" size="sm">
                  <Package className="h-4 w-4 ml-2" />
                  בקש ציוד
                </Button>
                <Button onClick={() => setShowRequestModal(true)} size="sm">
                  <Plus className="h-4 w-4 ml-2" />
                  בקש משמרת
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 mb-6 sm:mb-8">
              <Card className="text-center">
                <CardHeader className="pb-2 px-4 pt-4">
                  <CardTitle className="text-sm font-medium flex items-center justify-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    משמרות זמינות
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="text-2xl font-bold">{shifts.filter((s) => s.status === "available").length}</div>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardHeader className="pb-2 px-4 pt-4">
                  <CardTitle className="text-sm font-medium flex items-center justify-center gap-2">
                    <UserIcon className="h-4 w-4 text-muted-foreground" />
                    הבקשות שלי
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="text-2xl font-bold">{shifts.filter((s) => s.requestedBy === user.name).length}</div>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardHeader className="pb-2 px-4 pt-4">
                  <CardTitle className="text-sm font-medium flex items-center justify-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    משמרות מוקצות
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="text-2xl font-bold">
                    {shifts.filter((s) => s.assignedOfficer === user.name).length}
                  </div>
                </CardContent>
              </Card>
            </div>

            {userEquipmentRequests.length > 0 && (
              <div className="mb-6 sm:mb-8">
                <h3 className="text-lg font-medium text-gray-900 mb-4 text-center sm:text-right">בקשות הציוד שלי</h3>
                <div className="space-y-3">
                  {userEquipmentRequests.map((request) => (
                    <Card key={request.id}>
                      <CardContent className="p-4">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
                          <div className="space-y-2 text-right order-2 sm:order-1">
                            <div className="flex items-center justify-end gap-2">
                              {getUrgencyIcon(request.urgency)}
                              <span className="text-sm font-medium">דחיפות: {getUrgencyText(request.urgency)}</span>
                              {getStatusBadge(request.status)}
                            </div>
                            <div className="text-sm text-gray-600 space-y-1">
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
                          </div>
                          <div className="order-1 sm:order-2">
                            {request.status === "fulfilled" && (
                              <Button
                                size="sm"
                                onClick={() => confirmEquipmentReceipt(request.id)}
                                className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                              >
                                <CheckCircle className="h-4 w-4 ml-1" />
                                אישור קבלה
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Calendar */}
            <ShiftCalendar shifts={shifts} user={user} onCompleteShift={handleCompleteShift} />
          </>
        )}
      </main>

      <div className="fixed bottom-4 left-4 sm:hidden z-40">
        <div className="flex flex-col gap-2">
          <Button size="sm" onClick={() => setShowRequestModal(true)} className="rounded-full w-12 h-12 shadow-lg">
            <Plus className="h-5 w-5" />
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowEquipmentModal(true)}
            className="rounded-full w-12 h-12 shadow-lg bg-white"
          >
            <Package className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* Modals */}
      <RequestShiftModal
        isOpen={showRequestModal}
        onClose={() => setShowRequestModal(false)}
        onSubmit={handleRequestShift}
      />

      <PostShiftModal
        isOpen={showPostShiftModal}
        onClose={() => setShowPostShiftModal(false)}
        onSubmit={handlePostShiftReport}
        shift={selectedShift}
      />

      <EquipmentRequestModal
        isOpen={showEquipmentModal}
        onClose={() => setShowEquipmentModal(false)}
        onSubmit={handleEquipmentRequest}
      />

      <NotificationPopup notifications={notifications} onDismiss={dismissNotification} />
    </div>
  )
}
