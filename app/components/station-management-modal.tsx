"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { MapPin, Plus, Edit, Trash2 } from "lucide-react"

interface Station {
  id: string
  name: string
  type: "main" | "secondary"
  address: string
  equipment: string[]
  status: "active" | "maintenance" | "inactive"
}

interface StationManagementModalProps {
  isOpen: boolean
  onClose: () => void
}

export default function StationManagementModal({ isOpen, onClose }: StationManagementModalProps) {
  const [stations, setStations] = useState<Station[]>([
    {
      id: "1",
      name: "תחנת לוד (ראשית)",
      type: "main",
      address: "רחוב הכבאים 1, לוד",
      equipment: ["כבאית עירונית", "סולם נייד", "רכב חילוץ"],
      status: "active",
    },
    {
      id: "2",
      name: "תחנת מודיעין (משנה)",
      type: "secondary",
      address: "שדרות בן גוריון 15, מודיעין",
      equipment: ["כבאית יער", "רכב כיבוי"],
      status: "active",
    },
    {
      id: "3",
      name: "תחנת שוהם (משנה)",
      type: "secondary",
      address: "רחוב הדקל 8, שוהם",
      equipment: ["כבאית שדה", "רכב חירום"],
      status: "active",
    },
    {
      id: "4",
      name: "תחנת באר יעקב (משנה)",
      type: "secondary",
      address: "רחוב הרצל 22, באר יעקב",
      equipment: ["כבאית עירונית", "רכב כיבוי"],
      status: "active",
    },
  ])

  const [showAddStation, setShowAddStation] = useState(false)
  const [editingStation, setEditingStation] = useState<Station | null>(null)
  const [newStation, setNewStation] = useState({
    name: "",
    type: "secondary" as "main" | "secondary",
    address: "",
    equipment: "",
    status: "active" as "active" | "maintenance" | "inactive",
  })

  const handleAddStation = () => {
    const station: Station = {
      id: Date.now().toString(),
      name: newStation.name,
      type: newStation.type,
      address: newStation.address,
      equipment: newStation.equipment
        .split(",")
        .map((e) => e.trim())
        .filter((e) => e),
      status: newStation.status,
    }
    setStations([...stations, station])
    setNewStation({
      name: "",
      type: "secondary",
      address: "",
      equipment: "",
      status: "active",
    })
    setShowAddStation(false)
  }

  const handleEditStation = (station: Station) => {
    setEditingStation(station)
    setNewStation({
      name: station.name,
      type: station.type,
      address: station.address,
      equipment: station.equipment.join(", "),
      status: station.status,
    })
  }

  const handleUpdateStation = () => {
    if (!editingStation) return

    const updatedStation: Station = {
      ...editingStation,
      name: newStation.name,
      type: newStation.type,
      address: newStation.address,
      equipment: newStation.equipment
        .split(",")
        .map((e) => e.trim())
        .filter((e) => e),
      status: newStation.status,
    }

    setStations(stations.map((s) => (s.id === editingStation.id ? updatedStation : s)))
    setEditingStation(null)
    setNewStation({
      name: "",
      type: "secondary",
      address: "",
      equipment: "",
      status: "active",
    })
  }

  const handleDeleteStation = (stationId: string) => {
    setStations(stations.filter((s) => s.id !== stationId))
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "active":
        return <Badge className="bg-green-100 text-green-800">פעילה</Badge>
      case "maintenance":
        return <Badge className="bg-yellow-100 text-yellow-800">תחזוקה</Badge>
      case "inactive":
        return <Badge className="bg-red-100 text-red-800">לא פעילה</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-right flex items-center justify-end">
            <MapPin className="h-5 w-5 ml-2" />
            ניהול תחנות כיבוי אש
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <Button onClick={() => setShowAddStation(true)} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 ml-2" />
              הוסף תחנה חדשה
            </Button>
            <div className="text-sm text-gray-600">סך הכל תחנות: {stations.length}</div>
          </div>

          {(showAddStation || editingStation) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-right">{editingStation ? "עריכת תחנה" : "הוספת תחנה חדשה"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="stationName" className="text-right block">
                      שם התחנה
                    </Label>
                    <Input
                      id="stationName"
                      value={newStation.name}
                      onChange={(e) => setNewStation({ ...newStation, name: e.target.value })}
                      placeholder="תחנת כיבוי..."
                      className="text-right"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="stationType" className="text-right block">
                      סוג תחנה
                    </Label>
                    <Select
                      value={newStation.type}
                      onValueChange={(value: "main" | "secondary") => setNewStation({ ...newStation, type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="main">תחנה ראשית</SelectItem>
                        <SelectItem value="secondary">תחנה משנה</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="stationAddress" className="text-right block">
                      כתובת
                    </Label>
                    <Input
                      id="stationAddress"
                      value={newStation.address}
                      onChange={(e) => setNewStation({ ...newStation, address: e.target.value })}
                      placeholder="כתובת מלאה..."
                      className="text-right"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="stationStatus" className="text-right block">
                      סטטוס
                    </Label>
                    <Select
                      value={newStation.status}
                      onValueChange={(value: "active" | "maintenance" | "inactive") =>
                        setNewStation({ ...newStation, status: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">פעילה</SelectItem>
                        <SelectItem value="maintenance">תחזוקה</SelectItem>
                        <SelectItem value="inactive">לא פעילה</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="stationEquipment" className="text-right block">
                    ציוד (מופרד בפסיקים)
                  </Label>
                  <Textarea
                    id="stationEquipment"
                    value={newStation.equipment}
                    onChange={(e) => setNewStation({ ...newStation, equipment: e.target.value })}
                    placeholder="כבאית עירונית, סולם נייד, רכב חילוץ..."
                    className="text-right"
                  />
                </div>
                <div className="flex gap-2 justify-end">
                  <Button
                    onClick={() => {
                      setShowAddStation(false)
                      setEditingStation(null)
                      setNewStation({
                        name: "",
                        type: "secondary",
                        address: "",
                        equipment: "",
                        status: "active",
                      })
                    }}
                    variant="outline"
                  >
                    ביטול
                  </Button>
                  <Button
                    onClick={editingStation ? handleUpdateStation : handleAddStation}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {editingStation ? "עדכן" : "הוסף"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stations.map((station) => (
              <Card key={station.id}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleEditStation(station)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDeleteStation(station.id)}
                        className="text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="text-right">
                      <CardTitle className="text-lg">{station.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        {getStatusBadge(station.status)}
                        <Badge variant={station.type === "main" ? "default" : "secondary"}>
                          {station.type === "main" ? "ראשית" : "משנה"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2 text-right text-sm">
                  <div>
                    <strong>כתובת:</strong> {station.address}
                  </div>
                  <div>
                    <strong>ציוד:</strong> {station.equipment.join(", ")}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
