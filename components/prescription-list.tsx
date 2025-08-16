"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { Prescription } from "@/types/prescription"
import { FileText, Eye, Calendar, User, Pill } from "lucide-react"

interface PrescriptionListProps {
  prescriptions: Prescription[]
  loading: boolean
  onPreview: (prescriptionId: string) => void
}

export function PrescriptionList({ prescriptions, loading, onPreview }: PrescriptionListProps) {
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

  if (prescriptions.length === 0) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <div className="text-slate-400 mb-4">
            <FileText className="w-12 h-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-slate-900 mb-2">No prescriptions found</h3>
          <p className="text-slate-600">Create your first prescription to get started</p>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {prescriptions.map((prescription) => (
        <Card key={prescription.id} className="hover:shadow-md transition-shadow">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="w-4 h-4" />
                  {prescription.patientName}
                </CardTitle>
                <p className="text-sm text-slate-600 mt-1">{prescription.diagnosis}</p>
              </div>
              <Badge variant="outline" className="ml-2 flex-shrink-0">
                {prescription.medicines.length} meds
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Calendar className="w-4 h-4" />
              {new Date(prescription.createdAt).toLocaleDateString()}
            </div>

            {prescription.symptoms && (
              <div className="text-sm text-slate-600">
                <strong>Symptoms:</strong> {prescription.symptoms.substring(0, 60)}
                {prescription.symptoms.length > 60 && "..."}
              </div>
            )}

            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Pill className="w-4 h-4" />
                Medicines:
              </div>
              <div className="space-y-1">
                {prescription.medicines.slice(0, 2).map((med, index) => (
                  <div key={index} className="text-xs text-slate-600 bg-slate-50 p-2 rounded">
                    {med.medicineName} - {med.dosage} {med.frequency}
                  </div>
                ))}
                {prescription.medicines.length > 2 && (
                  <div className="text-xs text-slate-500">+{prescription.medicines.length - 2} more medicines</div>
                )}
              </div>
            </div>

            {prescription.followUpDate && (
              <div className="text-sm text-blue-600">
                <strong>Follow-up:</strong> {new Date(prescription.followUpDate).toLocaleDateString()}
              </div>
            )}

            <div className="pt-2">
              <Button onClick={() => onPreview(prescription.id)} className="w-full" size="sm">
                <Eye className="w-4 h-4 mr-2" />
                View Prescription
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
