"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MedicineForm } from "./medicine-form"
import { MedicineList } from "./medicine-list"
import { useMedicineStorage } from "@/hooks/use-medicine-storage"
import { Search, Plus, Pill } from "lucide-react"
import type { Medicine } from "@/types/medicine"

export function MedicineCatalog() {
  const [activeView, setActiveView] = useState<"list" | "add" | "edit">("list")
  const [searchQuery, setSearchQuery] = useState("")
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const { medicines, loading, deleteMedicine, updateMedicine, refreshMedicines } = useMedicineStorage()

  const filteredMedicines = medicines.filter(
    (medicine) =>
      medicine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      medicine.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      medicine.manufacturer.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  const handleEditMedicine = (medicine: Medicine) => {
    setEditingMedicine(medicine)
    setActiveView("edit")
  }

  const handleEditSuccess = () => {
    setEditingMedicine(null)
    setActiveView("list")
    setRefreshKey((prev) => prev + 1)
  }

  const handleAddSuccess = () => {
    setActiveView("list")
    setRefreshKey((prev) => prev + 1)
    setTimeout(() => refreshMedicines(), 100)
  }

  useEffect(() => {
    if (refreshKey > 0) {
      refreshMedicines()
    }
  }, [refreshKey, refreshMedicines])

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Pill className="w-6 h-6" />
            Medicine Catalog
          </h2>
          <p className="text-slate-600 mt-1">Manage your medicine inventory and pricing</p>
        </div>
        <Badge variant="outline" className="text-sm">
          {medicines.length} medicines
        </Badge>
      </div>

      {/* Navigation */}
      <div className="flex gap-4">
        <Button
          variant={activeView === "list" ? "default" : "outline"}
          onClick={() => setActiveView("list")}
          className="flex items-center gap-2"
        >
          <Pill className="w-4 h-4" />
          All Medicines
        </Button>
        <Button
          variant={activeView === "add" ? "default" : "outline"}
          onClick={() => setActiveView("add")}
          className="flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Medicine
        </Button>
      </div>

      {/* Search Bar - Only show on list view */}
      {activeView === "list" && (
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search medicines by name, category, or manufacturer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content */}
      {activeView === "list" && (
        <MedicineList
          key={refreshKey}
          medicines={filteredMedicines}
          loading={loading}
          onDelete={deleteMedicine}
          onEdit={handleEditMedicine}
        />
      )}

      {activeView === "add" && <MedicineForm onSuccess={handleAddSuccess} onCancel={() => setActiveView("list")} />}

      {activeView === "edit" && editingMedicine && (
        <MedicineForm medicine={editingMedicine} onSuccess={handleEditSuccess} onCancel={() => setActiveView("list")} />
      )}
    </div>
  )
}
