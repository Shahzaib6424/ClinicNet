"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Patient } from "@/types/patient"
import { Phone, MapPin, Calendar, FileText, FileEdit, Trash2, Edit } from "lucide-react"
import { useState } from "react"

interface PatientListProps {
  patients: Patient[]
  loading: boolean
  onPatientSelect: (patientId: string) => void
  onCreatePrescription?: (patientId: string) => void
  onDelete?: (id: string) => Promise<void>
  onEdit?: (patient: Patient) => void
}

export function PatientList({
  patients,
  loading,
  onPatientSelect,
  onCreatePrescription,
  onDelete,
  onEdit,
}: PatientListProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (id: string, name: string, patientId: string) => {
    if (!onDelete) return

    if (
      confirm(
        `Are you sure you want to delete patient "${name}" (${patientId})? This will also delete all their prescriptions. This action cannot be undone.`,
      )
    ) {
      try {
        setDeletingId(id)
        await onDelete(id)
        alert(`Patient "${name}" has been successfully deleted.`)
      } catch (error) {
        console.error("Error deleting patient:", error)
        alert("Failed to delete patient. Please try again.")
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

  if (patients.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <div className="text-slate-400 mb-4">
            <FileText className="w-12 h-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-2">No patients found</h3>
          <p className="text-slate-600">Add your first patient to get started</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {patients.map((patient) => (
        <Card key={patient.id} className="hover:shadow-md transition-shadow cursor-pointer">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-lg">{patient.name}</CardTitle>
                <p className="text-sm text-slate-600">ID: {patient.patientId}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="outline">{patient.gender}</Badge>
                {onEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(patient)}
                    className="h-8 w-8 p-0 text-blue-500 hover:text-blue-700 hover:bg-blue-50"
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                )}
                {onDelete && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(patient.id, patient.name, patient.patientId)}
                    disabled={deletingId === patient.id}
                    className="h-8 w-8 p-0 text-red-500 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Calendar className="w-4 h-4" />
              Age: {patient.age}
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Phone className="w-4 h-4" />
              {patient.phone}
            </div>

            {patient.address && (
              <div className="flex items-start gap-2 text-sm text-slate-600">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span className="line-clamp-2">{patient.address}</span>
              </div>
            )}

            <div className="pt-2 space-y-2">
              <Button onClick={() => onPatientSelect(patient.id)} className="w-full" size="sm">
                <FileText className="w-4 h-4 mr-2" />
                View Record
              </Button>
              {onEdit && (
                <Button onClick={() => onEdit(patient)} variant="outline" className="w-full" size="sm">
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Patient
                </Button>
              )}
              {onCreatePrescription && (
                <Button onClick={() => onCreatePrescription(patient.id)} variant="outline" className="w-full" size="sm">
                  <FileEdit className="w-4 h-4 mr-2" />
                  Create Prescription
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
