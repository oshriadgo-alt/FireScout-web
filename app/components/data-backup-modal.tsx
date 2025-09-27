"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Download, Upload, Database, Calendar, Package, Users, FileText, HardDrive } from "lucide-react"

interface BackupItem {
  id: string
  name: string
  description: string
  size: string
  lastBackup: Date
  icon: React.ReactNode
  selected: boolean
}

interface DataBackupModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function DataBackupModal({ isOpen, onClose }: DataBackupModalProps) {
  const [backupItems, setBackupItems] = useState<BackupItem[]>([
    {
      id: "shifts",
      name: "נתוני משמרות",
      description: "כל המשמרות, בקשות ואישורים",
      size: "2.3 MB",
      lastBackup: new Date(Date.now() - 1000 * 60 * 60 * 24),
      icon: <Calendar className="h-5 w-5" />,
      selected: true,
    },
    {
      id: "users",
      name: "נתוני משתמשים",
      description: "פרטי משתמשים והרשאות",
      size: "0.8 MB",
      lastBackup: new Date(Date.now() - 1000 * 60 * 60 * 12),
      icon: <Users className="h-5 w-5" />,
      selected: true,
    },
    {
      id: "equipment",
      name: "נתוני ציוד",
      description: "בקשות ציוד ומלאי",
      size: "1.2 MB",
      lastBackup: new Date(Date.now() - 1000 * 60 * 60 * 6),
      icon: <Package className="h-5 w-5" />,
      selected: true,
    },
    {
      id: "reports",
      name: "דוחות",
      description: "דוחות משמרות וסטטיסטיקות",
      size: "3.1 MB",
      lastBackup: new Date(Date.now() - 1000 * 60 * 60 * 2),
      icon: <FileText className="h-5 w-5" />,
      selected: false,
    },
    {
      id: "system",
      name: "הגדרות מערכת",
      description: "קונפיגורציה ויומני מערכת",
      size: "0.5 MB",
      lastBackup: new Date(Date.now() - 1000 * 60 * 30),
      icon: <Database className="h-5 w-5" />,
      selected: false,
    },
  ])

  const [backupFormat, setBackupFormat] = useState("json")
  const [isBackingUp, setIsBackingUp] = useState(false)
  const [backupProgress, setBackupProgress] = useState(0)
  const [isRestoring, setIsRestoring] = useState(false)

  const toggleItemSelection = (itemId: string) => {
    setBackupItems((items) => items.map((item) => (item.id === itemId ? { ...item, selected: !item.selected } : item)))
  }

  const selectAll = () => {
    setBackupItems((items) => items.map((item) => ({ ...item, selected: true })))
  }

  const selectNone = () => {
    setBackupItems((items) => items.map((item) => ({ ...item, selected: false })))
  }

  const startBackup = async () => {
    setIsBackingUp(true)
    setBackupProgress(0)

    const selectedItems = backupItems.filter((item) => item.selected)
    const totalItems = selectedItems.length

    for (let i = 0; i < totalItems; i++) {
      await new Promise((resolve) => setTimeout(resolve, 1000))
      setBackupProgress(((i + 1) / totalItems) * 100)
    }

    // Create backup file
    const backupData = {
      timestamp: new Date().toISOString(),
      version: "1.0",
      items: selectedItems.map((item) => ({
        type: item.id,
        name: item.name,
        data: `[${item.name} backup data]`,
      })),
    }

    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: backupFormat === "json" ? "application/json" : "text/csv",
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = `fire-station-backup-${new Date().toISOString().split("T")[0]}.${backupFormat}`
    link.click()

    setIsBackingUp(false)
    setBackupProgress(0)
  }

  const handleFileRestore = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsRestoring(true)

    const reader = new FileReader()
    reader.onload = (e) => {
      try {
        const backupData = JSON.parse(e.target?.result as string)
        console.log("Backup data loaded:", backupData)

        setTimeout(() => {
          setIsRestoring(false)
          alert("השחזור הושלם בהצלחה!")
        }, 2000)
      } catch (error) {
        setIsRestoring(false)
        alert("שגיאה בקריאת קובץ הגיבוי")
      }
    }
    reader.readAsText(file)
  }

  const selectedCount = backupItems.filter((item) => item.selected).length
  const totalSize = backupItems
    .filter((item) => item.selected)
    .reduce((sum, item) => sum + Number.parseFloat(item.size), 0)
    .toFixed(1)

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-right flex items-center justify-end">
            <HardDrive className="h-5 w-5 ml-2" />
            גיבוי ושחזור נתונים
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Backup Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-right flex items-center justify-end">
                  <Download className="h-5 w-5 ml-2" />
                  יצירת גיבוי
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={selectAll}>
                      בחר הכל
                    </Button>
                    <Button size="sm" variant="outline" onClick={selectNone}>
                      בטל הכל
                    </Button>
                  </div>
                  <div className="text-sm text-gray-600">
                    נבחרו: {selectedCount} פריטים ({totalSize} MB)
                  </div>
                </div>

                <div className="space-y-2">
                  {backupItems.map((item) => (
                    <div key={item.id} className="flex items-center space-x-3 space-x-reverse p-3 border rounded-lg">
                      <Checkbox checked={item.selected} onCheckedChange={() => toggleItemSelection(item.id)} />
                      <div className="flex-1 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {item.icon}
                          <span className="font-medium">{item.name}</span>
                        </div>
                        <div className="text-sm text-gray-600">{item.description}</div>
                        <div className="text-xs text-gray-500">
                          גודל: {item.size} • גיבוי אחרון: {item.lastBackup.toLocaleString("he-IL")}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-right block">פורמט גיבוי</label>
                  <Select value={backupFormat} onValueChange={setBackupFormat}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="json">JSON</SelectItem>
                      <SelectItem value="csv">CSV</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {isBackingUp && (
                  <div className="space-y-2">
                    <div className="text-sm text-center">יוצר גיבוי...</div>
                    <Progress value={backupProgress} />
                  </div>
                )}

                <Button
                  onClick={startBackup}
                  disabled={selectedCount === 0 || isBackingUp}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  <Download className="h-4 w-4 ml-2" />
                  {isBackingUp ? "יוצר גיבוי..." : "צור גיבוי"}
                </Button>
              </CardContent>
            </Card>

            {/* Restore Section */}
            <Card>
              <CardHeader>
                <CardTitle className="text-right flex items-center justify-end">
                  <Upload className="h-5 w-5 ml-2" />
                  שחזור נתונים
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-gray-600 text-right">העלה קובץ גיבוי כדי לשחזר נתונים למערכת</div>

                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                  <div className="text-sm text-gray-600 mb-2">גרור קובץ גיבוי לכאן או לחץ לבחירה</div>
                  <input
                    type="file"
                    accept=".json,.csv"
                    onChange={handleFileRestore}
                    className="hidden"
                    id="restore-file"
                  />
                  <Button
                    variant="outline"
                    onClick={() => document.getElementById("restore-file")?.click()}
                    disabled={isRestoring}
                  >
                    בחר קובץ
                  </Button>
                </div>

                {isRestoring && (
                  <div className="text-center">
                    <div className="text-sm">משחזר נתונים...</div>
                    <Progress value={66} className="mt-2" />
                  </div>
                )}

                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="text-sm text-yellow-800 text-right">
                    <strong>אזהרה:</strong> שחזור נתונים יחליף את הנתונים הקיימים במערכת. וודא שיש לך גיבוי עדכני לפני
                    ביצוע השחזור.
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Backups */}
          <Card>
            <CardHeader>
              <CardTitle className="text-right">גיבויים אחרונים</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {[
                  { date: new Date(Date.now() - 1000 * 60 * 60 * 24), size: "4.2 MB", status: "הושלם" },
                  { date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), size: "3.8 MB", status: "הושלם" },
                  { date: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14), size: "3.5 MB", status: "הושלם" },
                ].map((backup, index) => (
                  <div key={index} className="flex justify-between items-center p-3 border rounded-lg">
                    <Badge className="bg-green-100 text-green-800">{backup.status}</Badge>
                    <div className="text-right">
                      <div className="font-medium">{backup.date.toLocaleDateString("he-IL")}</div>
                      <div className="text-sm text-gray-600">גודל: {backup.size}</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
