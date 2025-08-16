"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { usePrescriptionStorage } from "@/hooks/use-prescription-storage"
import { usePatientStorage } from "@/hooks/use-patient-storage"
import { useDoctorSettings } from "@/hooks/use-doctor-settings"
import { Clock, User, Calendar, Banknote, FileText, ArrowLeft } from "lucide-react"
import type { Prescription } from "@/types/prescription"
import type { Patient } from "@/types/patient"

interface TodaysVisitsProps {
  onBack: () => void
}

interface VisitRecord {
  prescription: Prescription
  patient: Patient | null
  fee: number
  isFree: boolean
}

export function TodaysVisits({ onBack }: TodaysVisitsProps) {
  const [visits, setVisits] = useState<VisitRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [totalRevenue, setTotalRevenue] = useState(0)
  const { prescriptions } = usePrescriptionStorage()
  const { patients } = usePatientStorage()
  const { doctorSettings } = useDoctorSettings()

  useEffect(() => {
    const loadTodaysVisits = () => {
      const today = new Date().toDateString()

      // Get prescriptions created today
      const todaysPrescriptions = prescriptions.filter((prescription) => {
        return new Date(prescription.createdAt).toDateString() === today
      })

      // Map prescriptions to visit records
      const visitRecords: VisitRecord[] = todaysPrescriptions.map((prescription) => {
        const patient = patients.find((p) => p.id === prescription.patientId)
        const fee = prescription.consultationFeeAmount || 0
        const isFree = prescription.isFreeConsultation || false

        return {
          prescription,
          patient: patient || null,
          fee,
          isFree,
        }
      })

      setVisits(visitRecords)

      // Calculate total revenue
      const revenue = visitRecords.reduce((total, visit) => {
        return total + (visit.isFree ? 0 : visit.fee)
      }, 0)
      setTotalRevenue(revenue)
      setLoading(false)
    }

    loadTodaysVisits()
  }, [prescriptions, patients, doctorSettings])

  const currency = doctorSettings?.currency || "PKR"

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack} className="stunning-nav-item bg-transparent">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <h2 className="text-2xl font-bold text-slate-900">Today's Visits</h2>
        </div>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading today's visits...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={onBack} className="stunning-nav-item bg-transparent">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div>
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-6 h-6" />
              Today's Visits
            </h2>
            <p className="text-slate-600 mt-1">
              {new Date().toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <Badge variant="outline" className="text-sm px-3 py-2">
            {visits.length} visits today
          </Badge>
          <Badge className="stunning-badge text-sm px-3 py-2">
            {currency} {totalRevenue.toLocaleString()} revenue
          </Badge>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="stunning-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Visits</p>
                <p className="text-3xl font-bold text-violet-600">{visits.length}</p>
              </div>
              <div className="p-3 bg-violet-100 rounded-full">
                <User className="w-6 h-6 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stunning-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-3xl font-bold text-green-600">
                  {currency} {totalRevenue.toLocaleString()}
                </p>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <Banknote className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="stunning-card">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg. Fee</p>
                <p className="text-3xl font-bold text-blue-600">
                  {currency} {visits.length > 0 ? Math.round(totalRevenue / visits.length).toLocaleString() : 0}
                </p>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Visits List */}
      <Card className="stunning-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Visit Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          {visits.length === 0 ? (
            <div className="text-center py-12">
              <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">No visits today</h3>
              <p className="text-gray-500">No patients have visited today yet.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {visits.map((visit, index) => (
                <div
                  key={visit.prescription.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-violet-100 rounded-full flex items-center justify-center">
                      <span className="text-violet-600 font-semibold">{index + 1}</span>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{visit.patient?.name || "Unknown Patient"}</h4>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <span>{visit.patient?.gender || "N/A"}</span>
                        <span>{visit.patient?.age ? `${visit.patient.age} years` : "Age N/A"}</span>
                        <span>
                          {new Date(visit.prescription.createdAt).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-semibold text-gray-900">
                        {visit.isFree ? "FREE" : `${currency} ${visit.fee.toLocaleString()}`}
                      </span>
                      {visit.isFree && (
                        <Badge variant="secondary" className="text-xs">
                          Free
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">Consultation Fee</p>
                  </div>
                </div>
              ))}

              {/* Total Summary */}
              <div className="border-t pt-4 mt-6">
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-violet-50 to-purple-50 rounded-lg">
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">Total Amount</h4>
                    <p className="text-sm text-gray-600">{visits.length} consultations today</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-violet-600">
                      {currency} {totalRevenue.toLocaleString()}
                    </div>
                    {doctorSettings?.allowFreeConsultation && (
                      <p className="text-sm text-gray-500">Option available for free consultations</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
