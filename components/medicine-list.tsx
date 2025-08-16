"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Medicine } from "@/types/medicine"
import { Pill, AlertTriangle, Package, Banknote, Trash2, Edit } from "lucide-react"
import { useState } from "react"

interface MedicineListProps {
  medicines: Medicine[]
  loading: boolean
  onDelete?: (id: string) => Promise<void> // Added delete callback
  onEdit?: (medicine: Medicine) => void // Added edit callback prop
}

export function MedicineList({ medicines, loading, onDelete, onEdit }: MedicineListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null) // Added delete state

  const handleDelete = async (id: string, name: string) => {
    if (!onDelete) return

    if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      try {
        setDeletingId(id)
        await onDelete(id)
      } catch (error) {
        console.error("Error deleting medicine:", error)
        alert("Failed to delete medicine. Please try again.")
      } finally {
        setDeletingId(null)
      }
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-slate-200 rounded mb-2"></div>
              <div className="h-3 bg-slate-200 rounded mb-4 w-2/3"></div>
              <div className="space-y-2">
                <div className="h-3 bg-slate-200 rounded w-1/2"></div>
                <div className="h-3 bg-slate-200 rounded w-3/4"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (medicines.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <div className="text-slate-400 mb-4">
            <Pill className="w-12 h-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-2">No medicines found</h3>
          <p className="text-slate-600">Add your first medicine to get started</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {medicines.map((medicine) => (
        <Card key={medicine.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg leading-tight">{medicine.name}</CardTitle>
                {medicine.genericName && <p className="text-sm text-slate-600 mt-1">({medicine.genericName})</p>}
              </div>
              <div className="flex items-center gap-2 ml-2">
                <Badge variant="outline" className="flex-shrink-0">
                  {medicine.form}
                </Badge>
                {onEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(medicine)}
                    className="h-8 w-8 p-0 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                )}
                {onDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(medicine.id, medicine.name)}
                    disabled={deletingId === medicine.id}
                    className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Strength:</span>
              <span className="font-medium">{medicine.strength}</span>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Category:</span>
              <Badge variant="secondary" className="text-xs">
                {medicine.category}
              </Badge>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600">Manufacturer:</span>
              <span className="font-medium text-xs">{medicine.manufacturer}</span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <Banknote className="w-4 h-4 text-green-600" />
              <span className="font-semibold text-green-700">PKR {medicine.price.toFixed(2)}</span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm">
                <Package className="w-4 h-4 text-blue-600" />
                <span>Stock: {medicine.stock}</span>
              </div>
              {medicine.minStock && medicine.stock <= medicine.minStock && (
                <div className="flex items-center gap-1 text-amber-600">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-xs font-medium">Low Stock</span>
                </div>
              )}
            </div>

            {medicine.dosage && (
              <div className="text-xs text-slate-600 bg-slate-50 p-2 rounded">
                <strong>Dosage:</strong> {medicine.dosage}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
