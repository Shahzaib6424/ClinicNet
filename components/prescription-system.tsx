"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { PrescriptionForm } from "./prescription-form"
import { PrescriptionList } from "./prescription-list"
import { PrescriptionPreview } from "./prescription-preview"
import { usePrescriptionStorage } from "@/hooks/use-prescription-storage"
import { FileEdit, List, Eye } from "lucide-react"

interface PrescriptionSystemProps {
  selectedPatientId?: string | null
  onPatientSelect: (patientId: string | null) => void
}

export function PrescriptionSystem({ selectedPatientId, onPatientSelect }: PrescriptionSystemProps) {
  const [activeView, setActiveView] = useState<"list" | "create" | "preview">("list")
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState<string | null>(null)
  const { prescriptions, loading } = usePrescriptionStorage()

  const handlePrescriptionCreated = (prescriptionId: string) => {
    setSelectedPrescriptionId(prescriptionId)
    setActiveView("preview")
  }

  const handlePreviewPrescription = (prescriptionId: string) => {
    setSelectedPrescriptionId(prescriptionId)
    setActiveView("preview")
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileEdit className="w-6 h-6" />
            Prescription System
          </h2>
          <p className="text-slate-600 mt-1">Create and manage patient prescriptions</p>
        </div>
        <Badge variant="outline" className="text-sm">
          {prescriptions.length} prescriptions
        </Badge>
      </div>

      {/* Navigation */}
      <div className="flex gap-4">
        <Button
          variant={activeView === "list" ? "default" : "outline"}
          onClick={() => setActiveView("list")}
          className="flex items-center gap-2"
        >
          <List className="w-4 h-4" />
          All Prescriptions
        </Button>
        <Button
          variant={activeView === "create" ? "default" : "outline"}
          onClick={() => setActiveView("create")}
          className="flex items-center gap-2"
        >
          <FileEdit className="w-4 h-4" />
          Create Prescription
        </Button>
        {selectedPrescriptionId && (
          <Button
            variant={activeView === "preview" ? "default" : "outline"}
            onClick={() => setActiveView("preview")}
            className="flex items-center gap-2"
          >
            <Eye className="w-4 h-4" />
            Preview
          </Button>
        )}
      </div>

      {/* Main Content */}
      {activeView === "list" && (
        <PrescriptionList prescriptions={prescriptions} loading={loading} onPreview={handlePreviewPrescription} />
      )}

      {activeView === "create" && (
        <PrescriptionForm
          selectedPatientId={selectedPatientId}
          onPatientSelect={onPatientSelect}
          onSuccess={handlePrescriptionCreated}
          onCancel={() => setActiveView("list")}
        />
      )}

      {activeView === "preview" && selectedPrescriptionId && (
        <PrescriptionPreview prescriptionId={selectedPrescriptionId} onBack={() => setActiveView("list")} />
      )}
    </div>
  )
}
