"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { usePatientStorage } from "@/hooks/use-patient-storage"
import { usePrescriptionStorage } from "@/hooks/use-prescription-storage"
import type { Patient } from "@/types/patient"
import { Search, Plus, User, Calendar, Phone, MapPin, FileText, Trash2, Edit } from "lucide-react"

export function PatientManagementSystem() {
  const { patients, addPatient, updatePatient, deletePatient } = usePatientStorage()
  const { prescriptions } = usePrescriptionStorage()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [showAddForm, setShowAddForm] = useState(false)
  const [formData, setFormData] = useState({
    name: "",
    age: "",
    gender: "Male",
    phone: "",
    address: "",
    medicalHistory: "",
    allergies: "",
    emergencyContact: "",
  })

  // Filter patients based on search
  const filteredPatients = patients.filter(
    (patient) =>
      patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.phone.includes(searchTerm) ||
      patient.id.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Get patient's prescription history
  const getPatientPrescriptions = (patientId: string) => {
    return prescriptions
      .filter((p) => p.patientId === patientId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
  }

  const handleAddPatient = async () => {
    if (!formData.name || !formData.age || !formData.phone) {
      alert("Please fill in all required fields (Name, Age, Phone)")
      return
    }

    const newPatient: Omit<Patient, "id" | "createdAt" | "lastVisit"> = {
      name: formData.name,
      age: Number.parseInt(formData.age),
      gender: formData.gender as "Male" | "Female",
      phone: formData.phone,
      address: formData.address,
      medicalHistory: formData.medicalHistory,
      allergies: formData.allergies,
      emergencyContact: formData.emergencyContact,
    }

    try {
      await addPatient(newPatient)
      setFormData({
        name: "",
        age: "",
        gender: "Male",
        phone: "",
        address: "",
        medicalHistory: "",
        allergies: "",
        emergencyContact: "",
      })
      setShowAddForm(false)
      alert("Patient added successfully!")
    } catch (error) {
      alert("Failed to add patient. Please try again.")
    }
  }

  const handleUpdatePatient = async () => {
    if (!selectedPatient || !formData.name || !formData.age || !formData.phone) {
      alert("Please fill in all required fields")
      return
    }

    const updatedPatient: Patient = {
      ...selectedPatient,
      name: formData.name,
      age: Number.parseInt(formData.age),
      gender: formData.gender as "Male" | "Female",
      phone: formData.phone,
      address: formData.address,
      medicalHistory: formData.medicalHistory,
      allergies: formData.allergies,
      emergencyContact: formData.emergencyContact,
    }

    try {
      await updatePatient(updatedPatient)
      setSelectedPatient(updatedPatient)
      setIsEditing(false)
      alert("Patient updated successfully!")
    } catch (error) {
      alert("Failed to update patient. Please try again.")
    }
  }

  const handleDeletePatient = async (patientId: string) => {
    if (confirm("Are you sure you want to delete this patient? This will also delete all their prescriptions.")) {
      try {
        await deletePatient(patientId)
        if (selectedPatient?.id === patientId) {
          setSelectedPatient(null)
        }
        alert("Patient deleted successfully!")
      } catch (error) {
        alert("Failed to delete patient. Please try again.")
      }
    }
  }

  const startEditing = (patient: Patient) => {
    setFormData({
      name: patient.name,
      age: patient.age.toString(),
      gender: patient.gender,
      phone: patient.phone,
      address: patient.address || "",
      medicalHistory: patient.medicalHistory || "",
      allergies: patient.allergies || "",
      emergencyContact: patient.emergencyContact || "",
    })
    setIsEditing(true)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
      {/* Patient List */}
      <div className="lg:col-span-1 space-y-6">
        <Card className="premium-card">
          <CardHeader className="premium-gradient text-white">
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <User className="w-5 h-5" />
                All Patients ({patients.length})
              </span>
              <Button
                onClick={() => setShowAddForm(true)}
                size="sm"
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                <Plus className="w-4 h-4 mr-1" />
                Add
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            {/* Search */}
            <div className="relative mb-6">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
              <Input
                placeholder="Search by name, phone, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Patient List */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredPatients.map((patient) => (
                <div
                  key={patient.id}
                  className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                    selectedPatient?.id === patient.id
                      ? "border-emerald-500 bg-emerald-50"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                  onClick={() => setSelectedPatient(patient)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900">{patient.name}</h3>
                      <p className="text-sm text-slate-600">
                        {patient.age}Y, {patient.gender}
                      </p>
                      <p className="text-sm text-slate-500">{patient.phone}</p>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {getPatientPrescriptions(patient.id).length} Rx
                    </Badge>
                  </div>
                </div>
              ))}
              {filteredPatients.length === 0 && (
                <div className="text-center py-8 text-slate-500">
                  {searchTerm ? "No patients found" : "No patients added yet"}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Patient Details & Forms */}
      <div className="lg:col-span-2 space-y-6">
        {showAddForm ? (
          <Card className="premium-card">
            <CardHeader className="premium-gradient text-white">
              <CardTitle className="flex items-center justify-between">
                <span>Add New Patient</span>
                <Button
                  onClick={() => setShowAddForm(false)}
                  size="sm"
                  variant="ghost"
                  className="text-white hover:bg-white/20"
                >
                  Cancel
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter patient's full name"
                  />
                </div>
                <div>
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    placeholder="Enter age"
                  />
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <select
                    id="gender"
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full p-2 border border-slate-300 rounded-md"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Enter address"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="medicalHistory">Medical History</Label>
                  <Textarea
                    id="medicalHistory"
                    value={formData.medicalHistory}
                    onChange={(e) => setFormData({ ...formData, medicalHistory: e.target.value })}
                    placeholder="Enter medical history, chronic conditions, etc."
                    rows={3}
                  />
                </div>
                <div>
                  <Label htmlFor="allergies">Allergies</Label>
                  <Input
                    id="allergies"
                    value={formData.allergies}
                    onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                    placeholder="Enter known allergies"
                  />
                </div>
                <div>
                  <Label htmlFor="emergencyContact">Emergency Contact</Label>
                  <Input
                    id="emergencyContact"
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                    placeholder="Emergency contact number"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <Button onClick={handleAddPatient} className="premium-gradient">
                  Add Patient
                </Button>
                <Button onClick={() => setShowAddForm(false)} variant="outline">
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : selectedPatient ? (
          <div className="space-y-6">
            {/* Patient Details */}
            <Card className="premium-card">
              <CardHeader className="premium-gradient text-white">
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <User className="w-5 h-5" />
                    Patient Details
                  </span>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => startEditing(selectedPatient)}
                      size="sm"
                      className="bg-white/20 hover:bg-white/30 text-white border-white/30"
                    >
                      <Edit className="w-4 h-4 mr-1" />
                      Edit
                    </Button>
                    <Button
                      onClick={() => handleDeletePatient(selectedPatient.id)}
                      size="sm"
                      className="bg-red-500/20 hover:bg-red-500/30 text-white border-red-300/30"
                    >
                      <Trash2 className="w-4 h-4 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                {isEditing ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="edit-name">Full Name *</Label>
                      <Input
                        id="edit-name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-age">Age *</Label>
                      <Input
                        id="edit-age"
                        type="number"
                        value={formData.age}
                        onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-gender">Gender</Label>
                      <select
                        id="edit-gender"
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                        className="w-full p-2 border border-slate-300 rounded-md"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="edit-phone">Phone Number *</Label>
                      <Input
                        id="edit-phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="edit-address">Address</Label>
                      <Input
                        id="edit-address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="edit-medicalHistory">Medical History</Label>
                      <Textarea
                        id="edit-medicalHistory"
                        value={formData.medicalHistory}
                        onChange={(e) => setFormData({ ...formData, medicalHistory: e.target.value })}
                        rows={3}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-allergies">Allergies</Label>
                      <Input
                        id="edit-allergies"
                        value={formData.allergies}
                        onChange={(e) => setFormData({ ...formData, allergies: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-emergencyContact">Emergency Contact</Label>
                      <Input
                        id="edit-emergencyContact"
                        value={formData.emergencyContact}
                        onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                      />
                    </div>
                    <div className="md:col-span-2 flex gap-3">
                      <Button onClick={handleUpdatePatient} className="premium-gradient">
                        Update Patient
                      </Button>
                      <Button onClick={() => setIsEditing(false)} variant="outline">
                        Cancel
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-semibold text-slate-900 text-lg">{selectedPatient.name}</h3>
                        <p className="text-slate-600">Patient ID: {selectedPatient.id}</p>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <User className="w-4 h-4" />
                        <span>
                          {selectedPatient.age} years old, {selectedPatient.gender}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-600">
                        <Phone className="w-4 h-4" />
                        <span>{selectedPatient.phone}</span>
                      </div>
                      {selectedPatient.address && (
                        <div className="flex items-center gap-2 text-slate-600">
                          <MapPin className="w-4 h-4" />
                          <span>{selectedPatient.address}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 text-slate-600">
                        <Calendar className="w-4 h-4" />
                        <span>Registered: {new Date(selectedPatient.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      {selectedPatient.medicalHistory && (
                        <div>
                          <h4 className="font-semibold text-slate-900 mb-2">Medical History</h4>
                          <p className="text-slate-600 text-sm bg-slate-50 p-3 rounded-lg">
                            {selectedPatient.medicalHistory}
                          </p>
                        </div>
                      )}
                      {selectedPatient.allergies && (
                        <div>
                          <h4 className="font-semibold text-slate-900 mb-2">Allergies</h4>
                          <p className="text-slate-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200">
                            {selectedPatient.allergies}
                          </p>
                        </div>
                      )}
                      {selectedPatient.emergencyContact && (
                        <div>
                          <h4 className="font-semibold text-slate-900 mb-2">Emergency Contact</h4>
                          <p className="text-slate-600 text-sm">{selectedPatient.emergencyContact}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Prescription History */}
            <Card className="premium-card">
              <CardHeader className="premium-gradient text-white">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-5 h-5" />
                  Prescription History ({getPatientPrescriptions(selectedPatient.id).length})
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {getPatientPrescriptions(selectedPatient.id).map((prescription) => (
                    <div
                      key={prescription.id}
                      className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-slate-900">
                          {new Date(prescription.createdAt).toLocaleDateString()}
                        </h4>
                        <Badge variant="outline">{prescription.medicines.length} medicines</Badge>
                      </div>
                      <p className="text-slate-600 text-sm mb-2">
                        <strong>Diagnosis:</strong> {prescription.diagnosis}
                      </p>
                      {prescription.chiefComplaint && (
                        <p className="text-slate-600 text-sm mb-2">
                          <strong>C/O:</strong> {prescription.chiefComplaint}
                        </p>
                      )}
                      <div className="text-slate-500 text-sm">
                        <strong>Medicines:</strong> {prescription.medicines.map((m) => m.medicineName).join(", ")}
                      </div>
                    </div>
                  ))}
                  {getPatientPrescriptions(selectedPatient.id).length === 0 && (
                    <div className="text-center py-8 text-slate-500">No prescriptions found for this patient</div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <Card className="premium-card">
            <CardContent className="text-center py-16">
              <User className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-slate-900 mb-2">Select a Patient</h3>
              <p className="text-slate-600 mb-6">
                Choose a patient from the list to view their details and prescription history
              </p>
              <Button onClick={() => setShowAddForm(true)} className="premium-gradient">
                <Plus className="w-4 h-4 mr-2" />
                Add New Patient
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
