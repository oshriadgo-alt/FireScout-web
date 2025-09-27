"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Users, Plus, Edit, Trash2, Shield, UserCheck } from "lucide-react"
import type { User } from "../types/user"
import { PREDEFINED_ACCOUNTS } from "../types/user"

interface UserManagementModalProps {
  isOpen: boolean
  onClose: () => void
  currentUser: User
}

export default function UserManagementModal({ isOpen, onClose, currentUser }: UserManagementModalProps) {
  const [users, setUsers] = useState<Array<{ badge: string; password: string; user: User }>>(PREDEFINED_ACCOUNTS)
  const [selectedTab, setSelectedTab] = useState("list")
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newUser, setNewUser] = useState({
    name: "",
    badge: "",
    password: "",
    rank: "",
    role: "normal" as "admin" | "normal",
    email: "",
    phone: "",
  })

  const handleAddUser = () => {
    if (!newUser.name || !newUser.badge || !newUser.password || !newUser.rank) {
      alert("יש למלא את כל השדות הנדרשים")
      return
    }

    const userAccount = {
      badge: newUser.badge,
      password: newUser.password,
      user: {
        id: Date.now().toString(),
        name: newUser.name,
        badge: newUser.badge,
        rank: newUser.rank,
        role: newUser.role,
        email: newUser.email || undefined,
        phone: newUser.phone || undefined,
      },
    }

    setUsers([...users, userAccount])
    setNewUser({
      name: "",
      badge: "",
      password: "",
      rank: "",
      role: "normal",
      email: "",
      phone: "",
    })
    setShowAddForm(false)
  }

  const handleEditUser = (user: User) => {
    setEditingUser(user)
  }

  const handleUpdateUser = () => {
    if (!editingUser) return

    setUsers(
      users.map((userAccount) =>
        userAccount.user.id === editingUser.id ? { ...userAccount, user: editingUser } : userAccount,
      ),
    )
    setEditingUser(null)
  }

  const handleDeleteUser = (userId: string) => {
    if (userId === currentUser.id) {
      alert("לא ניתן למחוק את המשתמש הנוכחי")
      return
    }
    setUsers(users.filter((userAccount) => userAccount.user.id !== userId))
  }

  const handleRoleChange = (userId: string, newRole: "admin" | "normal") => {
    setUsers(
      users.map((userAccount) =>
        userAccount.user.id === userId ? { ...userAccount, user: { ...userAccount.user, role: newRole } } : userAccount,
      ),
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            ניהול משתמשים
          </DialogTitle>
          <DialogDescription>ניהול חשבונות משתמשים, הרשאות ופרטי גישה למערכת</DialogDescription>
        </DialogHeader>

        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="list">רשימת משתמשים</TabsTrigger>
            <TabsTrigger value="add">הוסף משתמש</TabsTrigger>
            <TabsTrigger value="permissions">הרשאות</TabsTrigger>
          </TabsList>

          <TabsContent value="list" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">משתמשים רשומים ({users.length})</h3>
              <Button onClick={() => setShowAddForm(true)} size="sm">
                <Plus className="h-4 w-4 ml-2" />
                הוסף משתמש
              </Button>
            </div>

            <div className="space-y-3">
              {users.map((userAccount) => (
                <Card key={userAccount.user.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div>
                          <div className="font-medium">{userAccount.user.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {userAccount.user.badge} • {userAccount.user.rank}
                          </div>
                          {userAccount.user.email && (
                            <div className="text-sm text-muted-foreground">{userAccount.user.email}</div>
                          )}
                          {userAccount.user.phone && (
                            <div className="text-sm text-muted-foreground">טלפון: {userAccount.user.phone}</div>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <Badge variant={userAccount.user.role === "admin" ? "destructive" : "secondary"}>
                            {userAccount.user.role === "admin" ? "מנהל" : "משתמש רגיל"}
                          </Badge>
                          {userAccount.user.id === currentUser.id && <Badge variant="outline">משתמש נוכחי</Badge>}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEditUser(userAccount.user)}>
                          <Edit className="h-4 w-4" />
                        </Button>

                        <Select
                          value={userAccount.user.role}
                          onValueChange={(value: "admin" | "normal") => handleRoleChange(userAccount.user.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="normal">משתמש רגיל</SelectItem>
                            <SelectItem value="admin">מנהל</SelectItem>
                          </SelectContent>
                        </Select>

                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={userAccount.user.id === currentUser.id}
                              className="text-red-600 hover:text-red-700 bg-transparent"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>מחיקת משתמש</AlertDialogTitle>
                              <AlertDialogDescription>
                                האם אתה בטוח שברצונך למחוק את המשתמש {userAccount.user.name}? פעולה זו לא ניתנת לביטול.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>ביטול</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDeleteUser(userAccount.user.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                מחק
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="add" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>הוספת משתמש חדש</CardTitle>
                <DialogDescription>מלא את הפרטים להוספת משתמש חדש למערכת</DialogDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">שם מלא *</Label>
                    <Input
                      id="name"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      placeholder="הזן שם מלא"
                      className="text-right"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="badge">מספר תג *</Label>
                    <Input
                      id="badge"
                      value={newUser.badge}
                      onChange={(e) => setNewUser({ ...newUser, badge: e.target.value })}
                      placeholder="הזן מספר תג"
                      className="text-right"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="password">סיסמה *</Label>
                    <Input
                      id="password"
                      type="password"
                      value={newUser.password}
                      onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                      placeholder="הזן סיסמה"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="rank">דרגה *</Label>
                    <Input
                      id="rank"
                      value={newUser.rank}
                      onChange={(e) => setNewUser({ ...newUser, rank: e.target.value })}
                      placeholder="הזן דרגה"
                      className="text-right"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">אימייל (אופציונלי)</Label>
                    <Input
                      id="email"
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="הזן כתובת אימייל"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">טלפון (אופציונלי)</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={newUser.phone}
                      onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })}
                      placeholder="הזן מספר טלפון"
                      className="text-right"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="role">תפקיד</Label>
                    <Select
                      value={newUser.role}
                      onValueChange={(value: "admin" | "normal") => setNewUser({ ...newUser, role: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="normal">משתמש רגיל</SelectItem>
                        <SelectItem value="admin">מנהל</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() =>
                      setNewUser({
                        name: "",
                        badge: "",
                        password: "",
                        rank: "",
                        role: "normal",
                        email: "",
                        phone: "",
                      })
                    }
                  >
                    נקה טופס
                  </Button>
                  <Button onClick={handleAddUser}>
                    <Plus className="h-4 w-4 ml-2" />
                    הוסף משתמש
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="permissions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  הרשאות מערכת
                </CardTitle>
                <DialogDescription>הגדרת הרשאות וגישות למשתמשים במערכת</DialogDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <UserCheck className="h-4 w-4" />
                      הרשאות משתמש רגיל
                    </h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        צפייה במשמרות זמינות
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        בקשת משמרות חדשות
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        השלמת דוחות משמרת
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        בקשת ציוד ולוגיסטיקה
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        קבלת התראות והודעות
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      הרשאות מנהל
                    </h4>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        כל הרשאות המשתמש הרגיל
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        אישור ודחיית בקשות משמרת
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        ניהול בקשות ציוד
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        יצירת הודעות קופצות
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        צפייה בדוחות מפורטים
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        ניהול משתמשים והרשאות
                      </li>
                      <li className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        הגדרות מערכת
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h4 className="font-medium mb-2">סטטיסטיקות הרשאות</h4>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold text-red-600">
                        {users.filter((u) => u.user.role === "admin").length}
                      </div>
                      <div className="text-sm text-muted-foreground">מנהלים</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-600">
                        {users.filter((u) => u.user.role === "normal").length}
                      </div>
                      <div className="text-sm text-muted-foreground">משתמשים רגילים</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">{users.length}</div>
                      <div className="text-sm text-muted-foreground">סך הכל</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {editingUser && (
          <Dialog open={!!editingUser} onOpenChange={() => setEditingUser(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>עריכת משתמש</DialogTitle>
                <DialogDescription>עדכן את פרטי המשתמש {editingUser.name}</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>שם מלא</Label>
                  <Input
                    value={editingUser.name}
                    onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })}
                    className="text-right"
                  />
                </div>
                <div className="space-y-2">
                  <Label>דרגה</Label>
                  <Input
                    value={editingUser.rank}
                    onChange={(e) => setEditingUser({ ...editingUser, rank: e.target.value })}
                    className="text-right"
                  />
                </div>
                <div className="space-y-2">
                  <Label>אימייל</Label>
                  <Input
                    value={editingUser.email || ""}
                    onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>טלפון</Label>
                  <Input
                    value={editingUser.phone || ""}
                    onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                    className="text-right"
                    placeholder="הזן מספר טלפון"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setEditingUser(null)}>
                    ביטול
                  </Button>
                  <Button onClick={handleUpdateUser}>שמור שינויים</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}

        <div className="flex justify-end pt-4">
          <Button variant="outline" onClick={onClose}>
            סגור
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
