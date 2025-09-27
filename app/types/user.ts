export interface User {
  id: string
  name: string
  badge: string
  rank: string
  role: "admin" | "normal"
  email?: string
  phone?: string
}

export interface Shift {
  id: string
  date: string
  startTime: string
  endTime: string
  station: string
  assignedOfficer?: string
  status: "available" | "requested" | "assigned" | "completed"
  requestedBy?: string
}

export interface ShiftRequest {
  name: string
  station: string
  date: string
  startTime: string
  endTime: string
}

export interface PostShiftReport {
  shiftId: string
  watchCommander: string
  teamCommand: string
  callouts: number
  additionalNotes?: string
  reportDate: Date
  reportedBy: string
  incidents: string[]
  equipmentUsed: string[]
  weatherConditions?: string
  specialObservations?: string
}

export interface Notification {
  id: string
  title: string
  message: string
  type: "info" | "success" | "warning" | "error"
  timestamp: Date
  read: boolean
}

export interface EquipmentRequest {
  id: string
  requestedBy: string
  requestedById: string
  equipmentType: string
  quantity: number
  urgency: "low" | "medium" | "high"
  description: string
  status: "pending" | "approved" | "rejected" | "fulfilled"
  requestDate: Date
  approvedBy?: string
  approvedDate?: Date
  notes?: string
}

export const PREDEFINED_ACCOUNTS = [
  {
    badge: "MatZhir214",
    password: "525fire",
    user: {
      id: "admin1",
      name: "מפקד צופי אש מתן צבי הירש",
      badge: "MatZhir214",
      rank: "מפקד צופי אש",
      role: "admin" as const,
      email: "admin@firewatch.gov.il",
      phone: "050-1234567",
    },
  },
  {
    badge: "OshAdgo225",
    password: "5521fire",
    user: {
      id: "user1",
      name: "סגן מפקד צופי אש אושרי",
      badge: "OshAdgo225",
      rank: "סגן מפקד צופי אש",
      role: "admin" as const,
      email: "oshadgo@firewatch.gov.il",
      phone: "052-9876543",
    },
  },
]

export const FIRE_STATIONS = [
  { id: "lod", name: "תחנת לוד (ראשית)", type: "main" },
  { id: "modiin", name: "תחנת מודיעין (משנה)", type: "secondary" },
  { id: "shoham", name: "תחנת שוהם (משנה)", type: "secondary" },
  { id: "beer_yaakov", name: "תחנת באר יעקב (משנה)", type: "secondary" },
]
