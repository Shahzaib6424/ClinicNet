"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { usePatientStorage } from "@/hooks/use-patient-storage"
import { usePrescriptionStorage } from "@/hooks/use-prescription-storage"
import type { Patient } from "@/types/patient"
import type { Prescription } from "@/types/prescription"
import {
  ArrowLeft,
  Phone,
  MapPin,
  Calendar,
  AlertTriangle,
  Heart,
  User,
  FileEdit,
  FileText,
  Clock,
  Pill,
} from "lucide-react"

interface PatientRecordProps {
  patientId: string
  onBack: () => void
  onCreatePrescription?: () => void
}

export function PatientRecord({ patientId, onBack, onCreatePrescription }: PatientRecordProps) {
  const { getPatient } = usePatientStorage()
  const { prescriptions } = usePrescriptionStorage()
  const [patient, setPatient] = useState<Patient | null>(null)
  const [patientPrescriptions, setPatientPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPatient = async () => {
      try {
        const patientData = await getPatient(patientId)
        setPatient(patientData)
      } catch (error) {
        console.error("Error loading patient:", error)
      } finally {
        setLoading(false)
      }
    }

    loadPatient()
  }, [patientId, getPatient])

  useEffect(() => {
    if (patient && prescriptions.length > 0) {
      const filteredPrescriptions = prescriptions.filter((prescription) => prescription.patientId === patient.id)
      setPatientPrescriptions(filteredPrescriptions)
    }
  }, [patient, prescriptions])

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-slate-200 rounded w-1/3"></div>
            <div className="h-4 bg-slate-200 rounded w-1/2"></div>
            <div className="space-y-2">
              <div className="h-4 bg-slate-200 rounded"></div>
              <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!patient) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <h3 className="text-lg font-medium text-slate-900 mb-2">Patient not found</h3>
          <p className="text-slate-600 mb-4">The requested patient record could not be found</p>
          <Button onClick={onBack}>Go Back</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={onBack} className="flex items-center gap-2 bg-transparent">
          <ArrowLeft className="w-4 h-4" />
          Back to Patients
        </Button>
        {onCreatePrescription && (
          <Button onClick={onCreatePrescription} className="flex items-center gap-2">
            <FileEdit className="w-4 h-4" />
            Create Prescription
          </Button>
        )}
      </div>

      {/* Patient Info Card */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <User className="w-6 h-6" />
                {patient.name}
              </CardTitle>
              <p className="text-slate-600 mt-1">Patient ID: {patient.patientId}</p>
            </div>
            <Badge variant="outline" className="text-sm">
              {patient.gender}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-500" />
              <span className="text-sm">Age: {patient.age} years</span>
            </div>

            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-slate-500" />
              <span className="text-sm">{patient.phone}</span>
            </div>
          </div>

          {patient.address && (
            <div className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-slate-500 mt-0.5" />
              <span className="text-sm">{patient.address}</span>
            </div>
          )}

          {patient.emergencyContact && (
            <div className="flex items-start gap-2">
              <Phone className="w-4 h-4 text-red-500" />
              <span className="text-sm">Emergency: {patient.emergencyContact}</span>
            </div>
          )}

          <div className="text-xs text-slate-500">Registered: {new Date(patient.createdAt).toLocaleDateString()}</div>
        </CardContent>
      </Card>

      {/* Medical Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Medical History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Heart className="w-5 h-5" />
              Medical History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patient.medicalHistory ? (
              <p className="text-sm text-slate-700 leading-relaxed">{patient.medicalHistory}</p>
            ) : (
              <p className="text-sm text-slate-500 italic">No medical history recorded</p>
            )}
          </CardContent>
        </Card>

        {/* Allergies */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Allergies
            </CardTitle>
          </CardHeader>
          <CardContent>
            {patient.allergies ? (
              <p className="text-sm text-slate-700 leading-relaxed">{patient.allergies}</p>
            ) : (
              <p className="text-sm text-slate-500 italic">No known allergies</p>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Prescription History
            <Badge variant="secondary" className="ml-2">
              {patientPrescriptions.length}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {patientPrescriptions.length > 0 ? (
            <div className="space-y-4">
              {patientPrescriptions.map((prescription) => (
                <Card key={prescription.id} className="border-l-4 border-l-violet-500">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-slate-500" />
                        <span className="text-sm font-medium">
                          {new Date(prescription.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {prescription.medicines.length} medicine{prescription.medicines.length !== 1 ? "s" : ""}
                      </Badge>
                    </div>

                    {/* Chief Complaint */}
                    {prescription.chiefComplaint && (
                      <div className="mb-3">
                        <h4 className="text-sm font-medium text-slate-700 mb-1">Chief Complaint:</h4>
                        <p className="text-sm text-slate-600">{prescription.chiefComplaint}</p>
                      </div>
                    )}

                    {/* Vital Signs */}
                    {prescription.vitalSigns && (
                      <div className="mb-3">
                        <h4 className="text-sm font-medium text-slate-700 mb-2">Vital Signs:</h4>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
                          {prescription.vitalSigns.pulse && (
                            <div className="bg-slate-50 p-2 rounded">
                              <span className="text-slate-500">Pulse:</span>
                              <div className="font-medium">{prescription.vitalSigns.pulse} bpm</div>
                            </div>
                          )}
                          {prescription.vitalSigns.bloodPressure && (
                            <div className="bg-slate-50 p-2 rounded">
                              <span className="text-slate-500">BP:</span>
                              <div className="font-medium">{prescription.vitalSigns.bloodPressure} mmHg</div>
                            </div>
                          )}
                          {prescription.vitalSigns.temperature && (
                            <div className="bg-slate-50 p-2 rounded">
                              <span className="text-slate-500">Temp:</span>
                              <div className="font-medium">{prescription.vitalSigns.temperature}°F</div>
                            </div>
                          )}
                          {prescription.vitalSigns.weight && (
                            <div className="bg-slate-50 p-2 rounded">
                              <span className="text-slate-500">Weight:</span>
                              <div className="font-medium">{prescription.vitalSigns.weight} kg</div>
                            </div>
                          )}
                          {prescription.vitalSigns.bsr && (
                            <div className="bg-slate-50 p-2 rounded">
                              <span className="text-slate-500">BSR:</span>
                              <div className="font-medium">{prescription.vitalSigns.bsr} mg/dL</div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Medicines */}
                    <div>
                      <h4 className="text-sm font-medium text-slate-700 mb-2 flex items-center gap-1">
                        <Pill className="w-4 h-4" />
                        Prescribed Medicines:
                      </h4>
                      <div className="space-y-2">
                        {prescription.medicines.map((medicine, index) => (
                          <div key={index} className="bg-slate-50 p-3 rounded-lg">
                            <div className="font-medium text-sm text-slate-800 mb-1">
                              {medicine.isManual ? medicine.customName : medicine.medicineId}
                            </div>
                            <div className="text-xs text-slate-600 space-y-1">
                              <div>
                                {medicine.dosage} | {medicine.frequency} | {medicine.duration}
                              </div>
                              {medicine.instructions && (
                                <div className="text-slate-500 italic">{medicine.instructions}</div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-sm text-slate-500 italic">No prescriptions found for this patient</p>
              {onCreatePrescription && (
                <Button onClick={onCreatePrescription} className="mt-3" size="sm">
                  Create First Prescription
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
