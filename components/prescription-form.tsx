"use client"

import React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { TranslationHelper } from "./translation-helper"
import { usePatientStorage } from "@/hooks/use-patient-storage"
import { useMedicineStorage } from "@/hooks/use-medicine-storage"
import { usePrescriptionStorage } from "@/hooks/use-prescription-storage"
import { useTranslation } from "@/hooks/use-translation"
import { useDoctorSettings } from "@/hooks/use-doctor-settings"
import type { Patient } from "@/types/patient"
import type { PrescriptionMedicine } from "@/types/prescription"
import { Save, X, Plus, Trash2, User, Pill, Activity, FileText, TestTube, Syringe } from "lucide-react"

interface PrescriptionFormProps {
  selectedPatientId?: string | null
  onPatientSelect: (patientId: string | null) => void
  onSuccess: (prescriptionId: string) => void
  onCancel: () => void
}

interface LabTest {
  id: string
  testName: string
  instructions: string
}

interface InstantTreatment {
  id: string
  treatmentName: string
  dosage: string
  instructions: string
  route?: string
}

export function PrescriptionForm({ selectedPatientId, onPatientSelect, onSuccess, onCancel }: PrescriptionFormProps) {
  const { patients } = usePatientStorage()
  const { medicines, addMedicine } = useMedicineStorage()
  const { addPrescription } = usePrescriptionStorage()
  const { translateToUrdu } = useTranslation()
  const { settings } = useDoctorSettings()

  const [loading, setLoading] = useState(false)
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [prescriptionMedicines, setPrescriptionMedicines] = useState<PrescriptionMedicine[]>([])
  const [labTests, setLabTests] = useState<LabTest[]>([])
  const [instantTreatments, setInstantTreatments] = useState<InstantTreatment[]>([])
  const [patientSearch, setPatientSearch] = useState("")
  const [showAllPatients, setShowAllPatients] = useState(false)
  const [medicineSearches, setMedicineSearches] = useState<string[]>([])
  const [activeTranslationField, setActiveTranslationField] = useState<{
    medicineIndex: number
    field: keyof PrescriptionMedicine
  } | null>(null)
  const [formData, setFormData] = useState({
    chiefComplaint: "",
    diagnosis: "",
    symptoms: "",
    notes: "",
    followUpDate: "",
    pulse: "",
    bloodPressure: "",
    temperature: "",
    weight: "",
    bsr: "",
    consultationFeeType: "",
    consultationFeeAmount: 0,
    isFreeConsultation: false,
  })

  const filteredPatients = React.useMemo(() => {
    let filtered = patients

    // Filter by search term
    if (patientSearch) {
      filtered = filtered.filter(
        (patient) =>
          patient.name.toLowerCase().includes(patientSearch.toLowerCase()) ||
          patient.patientId.toLowerCase().includes(patientSearch.toLowerCase()) ||
          patient.phone.includes(patientSearch),
      )
    }

    // Show recent patients first (last 7 days) unless showing all
    if (!showAllPatients && !patientSearch) {
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)

      filtered = filtered.filter((patient) => new Date(patient.lastVisit || patient.createdAt) >= sevenDaysAgo)
    }

    // Sort by most recent activity
    return filtered.sort((a, b) => {
      const aDate = new Date(a.lastVisit || a.createdAt)
      const bDate = new Date(b.lastVisit || b.createdAt)
      return bDate.getTime() - aDate.getTime()
    })
  }, [patients, patientSearch, showAllPatients])

  // Load selected patient
  useEffect(() => {
    if (selectedPatientId) {
      const patient = patients.find((p) => p.id === selectedPatientId)
      setSelectedPatient(patient || null)
    }
  }, [selectedPatientId, patients])

  const handlePatientChange = (patientId: string) => {
    const patient = patients.find((p) => p.id === patientId)
    setSelectedPatient(patient || null)
    onPatientSelect(patientId)
  }

  const addMedicineToPrescription = () => {
    setPrescriptionMedicines((prev) => [
      ...prev,
      {
        medicineId: "",
        medicineName: "",
        dosage: "",
        frequency: "",
        duration: "",
        instructions: "",
        quantity: 1,
        isManual: false,
      },
    ])
    setMedicineSearches((prev) => [...prev, ""])
  }

  const removeMedicine = (index: number) => {
    setPrescriptionMedicines((prev) => prev.filter((_, i) => i !== index))
    setMedicineSearches((prev) => prev.filter((_, i) => i !== index))
  }

  const updateMedicine = (index: number, field: keyof PrescriptionMedicine, value: string | number) => {
    setPrescriptionMedicines((prev) =>
      prev.map((med, i) => {
        if (i === index) {
          if (field === "medicineId") {
            const medicine = medicines.find((m) => m.id === value)
            return {
              ...med,
              medicineId: value as string,
              medicineName: medicine?.name || "",
              dosage: medicine?.dosage || med.dosage,
            }
          }
          return { ...med, [field]: value }
        }
        return med
      }),
    )
  }

  const saveManualMedicineTocatalog = async (medicineName: string, dosage: string) => {
    if (!medicineName.trim()) return

    // Check if medicine already exists in catalog
    const existingMedicine = medicines.find((m) => m.name.toLowerCase() === medicineName.toLowerCase())

    if (existingMedicine) {
      console.log("[v0] Medicine already exists in catalog:", medicineName)
      return existingMedicine.id
    }

    try {
      console.log("[v0] Auto-saving manual medicine to catalog:", medicineName)
      const newMedicine = await addMedicine({
        name: medicineName,
        genericName: "",
        strength: "",
        form: "tablet",
        category: "General",
        manufacturer: "",
        price: 0,
        stock: 0,
        minStock: 0,
        description: "Auto-added from prescription",
        sideEffects: "",
        dosage: dosage || "",
      })
      console.log("[v0] Medicine saved to catalog successfully:", newMedicine.id)
      return newMedicine.id
    } catch (error) {
      console.error("[v0] Error saving medicine to catalog:", error)
      return null
    }
  }

  const toggleMedicineMode = (index: number) => {
    setPrescriptionMedicines((prev) =>
      prev.map((med, i) => {
        if (i === index) {
          return {
            ...med,
            isManual: !med.isManual,
            medicineId: "",
            medicineName: "",
            dosage: "",
          }
        }
        return med
      }),
    )
    setMedicineSearches((prev) => prev.map((search, i) => (i === index ? "" : search)))
  }

  const handleTranslationSelect = (translation: string) => {
    if (activeTranslationField) {
      updateMedicine(activeTranslationField.medicineIndex, activeTranslationField.field, translation)
      setActiveTranslationField(null)
    }
  }

  const openTranslationHelper = (medicineIndex: number, field: keyof PrescriptionMedicine) => {
    setActiveTranslationField({ medicineIndex, field })
  }

  const addLabTest = () => {
    setLabTests((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        testName: "",
        instructions: "",
      },
    ])
  }

  const removeLabTest = (id: string) => {
    setLabTests((prev) => prev.filter((test) => test.id !== id))
  }

  const updateLabTest = (id: string, field: keyof LabTest, value: string) => {
    setLabTests((prev) => prev.map((test) => (test.id === id ? { ...test, [field]: value } : test)))
  }

  const addInstantTreatment = () => {
    setInstantTreatments((prev) => [
      ...prev,
      {
        id: Date.now().toString(),
        treatmentName: "",
        dosage: "",
        instructions: "",
      },
    ])
  }

  const removeInstantTreatment = (id: string) => {
    setInstantTreatments((prev) => prev.filter((treatment) => treatment.id !== id))
  }

  const updateInstantTreatment = (id: string, field: keyof InstantTreatment, value: string) => {
    setInstantTreatments((prev) =>
      prev.map((treatment) => (treatment.id === id ? { ...treatment, [field]: value } : treatment)),
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPatient) return

    setLoading(true)

    try {
      console.log("[v0] Processing prescription medicines before submission...")

      const processedMedicines = await Promise.all(
        prescriptionMedicines.map(async (med) => {
          if (med.isManual && med.medicineName && !med.medicineId) {
            console.log("[v0] Processing manual medicine:", med.medicineName)
            const savedMedicineId = await saveManualMedicineTocatalog(med.medicineName, med.dosage)
            return {
              ...med,
              medicineId: savedMedicineId || med.medicineId,
            }
          }
          return med
        }),
      )

      console.log("[v0] Creating prescription with consultation fee data:", {
        patientId: selectedPatient.id,
        consultationFeeType: formData.consultationFeeType,
        consultationFeeAmount: formData.consultationFeeAmount,
        isFreeConsultation: formData.isFreeConsultation,
        processedMedicines: processedMedicines.length,
      })

      const prescription = await addPrescription({
        patientId: selectedPatient.id,
        medicines: processedMedicines, // Use processed medicines with saved IDs
        labTests,
        instantTreatments,
        chiefComplaint: formData.chiefComplaint,
        diagnosis: formData.diagnosis,
        symptoms: formData.symptoms,
        notes: formData.notes,
        followUpDate: formData.followUpDate || undefined,
        vitalSigns: {
          pulse: formData.pulse,
          bloodPressure: formData.bloodPressure,
          temperature: formData.temperature,
          weight: formData.weight,
          bsr: formData.bsr,
        },
        consultationFeeType: formData.consultationFeeType || undefined,
        consultationFeeAmount: formData.consultationFeeAmount || 0,
        isFreeConsultation: formData.isFreeConsultation,
      })

      console.log("[v0] Prescription created successfully with consultation fee:", {
        prescriptionId: prescription.id,
        consultationFeeAmount: prescription.consultationFeeAmount,
        isFreeConsultation: prescription.isFreeConsultation,
        medicinesCount: processedMedicines.length,
      })
      onSuccess(prescription.id)
    } catch (error) {
      console.error("[v0] Error creating prescription:", error)
    } finally {
      setLoading(false)
    }
  }

  const updateMedicineSearch = (index: number, search: string) => {
    setMedicineSearches((prev) => prev.map((s, i) => (i === index ? search : s)))
  }

  const getFilteredMedicines = (index: number) => {
    const search = medicineSearches[index] || ""
    if (!search) return medicines

    return medicines.filter(
      (medicine) =>
        medicine.name.toLowerCase().includes(search.toLowerCase()) ||
        medicine.strength.toLowerCase().includes(search.toLowerCase()) ||
        medicine.category.toLowerCase().includes(search.toLowerCase()),
    )
  }

  return (
    <div className="max-w-5xl mx-auto space-y-8 p-6">
      {/* Patient Selection */}
      <Card className="premium-card hover-lift animate-fade-in">
        <CardHeader className="bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-t-lg">
          <CardTitle className="flex items-center gap-3 font-heading text-emerald-800">
            <User className="w-6 h-6" />
            Select Patient
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="space-y-3">
              <Label className="text-sm font-medium text-slate-700">Search Patients</Label>
              <Input
                placeholder="Search by name, ID, or phone..."
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                className="w-full border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500"
              />
            </div>

            <div className="flex items-center gap-4 text-sm">
              <Button
                type="button"
                variant={!showAllPatients ? "default" : "outline"}
                size="sm"
                onClick={() => setShowAllPatients(false)}
                className="premium-gradient hover:shadow-lg transition-all duration-300"
              >
                Recent Patients (
                {
                  patients.filter((p) => {
                    const sevenDaysAgo = new Date()
                    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
                    return new Date(p.lastVisit || p.createdAt) >= sevenDaysAgo
                  }).length
                }
                )
              </Button>
              <Button
                type="button"
                variant={showAllPatients ? "default" : "outline"}
                size="sm"
                onClick={() => setShowAllPatients(true)}
                className={showAllPatients ? "premium-gradient hover:shadow-lg transition-all duration-300" : ""}
              >
                All Patients ({patients.length})
              </Button>
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-medium text-slate-700">Patient</Label>
              <Select value={selectedPatient?.id || ""} onValueChange={handlePatientChange}>
                <SelectTrigger className="border-emerald-200 focus:border-emerald-500 focus:ring-emerald-500">
                  <SelectValue placeholder="Select a patient" />
                </SelectTrigger>
                <SelectContent>
                  {filteredPatients.length === 0 ? (
                    <div className="px-3 py-2 text-sm text-slate-500">
                      {patientSearch ? "No patients found" : "No recent patients"}
                    </div>
                  ) : (
                    filteredPatients.map((patient) => (
                      <SelectItem key={patient.id} value={patient.id}>
                        <div className="flex items-center justify-between w-full">
                          <span className="font-medium">
                            {patient.name} - {patient.patientId}
                          </span>
                          <span className="text-xs text-slate-500 ml-2">
                            {new Date(patient.lastVisit || patient.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            {selectedPatient && (
              <div className="p-5 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-lg border border-emerald-200 animate-slide-up">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-heading text-lg text-emerald-800">{selectedPatient.name}</h4>
                  <Badge variant="outline" className="border-emerald-300 text-emerald-700">
                    {selectedPatient.gender}
                  </Badge>
                </div>
                <div className="text-sm text-slate-600 space-y-2">
                  <p className="font-medium">
                    Age: {selectedPatient.age} | Phone: {selectedPatient.phone}
                  </p>
                  {selectedPatient.allergies && (
                    <p className="text-amber-600 font-medium">⚠️ Allergies: {selectedPatient.allergies}</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {selectedPatient && (
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Chief Complaint */}
          <Card className="premium-card hover-lift animate-fade-in">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-100 rounded-t-lg">
              <CardTitle className="flex items-center gap-3 font-heading text-blue-800">
                <FileText className="w-6 h-6" />
                C/O (Chief Complaint)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-3">
                <Label htmlFor="chiefComplaint" className="text-sm font-medium text-slate-700">
                  Chief Complaint *
                </Label>
                <Textarea
                  id="chiefComplaint"
                  value={formData.chiefComplaint}
                  onChange={(e) => setFormData((prev) => ({ ...prev, chiefComplaint: e.target.value }))}
                  required
                  placeholder="Patient's main complaint or reason for visit"
                  rows={3}
                  className="border-blue-200 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </CardContent>
          </Card>

          {/* Diagnosis & Symptoms */}
          <Card className="premium-card hover-lift animate-fade-in">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-violet-100 rounded-t-lg">
              <CardTitle className="flex items-center gap-3 font-heading text-purple-800">
                <FileText className="w-6 h-6" />
                Diagnosis & Symptoms
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <Label htmlFor="diagnosis" className="text-sm font-medium text-slate-700">
                  Diagnosis *
                </Label>
                <Input
                  id="diagnosis"
                  value={formData.diagnosis}
                  onChange={(e) => setFormData((prev) => ({ ...prev, diagnosis: e.target.value }))}
                  required
                  placeholder="Primary diagnosis"
                  className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="symptoms" className="text-sm font-medium text-slate-700">
                  Symptoms
                </Label>
                <Textarea
                  id="symptoms"
                  value={formData.symptoms}
                  onChange={(e) => setFormData((prev) => ({ ...prev, symptoms: e.target.value }))}
                  placeholder="Patient's symptoms and complaints"
                  rows={3}
                  className="border-purple-200 focus:border-purple-500 focus:ring-purple-500"
                />
              </div>
            </CardContent>
          </Card>

          {/* Vital Signs */}
          <Card className="premium-card hover-lift animate-fade-in">
            <CardHeader className="bg-gradient-to-r from-red-50 to-pink-100 rounded-t-lg">
              <CardTitle className="flex items-center gap-3 font-heading text-red-800">
                <Activity className="w-6 h-6" />
                Vital Signs
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="pulse" className="text-sm font-medium text-slate-700">
                    Pulse
                  </Label>
                  <div className="relative">
                    <Input
                      id="pulse"
                      value={formData.pulse}
                      onChange={(e) => setFormData((prev) => ({ ...prev, pulse: e.target.value }))}
                      placeholder="72"
                      className="border-red-200 focus:border-red-500 focus:ring-red-500 pr-12"
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-slate-500">
                      bpm
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="bloodPressure" className="text-sm font-medium text-slate-700">
                    Blood Pressure
                  </Label>
                  <div className="relative">
                    <Input
                      id="bloodPressure"
                      value={formData.bloodPressure}
                      onChange={(e) => setFormData((prev) => ({ ...prev, bloodPressure: e.target.value }))}
                      placeholder="120/80"
                      className="border-red-200 focus:border-red-500 focus:ring-red-500 pr-16"
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-slate-500">
                      mmHg
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="temperature" className="text-sm font-medium text-slate-700">
                    Temperature
                  </Label>
                  <div className="relative">
                    <Input
                      id="temperature"
                      value={formData.temperature}
                      onChange={(e) => setFormData((prev) => ({ ...prev, temperature: e.target.value }))}
                      placeholder="98.6"
                      className="border-red-200 focus:border-red-500 focus:ring-red-500 pr-8"
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-slate-500">
                      °F
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="weight" className="text-sm font-medium text-slate-700">
                    Weight
                  </Label>
                  <div className="relative">
                    <Input
                      id="weight"
                      value={formData.weight}
                      onChange={(e) => setFormData((prev) => ({ ...prev, weight: e.target.value }))}
                      placeholder="70"
                      className="border-red-200 focus:border-red-500 focus:ring-red-500 pr-8"
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-slate-500">
                      kg
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="bsr" className="text-sm font-medium text-slate-700">
                    BSR
                  </Label>
                  <div className="relative">
                    <Input
                      id="bsr"
                      value={formData.bsr}
                      onChange={(e) => setFormData((prev) => ({ ...prev, bsr: e.target.value }))}
                      placeholder="110"
                      className="border-red-200 focus:border-red-500 focus:ring-red-500 pr-16"
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs text-slate-500">
                      mg/dL
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Medicines */}
          <Card className="premium-card hover-lift animate-fade-in">
            <CardHeader className="bg-gradient-to-r from-emerald-50 to-teal-100 rounded-t-lg">
              <CardTitle className="flex items-center gap-3 font-heading text-emerald-800">
                <Pill className="w-6 h-6" />
                Rx - Prescribed Medicines
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {prescriptionMedicines.length === 0 ? (
                <p className="text-slate-500 text-center py-12 font-medium">No medicines added yet</p>
              ) : (
                <div className="space-y-4">
                  {prescriptionMedicines.map((medicine, index) => (
                    <div
                      key={index}
                      className="p-4 border-2 border-emerald-100 rounded-xl space-y-4 bg-gradient-to-r from-emerald-50/50 to-teal-50/50 hover:shadow-md transition-all duration-300"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-emerald-800 text-lg">
                          {medicine.medicineName || "Select Medicine"}
                        </h4>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            onClick={() => toggleMedicineMode(index)}
                            variant="outline"
                            size="sm"
                            className="text-xs"
                          >
                            {medicine.isManual ? "Select from List" : "Manual Entry"}
                          </Button>
                          <Button
                            type="button"
                            onClick={() => removeMedicine(index)}
                            variant="ghost"
                            size="sm"
                            className="text-red-500 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>

                      <div className="space-y-4">
                        {medicine.isManual ? (
                          <div>
                            <Label htmlFor={`medicine-${index}-name`} className="text-sm font-medium text-slate-700">
                              Medicine Name
                            </Label>
                            <div className="flex gap-2 mt-1">
                              <Input
                                id={`medicine-${index}-name`}
                                value={medicine.medicineName}
                                onChange={(e) => updateMedicine(index, "medicineName", e.target.value)}
                                placeholder="Enter medicine name"
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                onClick={() => openTranslationHelper(index, "medicineName")}
                                variant="outline"
                                size="sm"
                                className="px-3"
                                title="Translation Helper"
                              >
                                🌐
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <Label className="text-sm font-medium text-slate-700">Select Medicine</Label>
                            <div className="relative mt-1">
                              <div className="space-y-2">
                                <Input
                                  value={medicineSearches[index] || ""}
                                  onChange={(e) => updateMedicineSearch(index, e.target.value)}
                                  placeholder="Search medicines by name, category, or manufacturer..."
                                  className="w-full"
                                />

                                {/* Medicine dropdown - always visible when not selected */}
                                {!medicine.medicineId && (
                                  <div className="border border-slate-200 rounded-md shadow-sm bg-white max-h-64 overflow-y-auto">
                                    <div className="p-2 bg-slate-50 border-b border-slate-200">
                                      <p className="text-xs text-slate-600 font-medium">
                                        {getFilteredMedicines(index).length} medicines available
                                      </p>
                                    </div>

                                    {getFilteredMedicines(index).length > 0 ? (
                                      <div className="max-h-48 overflow-y-auto">
                                        {getFilteredMedicines(index).map((med) => (
                                          <button
                                            key={med.id}
                                            type="button"
                                            onClick={() => {
                                              updateMedicine(index, "medicineId", med.id)
                                              updateMedicineSearch(index, "")
                                            }}
                                            className="w-full px-3 py-3 text-left hover:bg-blue-50 border-b border-slate-100 last:border-b-0 transition-colors"
                                          >
                                            <div className="flex items-start justify-between">
                                              <div className="flex-1">
                                                <div className="font-medium text-slate-900">{med.name}</div>
                                                <div className="text-sm text-slate-600 mt-1">
                                                  <span className="inline-block bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs mr-2">
                                                    {med.category}
                                                  </span>
                                                  {med.strength} • {med.form}
                                                </div>
                                                {med.manufacturer && (
                                                  <div className="text-xs text-slate-500 mt-1">
                                                    by {med.manufacturer}
                                                  </div>
                                                )}
                                              </div>
                                              {med.price && (
                                                <div className="text-sm font-medium text-green-600 ml-2">
                                                  ${med.price}
                                                </div>
                                              )}
                                            </div>
                                          </button>
                                        ))}
                                      </div>
                                    ) : (
                                      <div className="px-3 py-8 text-center">
                                        <div className="text-slate-400 mb-2">
                                          <Pill className="w-8 h-8 mx-auto" />
                                        </div>
                                        <p className="text-slate-500 text-sm">No medicines found</p>
                                        <p className="text-slate-400 text-xs mt-1">
                                          Try adjusting your search or use manual entry
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Selected medicine display */}
                                {medicine.medicineId && (
                                  <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                                    <div className="flex items-center justify-between">
                                      <div>
                                        <div className="font-medium text-green-800">{medicine.medicineName}</div>
                                        <div className="text-sm text-green-600">Selected from catalog</div>
                                      </div>
                                      <Button
                                        type="button"
                                        onClick={() => {
                                          updateMedicine(index, "medicineId", "")
                                          updateMedicine(index, "medicineName", "")
                                        }}
                                        variant="ghost"
                                        size="sm"
                                        className="text-green-600 hover:text-green-800 hover:bg-green-100"
                                      >
                                        Change
                                      </Button>
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor={`medicine-${index}-dosage`} className="text-sm font-medium text-slate-700">
                              Dosage
                            </Label>
                            <div className="flex gap-2 mt-1">
                              <Input
                                id={`medicine-${index}-dosage`}
                                value={medicine.dosage}
                                onChange={(e) => updateMedicine(index, "dosage", e.target.value)}
                                placeholder="e.g., 1 tablet twice daily"
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                onClick={() => openTranslationHelper(index, "dosage")}
                                variant="outline"
                                size="sm"
                                className="px-3"
                                title="Translation Helper"
                              >
                                🌐
                              </Button>
                            </div>
                          </div>

                          <div>
                            <Label
                              htmlFor={`medicine-${index}-duration`}
                              className="text-sm font-medium text-slate-700"
                            >
                              Duration
                            </Label>
                            <div className="flex gap-2 mt-1">
                              <Input
                                id={`medicine-${index}-duration`}
                                value={medicine.duration}
                                onChange={(e) => updateMedicine(index, "duration", e.target.value)}
                                placeholder="e.g., 7 days"
                                className="flex-1"
                              />
                              <Button
                                type="button"
                                onClick={() => openTranslationHelper(index, "duration")}
                                variant="outline"
                                size="sm"
                                className="px-3"
                                title="Translation Helper"
                              >
                                🌐
                              </Button>
                            </div>
                          </div>
                        </div>

                        <div>
                          <Label
                            htmlFor={`medicine-${index}-instructions`}
                            className="text-sm font-medium text-slate-700"
                          >
                            Instructions
                          </Label>
                          <div className="flex gap-2 mt-1">
                            <Textarea
                              id={`medicine-${index}-instructions`}
                              value={medicine.instructions}
                              onChange={(e) => updateMedicine(index, "instructions", e.target.value)}
                              placeholder="e.g., Take after meals"
                              className="flex-1"
                              rows={2}
                            />
                            <Button
                              type="button"
                              onClick={() => openTranslationHelper(index, "instructions")}
                              variant="outline"
                              size="sm"
                              className="px-3 self-start"
                              title="Translation Helper"
                            >
                              🌐
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex justify-center">
                <Button
                  type="button"
                  onClick={addMedicineToPrescription}
                  size="sm"
                  className="premium-gradient hover:shadow-lg transition-all duration-300 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Medicine
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Lab Tests */}
          <Card className="premium-card hover-lift animate-fade-in">
            <CardHeader className="bg-gradient-to-r from-cyan-50 to-blue-100 rounded-t-lg">
              <CardTitle className="flex items-center gap-3 font-heading text-cyan-800">
                <TestTube className="w-6 h-6" />
                Lab Tests & Investigations
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {labTests.length === 0 ? (
                <p className="text-slate-500 text-center py-12 font-medium">No lab tests added yet</p>
              ) : (
                <div className="space-y-4">
                  {labTests.map((test) => (
                    <div
                      key={test.id}
                      className="p-4 border-2 border-cyan-100 rounded-xl space-y-4 bg-gradient-to-r from-cyan-50/50 to-blue-50/50 hover:shadow-md transition-all duration-300"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-cyan-800 text-lg">{test.testName}</h4>
                        <Button
                          type="button"
                          onClick={() => removeLabTest(test.id)}
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div>
                        <Label htmlFor={`test-${test.id}-instructions`} className="text-sm font-medium text-slate-700">
                          Instructions
                        </Label>
                        <Textarea
                          id={`test-${test.id}-instructions`}
                          value={test.instructions}
                          onChange={(e) => updateLabTest(test.id, "instructions", e.target.value)}
                          placeholder="e.g., Fasting required, collect sample in the morning"
                          className="mt-1"
                          rows={2}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex justify-center">
                <Button
                  type="button"
                  onClick={addLabTest}
                  size="sm"
                  className="premium-gradient hover:shadow-lg transition-all duration-300 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Lab Test
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Instant Treatments */}
          <Card className="premium-card hover-lift animate-fade-in">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-red-100 rounded-t-lg">
              <CardTitle className="flex items-center gap-3 font-heading text-orange-800">
                <Syringe className="w-6 h-6" />
                Instant Treatments
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {instantTreatments.length === 0 ? (
                <p className="text-slate-500 text-center py-12 font-medium">No instant treatments added yet</p>
              ) : (
                <div className="space-y-4">
                  {instantTreatments.map((treatment) => (
                    <div
                      key={treatment.id}
                      className="p-4 border-2 border-orange-100 rounded-xl space-y-4 bg-gradient-to-r from-orange-50/50 to-red-50/50 hover:shadow-md transition-all duration-300"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-orange-800 text-lg">{treatment.treatmentName}</h4>
                        <Button
                          type="button"
                          onClick={() => removeInstantTreatment(treatment.id)}
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label
                            htmlFor={`treatment-${treatment.id}-dosage`}
                            className="text-sm font-medium text-slate-700"
                          >
                            Dosage/Amount
                          </Label>
                          <Input
                            id={`treatment-${treatment.id}-dosage`}
                            value={treatment.dosage}
                            onChange={(e) => updateInstantTreatment(treatment.id, "dosage", e.target.value)}
                            placeholder="e.g., 500ml, 2 ampules"
                            className="mt-1"
                          />
                        </div>

                        <div>
                          <Label
                            htmlFor={`treatment-${treatment.id}-route`}
                            className="text-sm font-medium text-slate-700"
                          >
                            Route of Administration
                          </Label>
                          <Input
                            id={`treatment-${treatment.id}-route`}
                            value={treatment.route}
                            onChange={(e) => updateInstantTreatment(treatment.id, "route", e.target.value)}
                            placeholder="e.g., IV, IM, SC"
                            className="mt-1"
                          />
                        </div>
                      </div>

                      <div>
                        <Label
                          htmlFor={`treatment-${treatment.id}-instructions`}
                          className="text-sm font-medium text-slate-700"
                        >
                          Instructions
                        </Label>
                        <Textarea
                          id={`treatment-${treatment.id}-instructions`}
                          value={treatment.instructions}
                          onChange={(e) => updateInstantTreatment(treatment.id, "instructions", e.target.value)}
                          placeholder="e.g., Administer slowly over 30 minutes"
                          className="mt-1"
                          rows={2}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="mt-6 flex justify-center">
                <Button
                  type="button"
                  onClick={addInstantTreatment}
                  size="sm"
                  className="premium-gradient hover:shadow-lg transition-all duration-300 flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Treatment
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Additional Notes */}
          <Card className="premium-card hover-lift animate-fade-in">
            <CardHeader className="bg-gradient-to-r from-slate-50 to-gray-100 rounded-t-lg">
              <CardTitle className="flex items-center gap-3 font-heading text-slate-800">
                <FileText className="w-6 h-6" />
                Additional Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* Consultation Fee */}
              <div className="space-y-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                <h4 className="font-heading text-lg text-green-800 mb-3">Consultation Fee</h4>

                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="freeConsultation"
                      checked={formData.isFreeConsultation}
                      onChange={(e) => {
                        setFormData((prev) => ({
                          ...prev,
                          isFreeConsultation: e.target.checked,
                          consultationFeeType: e.target.checked ? "" : prev.consultationFeeType,
                          consultationFeeAmount: e.target.checked ? 0 : prev.consultationFeeAmount,
                        }))
                      }}
                      className="w-4 h-4 text-green-600 border-green-300 rounded focus:ring-green-500"
                    />
                    <Label htmlFor="freeConsultation" className="text-sm font-medium text-green-700">
                      Free Consultation
                    </Label>
                  </div>
                </div>

                {!formData.isFreeConsultation && (
                  <div className="space-y-3">
                    <Label className="text-sm font-medium text-slate-700">Select Consultation Type</Label>
                    <Select
                      value={formData.consultationFeeType}
                      onValueChange={(value) => {
                        if (value === "manual") {
                          setFormData((prev) => ({
                            ...prev,
                            consultationFeeType: value,
                            consultationFeeAmount: 0,
                          }))
                        } else {
                          const selectedFee = settings?.consultationFees?.find((fee) => fee.name === value)
                          setFormData((prev) => ({
                            ...prev,
                            consultationFeeType: value,
                            consultationFeeAmount: selectedFee?.price || 0,
                          }))
                        }
                      }}
                    >
                      <SelectTrigger className="border-green-200 focus:border-green-500 focus:ring-green-500">
                        <SelectValue placeholder="Select consultation type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="manual">
                          <div className="flex items-center justify-between w-full">
                            <span className="font-medium text-blue-600">Type Manual Fee</span>
                          </div>
                        </SelectItem>
                        {settings?.consultationFees && settings.consultationFees.length > 0 ? (
                          settings.consultationFees.map((fee) => (
                            <SelectItem key={fee.name} value={fee.name}>
                              <div className="flex items-center justify-between w-full">
                                <span>{fee.name}</span>
                                <span className="text-green-600 font-medium ml-4">
                                  {settings?.currency || "PKR"} {fee.price}
                                </span>
                              </div>
                            </SelectItem>
                          ))
                        ) : (
                          <div className="px-3 py-2 text-sm text-slate-500">
                            No consultation fees configured. Please set up fees in Doctor Settings.
                          </div>
                        )}
                      </SelectContent>
                    </Select>

                    {formData.consultationFeeType === "manual" && (
                      <div className="space-y-3">
                        <Label className="text-sm font-medium text-slate-700">Enter Custom Fee Amount</Label>
                        <div className="relative">
                          <Input
                            type="number"
                            min="0"
                            step="0.01"
                            value={formData.consultationFeeAmount}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                consultationFeeAmount: Number.parseFloat(e.target.value) || 0,
                              }))
                            }
                            placeholder="Enter amount"
                            className="border-blue-200 focus:border-blue-500 focus:ring-blue-500 pl-12"
                          />
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-sm text-slate-500">
                            {settings?.currency || "PKR"}
                          </span>
                        </div>
                      </div>
                    )}

                    {formData.consultationFeeType && formData.consultationFeeType !== "manual" && (
                      <div className="p-3 bg-white rounded border border-green-200">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-700">Selected Fee:</span>
                          <span className="text-lg font-semibold text-green-600">
                            {settings?.currency || "PKR"} {formData.consultationFeeAmount}
                          </span>
                        </div>
                      </div>
                    )}

                    {formData.consultationFeeType === "manual" && formData.consultationFeeAmount > 0 && (
                      <div className="p-3 bg-blue-50 rounded border border-blue-200">
                        <div className="flex items-center justify-between">
                          <span className="font-medium text-slate-700">Custom Fee:</span>
                          <span className="text-lg font-semibold text-blue-600">
                            {settings?.currency || "PKR"} {formData.consultationFeeAmount}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <Label htmlFor="notes" className="text-sm font-medium text-slate-700">
                  Notes
                </Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional notes or recommendations"
                  rows={3}
                  className="border-slate-200 focus:border-slate-500 focus:ring-slate-500"
                />
              </div>

              <div className="space-y-3">
                <Label htmlFor="followUpDate" className="text-sm font-medium text-slate-700">
                  Follow-up Date
                </Label>
                <Input
                  id="followUpDate"
                  type="date"
                  value={formData.followUpDate}
                  onChange={(e) => setFormData((prev) => ({ ...prev, followUpDate: e.target.value }))}
                  className="border-slate-200 focus:border-slate-500 focus:ring-slate-500"
                />
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex gap-6 justify-center">
            <Button
              type="submit"
              disabled={
                loading ||
                !selectedPatient ||
                prescriptionMedicines.length === 0 ||
                !prescriptionMedicines.some((med) => med.medicineId || med.medicineName)
              }
              className="premium-gradient hover:shadow-xl transition-all duration-300 flex items-center gap-3 px-8 py-3 text-lg font-medium"
            >
              <Save className="w-5 h-5" />
              {loading ? "Creating..." : "Create Prescription"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="flex items-center gap-3 px-8 py-3 text-lg font-medium border-2 hover:shadow-lg transition-all duration-300 bg-transparent"
            >
              <X className="w-5 h-5" />
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* Translation Helper Dialog */}
      <Dialog open={!!activeTranslationField} onOpenChange={() => setActiveTranslationField(null)}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-heading text-xl">Medical Translation Helper</DialogTitle>
          </DialogHeader>
          <TranslationHelper onTranslationSelect={handleTranslationSelect} />
        </DialogContent>
      </Dialog>
    </div>
  )
}
