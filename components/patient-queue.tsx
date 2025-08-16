"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Clock, User, UserCheck, Trash2, Plus, Search, Users } from "lucide-react"
import { usePatientStorage } from "@/hooks/use-patient-storage"

interface QueueItem {
  id: string
  patientId: string
  patientName: string
  gender: string
  age: number
  arrivalTime: string
  status: "waiting" | "in-consultation" | "completed"
}

export function PatientQueue() {
  const [queue, setQueue] = useState<QueueItem[]>([])
  const [selectedPatientId, setSelectedPatientId] = useState<string>("")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [showDropdown, setShowDropdown] = useState<boolean>(false)
  const { patients } = usePatientStorage()

  useEffect(() => {
    const savedQueue = localStorage.getItem("patient-queue")
    if (savedQueue) {
      setQueue(JSON.parse(savedQueue))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("patient-queue", JSON.stringify(queue))
  }, [queue])

  const displayedPatients =
    searchQuery.trim().length > 0
      ? patients.filter((patient) => {
          const query = searchQuery.toLowerCase()
          return (
            patient.name.toLowerCase().includes(query) ||
            patient.id.toLowerCase().includes(query) ||
            (patient.phone && patient.phone.toLowerCase().includes(query))
          )
        })
      : patients

  const addToQueue = () => {
    if (!selectedPatientId) return

    const patient = patients.find((p) => p.id === selectedPatientId)
    if (!patient) return

    if (queue.some((item) => item.patientId === selectedPatientId)) {
      alert("Patient is already in the queue!")
      return
    }

    const newQueueItem: QueueItem = {
      id: Date.now().toString(),
      patientId: selectedPatientId,
      patientName: patient.name,
      gender: patient.gender,
      age: patient.age,
      arrivalTime: new Date().toLocaleTimeString(),
      status: "waiting",
    }

    setQueue((prev) => [...prev, newQueueItem])
    setSelectedPatientId("")
    setSearchQuery("")
    setShowDropdown(false)
  }

  const selectPatient = (patientId: string) => {
    setSelectedPatientId(patientId)
    const patient = patients.find((p) => p.id === patientId)
    if (patient) {
      setSearchQuery(patient.name)
    }
    setShowDropdown(false)
  }

  const updateStatus = (id: string, status: QueueItem["status"]) => {
    setQueue((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)))
  }

  const removeFromQueue = (id: string) => {
    setQueue((prev) => prev.filter((item) => item.id !== id))
  }

  const getStatusColor = (status: QueueItem["status"]) => {
    switch (status) {
      case "waiting":
        return "bg-yellow-100 text-yellow-800"
      case "in-consultation":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-green-100 text-green-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: QueueItem["status"]) => {
    switch (status) {
      case "waiting":
        return <Clock className="w-4 h-4" />
      case "in-consultation":
        return <User className="w-4 h-4" />
      case "completed":
        return <UserCheck className="w-4 h-4" />
      default:
        return <Clock className="w-4 h-4" />
    }
  }

  const waitingCount = queue.filter((item) => item.status === "waiting").length
  const inConsultationCount = queue.filter((item) => item.status === "in-consultation").length

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Patient Queue Management</h2>
        <p className="text-gray-600">Manage the waiting list and patient order</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-yellow-600">{waitingCount}</div>
            <div className="text-sm text-gray-600">Waiting</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-blue-600">{inConsultationCount}</div>
            <div className="text-sm text-gray-600">In Consultation</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6 text-center">
            <div className="text-2xl font-bold text-gray-600">{queue.length}</div>
            <div className="text-sm text-gray-600">Total in Queue</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="w-5 h-5" />
            Add Patient to Queue
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="relative">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search patients or click to browse all patients..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value)
                    setShowDropdown(true)
                    setSelectedPatientId("")
                  }}
                  onFocus={() => setShowDropdown(true)}
                  onBlur={() => {
                    setTimeout(() => setShowDropdown(false), 200)
                  }}
                  className="pl-10"
                />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                  <Badge variant="outline" className="text-xs bg-blue-50 text-blue-600 border-blue-200">
                    <Users className="w-3 h-3 mr-1" />
                    {searchQuery.trim().length > 0
                      ? `${displayedPatients.length} found`
                      : `${patients.length} patients`}
                  </Badge>
                </div>
              </div>
              {showDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                  <div className="p-2 bg-gray-50 border-b border-gray-200 text-xs text-gray-600 font-medium">
                    {searchQuery.trim().length > 0
                      ? `Searching for: "${searchQuery}" (${displayedPatients.length} results)`
                      : `All Patients (${patients.length} total)`}
                  </div>
                  {displayedPatients.length > 0 ? (
                    displayedPatients.map((patient) => (
                      <div
                        key={patient.id}
                        onClick={() => selectPatient(patient.id)}
                        className="p-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                      >
                        <div className="font-medium text-gray-900">{patient.name}</div>
                        <div className="text-sm text-gray-600">
                          ID: {patient.id} • {patient.gender}, {patient.age} years
                          {patient.phone && ` • ${patient.phone}`}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center">
                      <Search className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <div className="text-gray-500 font-medium">No patients found</div>
                      <div className="text-sm text-gray-400">
                        Try searching with a different name, ID, or phone number
                      </div>
                    </div>
                  )}
                </div>
              )}
              {!showDropdown && (
                <div className="mt-2 text-xs text-gray-500">
                  Click to browse all patients or start typing to search by name, ID, or phone number
                </div>
              )}
            </div>
            {selectedPatientId ? (
              <div className="p-3 bg-green-50 border border-green-200 rounded-md">
                <div className="text-sm text-green-800 font-medium">Selected Patient:</div>
                <div className="text-green-700">{patients.find((p) => p.id === selectedPatientId)?.name}</div>
              </div>
            ) : null}
            <Button onClick={addToQueue} disabled={!selectedPatientId} className="w-full">
              {selectedPatientId ? "Add Selected Patient to Queue" : "Select a Patient First"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Current Queue ({queue.length} patients)</CardTitle>
        </CardHeader>
        <CardContent>
          {queue.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Clock className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No patients in queue</p>
            </div>
          ) : (
            <div className="space-y-4">
              {queue.map((item, index) => (
                <div key={item.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="text-lg font-bold text-gray-500">#{index + 1}</div>
                    <div>
                      <div className="font-semibold">{item.patientName}</div>
                      <div className="text-sm text-gray-600">
                        {item.gender}, {item.age} years • Arrived: {item.arrivalTime}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusColor(item.status)}>
                      {getStatusIcon(item.status)}
                      <span className="ml-1 capitalize">{item.status.replace("-", " ")}</span>
                    </Badge>
                    {item.status === "waiting" && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus(item.id, "in-consultation")}
                        className="bg-blue-500 hover:bg-blue-600"
                      >
                        Start Consultation
                      </Button>
                    )}
                    {item.status === "in-consultation" && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus(item.id, "completed")}
                        className="bg-green-500 hover:bg-green-600"
                      >
                        Complete
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => removeFromQueue(item.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
