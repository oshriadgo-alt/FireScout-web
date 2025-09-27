"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { FileText, Download, Filter } from "lucide-react"

interface SystemLog {
  id: string
  timestamp: Date
  level: "info" | "warning" | "error" | "success"
  category: "auth" | "shifts" | "equipment" | "system" | "notifications"
  message: string
  user?: string
  details?: string
}

interface SystemLogsModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function SystemLogsModal({ isOpen, onClose }: SystemLogsModalProps) {
  const [logs] = useState<SystemLog[]>([
    {
      id: "1",
      timestamp: new Date(Date.now() - 1000 * 60 * 5),
      level: "info",
      category: "auth",
      message: "משתמש התחבר למערכת",
      user: "מתן צבי הירש",
      details: "התחברות מוצלחת מכתובת IP: 192.168.1.100",
    },
    {
      id: "2",
      timestamp: new Date(Date.now() - 1000 * 60 * 15),
      level: "success",
      category: "shifts",
      message: "בקשת משמרת אושרה",
      user: "מתן צבי הירש",
      details: "אישור משמרת לתחנת לוד בתאריך 15/01/2025",
    },
    {
      id: "3",
      timestamp: new Date(Date.now() - 1000 * 60 * 30),
      level: "warning",
      category: "equipment",
      message: "בקשת ציוד דחופה התקבלה",
      user: "אושרי",
      details: "בקשה לציוד אורבני - כמות: 5",
    },
    {
      id: "4",
      timestamp: new Date(Date.now() - 1000 * 60 * 45),
      level: "error",
      category: "system",
      message: "שגיאה בשליחת התראה",
      details: "כשל בשליחת התראת SMS למספר 050-1234567",
    },
    {
      id: "5",
      timestamp: new Date(Date.now() - 1000 * 60 * 60),
      level: "info",
      category: "notifications",
      message: "הודעה כללית נשלחה",
      user: "מתן צבי הירש",
      details: "הודעה: 'תזכורת לבדיקת ציוד שבועית'",
    },
  ])

  const [filteredLogs, setFilteredLogs] = useState(logs)
  const [levelFilter, setLevelFilter] = useState<string>("all")
  const [categoryFilter, setCategoryFilter] = useState<string>("all")
  const [searchTerm, setSearchTerm] = useState("")

  const applyFilters = () => {
    let filtered = logs

    if (levelFilter !== "all") {
      filtered = filtered.filter((log) => log.level === levelFilter)
    }

    if (categoryFilter !== "all") {
      filtered = filtered.filter((log) => log.category === categoryFilter)
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (log) =>
          log.message.includes(searchTerm) || log.details?.includes(searchTerm) || log.user?.includes(searchTerm),
      )
    }

    setFilteredLogs(filtered)
  }

  const getLevelBadge = (level: string) => {
    switch (level) {
      case "info":
        return <Badge className="bg-blue-100 text-blue-800">מידע</Badge>
      case "success":
        return <Badge className="bg-green-100 text-green-800">הצלחה</Badge>
      case "warning":
        return <Badge className="bg-yellow-100 text-yellow-800">אזהרה</Badge>
      case "error":
        return <Badge className="bg-red-100 text-red-800">שגיאה</Badge>
      default:
        return <Badge variant="secondary">{level}</Badge>
    }
  }

  const getCategoryText = (category: string) => {
    switch (category) {
      case "auth":
        return "אימות"
      case "shifts":
        return "משמרות"
      case "equipment":
        return "ציוד"
      case "system":
        return "מערכת"
      case "notifications":
        return "התראות"
      default:
        return category
    }
  }

  const exportLogs = () => {
    const csvContent = [
      "זמן,רמה,קטגוריה,הודעה,משתמש,פרטים",
      ...filteredLogs.map(
        (log) =>
          `"${log.timestamp.toLocaleString("he-IL")}","${log.level}","${getCategoryText(log.category)}","${log.message}","${log.user || ""}","${log.details || ""}"`,
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `system-logs-${new Date().toISOString().split("T")[0]}.csv`
    link.click()
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-right flex items-center justify-end">
            <FileText className="h-5 w-5 ml-2" />
            יומני מערכת
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-right">סינון וחיפוש</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-right block">רמת חומרה</label>
                  <Select value={levelFilter} onValueChange={setLevelFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">הכל</SelectItem>
                      <SelectItem value="info">מידע</SelectItem>
                      <SelectItem value="success">הצלחה</SelectItem>
                      <SelectItem value="warning">אזהרה</SelectItem>
                      <SelectItem value="error">שגיאה</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-right block">קטגוריה</label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">הכל</SelectItem>
                      <SelectItem value="auth">אימות</SelectItem>
                      <SelectItem value="shifts">משמרות</SelectItem>
                      <SelectItem value="equipment">ציוד</SelectItem>
                      <SelectItem value="system">מערכת</SelectItem>
                      <SelectItem value="notifications">התראות</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-right block">חיפוש</label>
                  <Input
                    placeholder="חפש בלוגים..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="text-right"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-right block">פעולות</label>
                  <div className="flex gap-2">
                    <Button onClick={applyFilters} size="sm">
                      <Filter className="h-4 w-4 ml-1" />
                      סנן
                    </Button>
                    <Button onClick={exportLogs} size="sm" variant="outline">
                      <Download className="h-4 w-4 ml-1" />
                      ייצא
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <div className="text-sm text-gray-600">
                מציג {filteredLogs.length} מתוך {logs.length} רשומות
              </div>
            </div>

            {filteredLogs.map((log) => (
              <Card key={log.id}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="flex flex-col gap-2 min-w-0 flex-1">
                      <div className="flex items-center gap-2 justify-end">
                        <span className="text-sm text-gray-500">{log.timestamp.toLocaleString("he-IL")}</span>
                        <Badge variant="outline" className="text-xs">
                          {getCategoryText(log.category)}
                        </Badge>
                        {getLevelBadge(log.level)}
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{log.message}</div>
                        {log.user && <div className="text-sm text-gray-600 mt-1">משתמש: {log.user}</div>}
                        {log.details && (
                          <div className="text-sm text-gray-500 mt-2 p-2 bg-gray-50 rounded">{log.details}</div>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredLogs.length === 0 && (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-gray-500">לא נמצאו רשומות התואמות לקריטריונים</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
