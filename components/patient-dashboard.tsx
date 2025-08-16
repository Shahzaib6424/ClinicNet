"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { PatientForm } from "./patient-form"
import { PatientList } from "./patient-list"
import { PatientRecord } from "./patient-record"
import { MedicineCatalog } from "./medicine-catalog"
import { PrescriptionSystem } from "./prescription-system"
import { ExportSettings } from "./export-settings"
import { DoctorSettings } from "./doctor-settings"
import { NavigationMenu } from "./navigation-menu"
import { DoctorProfileCard } from "./doctor-profile-card"
import { TodaysVisits } from "./todays-visits"
import { PatientQueue } from "./patient-queue"
import { Search, Users, FileText, Stethoscope, Clock } from "lucide-react"
import { usePatientStorage } from "@/hooks/use-patient-storage"
import { useDoctorSettings } from "@/hooks/use-doctor-settings"
import { usePrescriptionStorage } from "@/hooks/use-prescription-storage"
import type { Patient } from "@/types/patient"

export function PatientDashboard() {
  const [activeView, setActiveView] = useState<
    | "patient-options"
    | "list"
    | "add"
    | "record"
    | "medicines"
    | "prescriptions"
    | "export-settings"
    | "doctor-settings"
    | "todays-visits"
    | "patient-queue"
    | "edit"
  >("patient-options")
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null)
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [genderFilter, setGenderFilter] = useState<"all" | "male" | "female">("all")
  const [todayPatients, setTodayPatients] = useState(0)
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const { patients, loading, deletePatient, refreshPatients } = usePatientStorage()
  const { doctorSettings } = useDoctorSettings()
  const { prescriptions } = usePrescriptionStorage()

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden) {
        refreshPatients()
        setRefreshTrigger((prev) => prev + 1)
      }
    }

    document.addEventListener("visibilitychange", handleVisibilityChange)
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange)
  }, [refreshPatients])

  useEffect(() => {
    const today = new Date().toDateString()
    const todayVisits = prescriptions.filter((prescription) => {
      return new Date(prescription.createdAt).toDateString() === today
    }).length

    setTodayPatients(todayVisits)
  }, [prescriptions, refreshTrigger])

  const totalPatients = patients.length

  const filteredPatients = patients.filter((patient) => {
    const matchesSearch =
      patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      patient.phone.includes(searchQuery) ||
      patient.patientId.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesGender = genderFilter === "all" || patient.gender.toLowerCase() === genderFilter

    return matchesSearch && matchesGender
  })

  const handlePatientSelect = (patientId: string) => {
    setSelectedPatientId(patientId)
    setActiveView("record")
  }

  const handleCreatePrescription = (patientId?: string) => {
    if (patientId) {
      setSelectedPatientId(patientId)
    }
    setActiveView("prescriptions")
  }

  const handleDeletePatient = async (patientId: string) => {
    try {
      await deletePatient(patientId)
      await refreshPatients()
      setRefreshTrigger((prev) => prev + 1)
      if (selectedPatientId === patientId) {
        setSelectedPatientId(null)
        setActiveView("list")
      }
    } catch (error) {
      console.error("Error deleting patient:", error)
      throw error
    }
  }

  const handleEditPatient = (patient: Patient) => {
    setEditingPatient(patient)
    setActiveView("edit")
  }

  const handlePatientFormSuccess = async () => {
    await refreshPatients()
    setRefreshTrigger((prev) => prev + 1)
    setEditingPatient(null)
    setActiveView("list")
  }

  const handleMedicineSuccess = () => {
    setRefreshTrigger((prev) => prev + 1)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-purple-50">
      <NavigationMenu
        onNavigate={(view, subView) => {
          if (view === "patient") {
            setActiveView("patient-options")
          } else if (view === "medicine") {
            setActiveView("medicines")
          } else if (view === "export-settings") {
            setActiveView("export-settings")
          } else if (view === "doctor-settings") {
            setActiveView("doctor-settings")
          } else if (view === "todays-visits") {
            setActiveView("todays-visits")
          }
        }}
      />

      <div className="stunning-gradient text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-violet-600/20 via-transparent to-purple-600/20"></div>
        <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl float-animation"></div>
        <div
          className="absolute bottom-10 right-10 w-24 h-24 bg-white/10 rounded-full blur-xl float-animation"
          style={{ animationDelay: "2s" }}
        ></div>

        <div className="container mx-auto px-8 py-20 max-w-7xl relative">
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 lg:gap-8 mb-8 sm:mb-12 slide-in-up">
            <div
              className="p-4 sm:p-5 lg:p-6 stunning-glass pulse-glow flex items-center justify-center flex-shrink-0"
              style={{
                width: `${Math.max((doctorSettings?.logoSize || 48) + 24, 60)}px`,
                height: `${Math.max((doctorSettings?.logoSize || 48) + 24, 60)}px`,
              }}
            >
              {doctorSettings?.clinicLogo ? (
                <img
                  src={doctorSettings.clinicLogo || "/placeholder.svg"}
                  alt="Clinic Logo"
                  className="object-contain rounded-lg"
                  style={{
                    width: `${Math.max(doctorSettings.logoSize || 48, 36)}px`,
                    height: `${Math.max(doctorSettings.logoSize || 48, 36)}px`,
                  }}
                />
              ) : (
                <Stethoscope className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12" />
              )}
            </div>
            <div className="text-center sm:text-left">
              <h1
                className={`font-heading tracking-tight text-2xl sm:text-3xl lg:text-4xl ${doctorSettings?.clinicNameBold !== false ? "font-bold" : "font-normal"} ${doctorSettings?.clinicNameItalic ? "italic" : ""}`}
                style={{
                  fontSize: `${Math.max(doctorSettings?.clinicNameSize || 24, 20)}px`,
                  marginBottom: `${doctorSettings?.headerSpacing || 16}px`,
                }}
              >
                {doctorSettings?.clinicName || "MedScript Pro"}
              </h1>
              <p
                className={`text-violet-100 ${doctorSettings?.subtitleBold !== false ? "font-semibold" : "font-normal"} ${doctorSettings?.subtitleItalic ? "italic" : ""}`}
                style={{
                  fontSize: `${Math.max(doctorSettings?.subtitleSize || 20, 16)}px`,
                  marginBottom: `${doctorSettings?.subtitleSpacing || 8}px`,
                }}
              >
                {doctorSettings?.headerSubtitle || "Welcome to Your Prescription Hub"}
              </p>
              <p
                className={`text-violet-200 ${doctorSettings?.descriptionBold ? "font-semibold" : "font-normal"} ${doctorSettings?.descriptionItalic ? "italic" : ""}`}
                style={{ fontSize: `${Math.max(doctorSettings?.descriptionSize || 16, 14)}px` }}
              >
                {doctorSettings?.headerDescription || "Stay on track with your medications effortlessly"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
            {doctorSettings?.showProfile && doctorSettings?.doctorCardPosition === "above" && (
              <div className="sm:col-span-2">
                <DoctorProfileCard doctorSettings={doctorSettings} />
              </div>
            )}

            <div className="stunning-glass text-white slide-in-up shimmer">
              <div className="p-6 sm:p-8 lg:p-10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-violet-100 text-xs sm:text-sm font-bold uppercase tracking-wider">
                      Total Patients
                    </p>
                    <p className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold mt-2 sm:mt-3 stunning-gradient-text text-white">
                      {totalPatients}
                    </p>
                    <p className="text-violet-200 text-xs sm:text-sm mt-1 sm:mt-2">Registered in system</p>
                  </div>
                  <div className="p-3 sm:p-4 lg:p-5 bg-gradient-to-br from-white/30 to-white/10 rounded-2xl sm:rounded-3xl backdrop-blur-sm pulse-glow">
                    <Users className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10" />
                  </div>
                </div>
              </div>
            </div>

            <div
              onClick={() => setActiveView("todays-visits")}
              className="stunning-glass text-white slide-in-up shimmer cursor-pointer hover:scale-105 transition-all duration-300"
            >
              <div className="p-6 sm:p-8 lg:p-10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-violet-100 text-xs sm:text-sm font-bold uppercase tracking-wider">
                      Today's Visits
                    </p>
                    <p className="text-3xl sm:text-4xl lg:text-5xl font-heading font-bold mt-2 sm:mt-3 stunning-gradient-text text-white">
                      {todayPatients}
                    </p>
                    <p className="text-violet-200 text-xs sm:text-sm mt-1 sm:mt-2">New registrations</p>
                  </div>
                  <div className="p-3 sm:p-4 lg:p-5 bg-gradient-to-br from-white/30 to-white/10 rounded-2xl sm:rounded-3xl backdrop-blur-sm pulse-glow">
                    <FileText className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10" />
                  </div>
                </div>
              </div>
            </div>

            {doctorSettings?.showProfile && doctorSettings?.doctorCardPosition === "below" && (
              <div className="sm:col-span-2">
                <DoctorProfileCard doctorSettings={doctorSettings} />
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto p-8 max-w-7xl">
        {activeView === "patient-options" && (
          <div className="space-y-8">
            <div className="text-center mb-12">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-heading font-bold text-gray-800 mb-4">
                Patient Management
              </h2>
              <p className="text-base sm:text-lg text-gray-600">Choose an option to manage your patients</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
              <div
                onClick={() => setActiveView("list")}
                className="stunning-card cursor-pointer hover:scale-105 transition-all duration-300 group"
              >
                <div className="p-6 sm:p-8 lg:p-12 text-center">
                  <div className="p-4 sm:p-5 lg:p-6 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl sm:rounded-3xl w-fit mx-auto mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Users className="w-8 h-8 sm:w-10 lg:w-12 sm:h-10 lg:h-12 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">All Patients</h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                    View and manage all registered patients
                  </p>
                  <Badge className="stunning-badge text-sm px-3 py-1.5">{patients.length} Patients</Badge>
                </div>
              </div>

              <div
                onClick={() => setActiveView("add")}
                className="stunning-card cursor-pointer hover:scale-105 transition-all duration-300 group"
              >
                <div className="p-6 sm:p-8 lg:p-12 text-center">
                  <div className="p-4 sm:p-5 lg:p-6 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl sm:rounded-3xl w-fit mx-auto mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Users className="w-8 h-8 sm:w-10 lg:w-12 sm:h-10 lg:h-12 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Add Patient</h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                    Register a new patient in the system
                  </p>
                  <Badge className="bg-emerald-100 text-emerald-800 text-sm px-3 py-1.5">New Registration</Badge>
                </div>
              </div>

              <div
                onClick={() => setActiveView("prescriptions")}
                className="stunning-card cursor-pointer hover:scale-105 transition-all duration-300 group"
              >
                <div className="p-6 sm:p-8 lg:p-12 text-center">
                  <div className="p-4 sm:p-5 lg:p-6 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl sm:rounded-3xl w-fit mx-auto mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                    <FileText className="w-8 h-8 sm:w-10 lg:w-12 sm:h-10 lg:h-12 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Prescription Records</h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                    Create and manage patient prescriptions
                  </p>
                  <Badge className="bg-blue-100 text-blue-800 text-sm px-3 py-1.5">Prescriptions</Badge>
                </div>
              </div>

              <div
                onClick={() => setActiveView("patient-queue")}
                className="stunning-card cursor-pointer hover:scale-105 transition-all duration-300 group"
              >
                <div className="p-6 sm:p-8 lg:p-12 text-center">
                  <div className="p-4 sm:p-5 lg:p-6 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl sm:rounded-3xl w-fit mx-auto mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                    <Clock className="w-8 h-8 sm:w-10 lg:w-12 sm:h-10 lg:h-12 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Patient Queue</h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                    Manage waiting list and patient order
                  </p>
                  <Badge className="bg-orange-100 text-orange-800 text-sm px-3 py-1.5">Waiting List</Badge>
                </div>
              </div>

              <div
                onClick={() => setActiveView("todays-visits")}
                className="stunning-card cursor-pointer hover:scale-105 transition-all duration-300 group"
              >
                <div className="p-6 sm:p-8 lg:p-12 text-center">
                  <div className="p-4 sm:p-5 lg:p-6 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl sm:rounded-3xl w-fit mx-auto mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                    <FileText className="w-8 h-8 sm:w-10 lg:w-12 sm:h-10 lg:h-12 text-white" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-bold text-gray-800 mb-3 sm:mb-4">Today's Visits</h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">View today's patient visits</p>
                  <Badge className="bg-green-100 text-green-800 text-sm px-3 py-1.5">{todayPatients} Visits</Badge>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeView !== "patient-options" &&
          activeView !== "medicines" &&
          activeView !== "export-settings" &&
          activeView !== "doctor-settings" &&
          activeView !== "todays-visits" &&
          activeView !== "patient-queue" && (
            <div className="flex flex-wrap gap-3 sm:gap-4 lg:gap-6 mb-8 sm:mb-12 slide-up">
              <Button
                variant="outline"
                onClick={() => setActiveView("patient-options")}
                className="stunning-nav-item px-4 sm:px-6 lg:px-10 py-3 sm:py-4 lg:py-5 rounded-2xl sm:rounded-3xl font-bold text-sm sm:text-base"
              >
                ← Back to Patient Options
              </Button>

              <Button
                variant={activeView === "list" ? "default" : "outline"}
                onClick={() => setActiveView("list")}
                className={`stunning-nav-item px-4 sm:px-6 lg:px-10 py-3 sm:py-4 lg:py-5 rounded-2xl sm:rounded-3xl font-bold text-sm sm:text-base transition-all duration-500 ${
                  activeView === "list"
                    ? "stunning-button"
                    : "bg-white/90 hover:bg-gradient-to-r hover:from-violet-50 hover:to-purple-50 text-gray-700 hover:text-violet-700 hover:shadow-xl"
                }`}
              >
                <Users className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
                <span className="hidden sm:inline">All Patients</span>
                <span className="sm:hidden">Patients</span>
                <Badge className="ml-2 sm:ml-4 stunning-badge text-xs sm:text-sm">{patients.length}</Badge>
              </Button>
              {selectedPatientId && (
                <Button
                  variant={activeView === "record" ? "default" : "outline"}
                  onClick={() => setActiveView("record")}
                  className={`stunning-nav-item px-4 sm:px-6 lg:px-10 py-3 sm:py-4 lg:py-5 rounded-2xl sm:rounded-3xl font-bold text-sm sm:text-base transition-all duration-500 ${
                    activeView === "record"
                      ? "stunning-button"
                      : "bg-white/90 hover:bg-gradient-to-r hover:from-violet-50 hover:to-purple-50 text-gray-700 hover:text-violet-700 hover:shadow-xl"
                  }`}
                >
                  <FileText className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
                  <span className="hidden sm:inline">Patient Record</span>
                  <span className="sm:hidden">Record</span>
                </Button>
              )}
            </div>
          )}

        {activeView === "list" && (
          <div className="mb-12 space-y-6">
            <div className="stunning-card slide-up scale-in">
              <div className="relative">
                <Search className="absolute left-8 top-1/2 transform -translate-y-1/2 text-violet-400 w-7 h-7" />
                <Input
                  placeholder="Search patients by name, phone, or patient ID..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="stunning-input pl-20 py-6 text-xl font-semibold"
                />
              </div>
            </div>

            <div className="stunning-card slide-up scale-in">
              <div className="flex gap-4">
                <Button
                  variant={genderFilter === "all" ? "default" : "outline"}
                  onClick={() => setGenderFilter("all")}
                  className="stunning-nav-item"
                >
                  All Genders
                </Button>
                <Button
                  variant={genderFilter === "male" ? "default" : "outline"}
                  onClick={() => setGenderFilter("male")}
                  className="stunning-nav-item"
                >
                  Male
                </Button>
                <Button
                  variant={genderFilter === "female" ? "default" : "outline"}
                  onClick={() => setGenderFilter("female")}
                  className="stunning-nav-item"
                >
                  Female
                </Button>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-10 fade-in">
          {activeView === "list" && (
            <PatientList
              patients={filteredPatients}
              loading={loading}
              onPatientSelect={handlePatientSelect}
              onCreatePrescription={handleCreatePrescription}
              onDelete={handleDeletePatient}
              onEdit={handleEditPatient}
            />
          )}

          {activeView === "add" && (
            <PatientForm onSuccess={handlePatientFormSuccess} onCancel={() => setActiveView("list")} />
          )}

          {activeView === "edit" && editingPatient && (
            <PatientForm
              patient={editingPatient}
              onSuccess={handlePatientFormSuccess}
              onCancel={() => {
                setEditingPatient(null)
                setActiveView("list")
              }}
            />
          )}

          {activeView === "medicines" && <MedicineCatalog onSuccess={handleMedicineSuccess} />}

          {activeView === "prescriptions" && (
            <PrescriptionSystem selectedPatientId={selectedPatientId} onPatientSelect={setSelectedPatientId} />
          )}

          {activeView === "export-settings" && (
            <ExportSettings onSave={(settings) => console.log("Settings saved:", settings)} />
          )}

          {activeView === "doctor-settings" && <DoctorSettings />}

          {activeView === "todays-visits" && (
            <div className="space-y-6">
              <Button
                variant="outline"
                onClick={() => setActiveView("patient-options")}
                className="stunning-nav-item px-6 py-4 rounded-2xl font-bold"
              >
                ← Back to Dashboard
              </Button>
              <TodaysVisits />
            </div>
          )}

          {activeView === "record" && selectedPatientId && (
            <PatientRecord
              patientId={selectedPatientId}
              onBack={() => setActiveView("list")}
              onCreatePrescription={() => handleCreatePrescription(selectedPatientId)}
            />
          )}

          {activeView === "patient-queue" && (
            <div className="space-y-6">
              <Button
                variant="outline"
                onClick={() => setActiveView("patient-options")}
                className="stunning-nav-item px-6 py-4 rounded-2xl font-bold"
              >
                ← Back to Dashboard
              </Button>
              <PatientQueue />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
