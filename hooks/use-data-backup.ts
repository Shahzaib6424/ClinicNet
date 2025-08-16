"use client"

import { useState, useCallback } from "react"
import { supabase } from "@/lib/supabase/client"
import type { Patient } from "@/types/patient"
import type { Medicine } from "@/types/medicine"
import type { Prescription } from "@/types/prescription"

interface BackupData {
  patients: Patient[]
  medicines: Medicine[]
  prescriptions: Prescription[]
  doctorSettings: any
  backupDate: string
  version: string
}

export function useDataBackup() {
  const [loading, setLoading] = useState(false)
  const [progress, setProgress] = useState(0)

  // Create full data backup
  const createBackup = useCallback(async (): Promise<BackupData> => {
    setLoading(true)
    setProgress(0)

    try {
      // Fetch all data from Supabase
      setProgress(25)
      const [patientsResult, medicinesResult, prescriptionsResult, doctorSettingsResult] = await Promise.all([
        supabase.from("patients").select("*").order("created_at", { ascending: false }),
        supabase.from("medicines").select("*").order("name", { ascending: true }),
        supabase
          .from("prescriptions")
          .select(`
            *,
            patients (
              id,
              name,
              age,
              gender
            )
          `)
          .order("created_at", { ascending: false }),
        supabase.from("doctor_settings").select("*").limit(1).single(),
      ])

      setProgress(50)

      // Transform data to match frontend types
      const patients: Patient[] = (patientsResult.data || []).map((patient) => ({
        id: patient.id,
        patientId: patient.patient_id || `P${Date.now()}`,
        name: patient.name,
        age: patient.age,
        gender: patient.gender,
        phone: patient.phone,
        address: patient.address,
        medicalHistory: patient.medical_history,
        allergies: patient.allergies,
        emergencyContact: patient.emergency_contact,
        createdAt: patient.created_at,
        updatedAt: patient.updated_at,
        lastVisit: patient.updated_at,
      }))

      const medicines: Medicine[] = (medicinesResult.data || []).map((medicine) => ({
        id: medicine.id,
        name: medicine.name,
        strength: medicine.strength,
        form: medicine.form,
        category: medicine.category,
        manufacturer: medicine.manufacturer,
        stock: medicine.stock || 0,
        createdAt: medicine.created_at,
        updatedAt: medicine.updated_at,
      }))

      const prescriptions: Prescription[] = (prescriptionsResult.data || []).map((prescription) => ({
        id: prescription.id,
        patientId: prescription.patient_id,
        patientName: prescription.patients?.name || "",
        chiefComplaint: prescription.chief_complaint || "",
        vitalSigns: prescription.vital_signs || {},
        medicines: prescription.medicines || [],
        advice: prescription.advice || "",
        followUpDate: prescription.follow_up_date,
        createdAt: prescription.created_at,
        updatedAt: prescription.updated_at,
      }))

      setProgress(75)

      const backupData: BackupData = {
        patients,
        medicines,
        prescriptions,
        doctorSettings: doctorSettingsResult.data || null,
        backupDate: new Date().toISOString(),
        version: "1.0.0",
      }

      setProgress(100)
      return backupData
    } catch (error) {
      console.error("Error creating backup:", error)
      throw error
    } finally {
      setLoading(false)
      setProgress(0)
    }
  }, [])

  // Export backup as JSON file
  const exportBackupAsJSON = useCallback(async () => {
    try {
      const backupData = await createBackup()
      const jsonString = JSON.stringify(backupData, null, 2)
      const blob = new Blob([jsonString], { type: "application/json" })
      const url = URL.createObjectURL(blob)

      const link = document.createElement("a")
      link.href = url
      link.download = `medscript-backup-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)

      return true
    } catch (error) {
      console.error("Error exporting backup:", error)
      return false
    }
  }, [createBackup])

  // Export backup as CSV files (separate files for each data type)
  const exportBackupAsCSV = useCallback(async () => {
    try {
      const backupData = await createBackup()

      // Convert patients to CSV
      const patientsCSV = convertToCSV(
        backupData.patients.map((p) => ({
          ID: p.id,
          "Patient ID": p.patientId,
          Name: p.name,
          Age: p.age,
          Gender: p.gender,
          Phone: p.phone,
          Address: p.address,
          "Medical History": p.medicalHistory,
          Allergies: p.allergies,
          "Emergency Contact": p.emergencyContact,
          "Created At": p.createdAt,
          "Updated At": p.updatedAt,
        })),
      )

      // Convert medicines to CSV
      const medicinesCSV = convertToCSV(
        backupData.medicines.map((m) => ({
          ID: m.id,
          Name: m.name,
          Strength: m.strength,
          Form: m.form,
          Category: m.category,
          Manufacturer: m.manufacturer,
          Stock: m.stock,
          "Created At": m.createdAt,
          "Updated At": m.updatedAt,
        })),
      )

      // Convert prescriptions to CSV
      const prescriptionsCSV = convertToCSV(
        backupData.prescriptions.map((p) => ({
          ID: p.id,
          "Patient ID": p.patientId,
          "Patient Name": p.patientName,
          "Chief Complaint": p.chiefComplaint,
          "Vital Signs": JSON.stringify(p.vitalSigns),
          Medicines: JSON.stringify(p.medicines),
          Advice: p.advice,
          "Follow Up Date": p.followUpDate,
          "Created At": p.createdAt,
          "Updated At": p.updatedAt,
        })),
      )

      // Download CSV files
      downloadCSV(patientsCSV, `patients-${new Date().toISOString().split("T")[0]}.csv`)
      downloadCSV(medicinesCSV, `medicines-${new Date().toISOString().split("T")[0]}.csv`)
      downloadCSV(prescriptionsCSV, `prescriptions-${new Date().toISOString().split("T")[0]}.csv`)

      return true
    } catch (error) {
      console.error("Error exporting CSV backup:", error)
      return false
    }
  }, [createBackup])

  // Restore data from backup
  const restoreFromBackup = useCallback(async (backupData: BackupData) => {
    setLoading(true)
    setProgress(0)

    try {
      // Clear existing data (optional - could be made configurable)
      setProgress(10)

      // Restore doctor settings
      if (backupData.doctorSettings) {
        await supabase.from("doctor_settings").upsert([backupData.doctorSettings])
      }
      setProgress(25)

      // Restore patients
      if (backupData.patients.length > 0) {
        const patientsData = backupData.patients.map((patient) => ({
          id: patient.id,
          patient_id: patient.patientId,
          name: patient.name,
          age: patient.age,
          gender: patient.gender,
          phone: patient.phone,
          address: patient.address,
          medical_history: patient.medicalHistory,
          allergies: patient.allergies,
          emergency_contact: patient.emergencyContact,
        }))
        await supabase.from("patients").upsert(patientsData)
      }
      setProgress(50)

      // Restore medicines
      if (backupData.medicines.length > 0) {
        const medicinesData = backupData.medicines.map((medicine) => ({
          id: medicine.id,
          name: medicine.name,
          strength: medicine.strength,
          form: medicine.form,
          category: medicine.category,
          manufacturer: medicine.manufacturer,
          stock: medicine.stock,
        }))
        await supabase.from("medicines").upsert(medicinesData)
      }
      setProgress(75)

      // Restore prescriptions
      if (backupData.prescriptions.length > 0) {
        const prescriptionsData = backupData.prescriptions.map((prescription) => ({
          id: prescription.id,
          patient_id: prescription.patientId,
          chief_complaint: prescription.chiefComplaint,
          vital_signs: prescription.vitalSigns,
          medicines: prescription.medicines,
          advice: prescription.advice,
          follow_up_date: prescription.followUpDate,
        }))
        await supabase.from("prescriptions").upsert(prescriptionsData)
      }
      setProgress(100)

      return true
    } catch (error) {
      console.error("Error restoring backup:", error)
      throw error
    } finally {
      setLoading(false)
      setProgress(0)
    }
  }, [])

  // Get backup statistics
  const getBackupStats = useCallback(async () => {
    try {
      const [patientsCount, medicinesCount, prescriptionsCount] = await Promise.all([
        supabase.from("patients").select("id", { count: "exact", head: true }),
        supabase.from("medicines").select("id", { count: "exact", head: true }),
        supabase.from("prescriptions").select("id", { count: "exact", head: true }),
      ])

      return {
        patients: patientsCount.count || 0,
        medicines: medicinesCount.count || 0,
        prescriptions: prescriptionsCount.count || 0,
        lastBackup: localStorage.getItem("lastBackupDate"),
      }
    } catch (error) {
      console.error("Error getting backup stats:", error)
      return {
        patients: 0,
        medicines: 0,
        prescriptions: 0,
        lastBackup: null,
      }
    }
  }, [])

  // Helper function to convert array to CSV
  const convertToCSV = (data: any[]) => {
    if (data.length === 0) return ""

    const headers = Object.keys(data[0])
    const csvContent = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = row[header]
            // Escape commas and quotes in CSV
            if (typeof value === "string" && (value.includes(",") || value.includes('"'))) {
              return `"${value.replace(/"/g, '""')}"`
            }
            return value || ""
          })
          .join(","),
      ),
    ].join("\n")

    return csvContent
  }

  // Helper function to download CSV
  const downloadCSV = (csvContent: string, filename: string) => {
    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return {
    loading,
    progress,
    createBackup,
    exportBackupAsJSON,
    exportBackupAsCSV,
    restoreFromBackup,
    getBackupStats,
  }
}
