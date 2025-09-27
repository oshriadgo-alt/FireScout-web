"use client"

import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Wrench, Zap, AlertTriangle, Clock } from "lucide-react"

interface EquipmentRequestModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (request: {
    equipmentType: string
    quantity: number
    description: string
    urgency: "low" | "medium" | "high"
  }) => void
}

export default function EquipmentRequestModal({ isOpen, onClose, onSubmit }: EquipmentRequestModalProps) {
  const [equipmentType, setEquipmentType] = useState("")
  const [quantity, setQuantity] = useState(1)
  const [description, setDescription] = useState("")
  const [urgency, setUrgency] = useState<"low" | "medium" | "high">("medium")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!equipmentType || !description) return

    onSubmit({
      equipmentType,
      quantity,
      description,
      urgency, // Include urgency in submission
    })

    // Reset form
    setEquipmentType("")
    setQuantity(1)
    setDescription("")
    setUrgency("medium") // Reset urgency to default
  }

  const equipmentTypes = ["ציוד אורבני", "ציוד שדה ויער", "ציוד הדרכה", "אחר"]

  const urgencyOptions = [
    { value: "low", label: "נמוכה", icon: Clock, color: "text-green-600" },
    { value: "medium", label: "בינונית", icon: AlertTriangle, color: "text-yellow-600" },
    { value: "high", label: "גבוהה", icon: Zap, color: "text-red-600" },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Wrench className="h-5 w-5 text-red-600" />
            בקשת ציוד
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="equipmentType">סוג הציוד</Label>
            <Select value={equipmentType} onValueChange={setEquipmentType}>
              <SelectTrigger>
                <SelectValue placeholder="בחר סוג ציוד" />
              </SelectTrigger>
              <SelectContent>
                {equipmentTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="quantity">כמות</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(Number.parseInt(e.target.value) || 1)}
              className="text-right"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="urgency">דחיפות</Label>
            <Select value={urgency} onValueChange={(value: "low" | "medium" | "high") => setUrgency(value)}>
              <SelectTrigger>
                <SelectValue placeholder="בחר רמת דחיפות" />
              </SelectTrigger>
              <SelectContent>
                {urgencyOptions.map((option) => {
                  const IconComponent = option.icon
                  return (
                    <SelectItem key={option.value} value={option.value}>
                      <div className="flex items-center gap-2">
                        <IconComponent className={`h-4 w-4 ${option.color}`} />
                        <span>{option.label}</span>
                      </div>
                    </SelectItem>
                  )
                })}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">תיאור מפורט</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="תאר את הציוד הנדרש, מטרת השימוש ופרטים נוספים..."
              rows={4}
              className="text-right"
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              ביטול
            </Button>
            <Button type="submit" className="flex-1" disabled={!equipmentType || !description}>
              שלח בקשה
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
