"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Bell, Info, CheckCircle, AlertTriangle, XCircle } from "lucide-react"

interface CreateNotificationModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (notification: {
    title: string
    message: string
    type: "info" | "success" | "warning" | "error"
  }) => void
}

export default function CreateNotificationModal({ isOpen, onClose, onSubmit }: CreateNotificationModalProps) {
  const [title, setTitle] = useState("")
  const [message, setMessage] = useState("")
  const [type, setType] = useState<"info" | "success" | "warning" | "error">("info")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !message) return

    onSubmit({
      title,
      message,
      type,
    })

    // Reset form
    setTitle("")
    setMessage("")
    setType("info")
  }

  const notificationTypes = [
    { value: "info", label: "מידע", icon: Info, color: "text-blue-600" },
    { value: "success", label: "הצלחה", icon: CheckCircle, color: "text-green-600" },
    { value: "warning", label: "אזהרה", icon: AlertTriangle, color: "text-yellow-600" },
    { value: "error", label: "שגיאה", icon: XCircle, color: "text-red-600" },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-blue-600" />
            יצירת הודעה קופצת
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">כותרת ההודעה</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="הכנס כותרת להודעה"
              className="text-right"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">סוג ההודעה</Label>
            <Select value={type} onValueChange={(value: "info" | "success" | "warning" | "error") => setType(value)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {notificationTypes.map((option) => {
                  const Icon = option.icon
                  return (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <Icon className={`h-4 w-4 ${option.color}`} />
                        {option.label}
                      </div>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">תוכן ההודעה</Label>
            <Textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="הכנס את תוכן ההודעה..."
              rows={4}
              className="text-right"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              ביטול
            </Button>
            <Button type="submit" className="flex-1" disabled={!title || !message}>
              שלח הודעה
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
