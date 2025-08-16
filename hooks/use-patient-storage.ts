"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { pb } from "@/lib/pocketbase"
import type { Patient, PatientInput } from "@/types/patient"
import { useAuth } from "./use-auth"

export function usePatientStorage() {
  const { user } = useAuth()
  const [patients, setPatients] = useState<Patient[]>([])
  const [loading, setLoading] = useState(true)
  const loadingRef = useRef<boolean>(false)

  const generatePatientId = useCallback(() => {
    const prefix = "P"
    const timestamp = Date.now().toString().slice(-6)
    const random = Math.floor(Math.random() * 1000)
      .toString()
      .padStart(3, "0")
    return `${prefix}${timestamp}${random}`
  }, [])

  const loadPatients = useCallback(async () => {
    if (!user?.id) {
      console.log("[v0] Patient Storage - No user authenticated, clearing patients")
      setPatients([])
      setLoading(false)
      return
    }

    if (loadingRef.current) return
    loadingRef.current = true

    try {
      setLoading(true)
      console.log(`[v0] Patient Storage - Loading patients for user: ${user.email} (${user.id})`)

      const userStorageKey = `patients_${user.id}`
      const stored = localStorage.getItem(userStorageKey)
      const localPatients = stored ? JSON.parse(stored) : []
      console.log(`[v0] Patient Storage - LocalStorage has ${localPatients.length} patients`)

      // Set localStorage data immediately for faster UI response
      if (localPatients.length > 0) {
        setPatients(localPatients)
        console.log(`[v0] Patient Storage - UI updated with ${localPatients.length} patients from localStorage`)
      }

      try {
        console.log("[v0] 🧪 TESTING MULTIPLE POCKETBASE APPROACHES...")

        // Approach 1: Try without any filter first (to test basic connectivity)
        try {
          console.log("[v0] Test 1: Basic connectivity (no filter)...")
          const basicTest = await pb.collection("patients").getList(1, 1)
          console.log(`[v0] ✅ Basic connectivity works - collection has ${basicTest.totalItems} total records`)
        } catch (basicError) {
          console.log("[v0] ❌ Basic connectivity failed:", basicError.message)
          throw new Error("PocketBase collection access completely blocked")
        }

        // Approach 2: Try different filter syntaxes
        const filterApproaches = [
          `user_id = "${user.id}"`,
          `user_id="${user.id}"`,
          `user_id='${user.id}'`,
          `@request.auth.id = user_id`,
          `user_id ~ "${user.id}"`,
        ]

        let workingFilter = null
        for (const filter of filterApproaches) {
          try {
            console.log(`[v0] Testing filter: ${filter}`)
            const testResult = await pb.collection("patients").getList(1, 1, { filter })
            console.log(`[v0] ✅ Filter works: ${filter} - found ${testResult.totalItems} records`)
            workingFilter = filter
            break
          } catch (filterError) {
            console.log(`[v0] ❌ Filter failed: ${filter} - ${filterError.message}`)
          }
        }

        if (!workingFilter) {
          console.log("[v0] ❌ ALL FILTER APPROACHES FAILED!")
          console.log("[v0] 🔧 SOLUTION: Your API rules might need to be:")
          console.log("[v0] 1. List/Search: @request.auth.id != '' (allow all authenticated users)")
          console.log("[v0] 2. View: @request.auth.id != ''")
          console.log("[v0] 3. Create: @request.auth.id != ''")
          console.log("[v0] 4. Update: @request.auth.id != ''")
          console.log("[v0] 5. Delete: @request.auth.id != ''")
          console.log("[v0] Then we'll filter by user_id in the application code")
          throw new Error("No working filter found - API rules need adjustment")
        }

        // Use the working filter to get actual data
        const records = await pb.collection("patients").getFullList({
          filter: workingFilter,
          sort: "-created",
        })

        const formattedPatients: Patient[] = records.map((record) => ({
          id: record.id,
          patientId: record.patientId,
          name: record.name,
          age: record.age,
          gender: record.gender,
          phone: record.phone,
          address: record.address,
          medicalHistory: record.medicalHistory,
          allergies: record.allergies,
          emergencyContact: record.emergencyContact,
          createdAt: record.created,
          updatedAt: record.updated,
          lastVisit: record.lastVisit || record.created,
        }))

        setPatients(formattedPatients)
        localStorage.setItem(userStorageKey, JSON.stringify(formattedPatients))
        console.log(`[v0] ✅ Patient Storage - Loaded ${formattedPatients.length} patients from PocketBase`)

        if (formattedPatients.length === 0 && localPatients.length > 0) {
          console.log(`[v0] 📤 MIGRATING ${localPatients.length} patients from localStorage to PocketBase...`)

          for (const localPatient of localPatients) {
            try {
              const migrationData = {
                user_id: user.id,
                patientId: localPatient.patientId,
                name: localPatient.name,
                age: localPatient.age,
                gender: localPatient.gender,
                phone: localPatient.phone,
                address: localPatient.address,
                medicalHistory: localPatient.medicalHistory,
                allergies: localPatient.allergies,
                emergencyContact: localPatient.emergencyContact,
                lastVisit: localPatient.lastVisit || new Date().toISOString(),
              }

              await pb.collection("patients").create(migrationData)
              console.log(`[v0] ✅ Migrated: ${localPatient.name}`)
            } catch (migrationError) {
              console.log(`[v0] ⚠️ Migration failed for ${localPatient.name}:`, migrationError.message)
            }
          }

          // Reload after migration
          setTimeout(() => loadPatients(), 2000)
        }
      } catch (pbError) {
        console.error("[v0] PocketBase error:", pbError)
        console.log("[v0] 🔧 RECOMMENDED API RULES FIX:")
        console.log("[v0] Set ALL 5 API rules to: @request.auth.id != ''")
        console.log("[v0] This allows any authenticated user, then we filter by user_id in code")
        console.log(`[v0] 📱 Using localStorage fallback - ${localPatients.length} patients available`)
        setPatients(localPatients)
      }

      setLoading(false)
    } catch (error) {
      console.error("Error loading patients:", error)
      const userStorageKey = `patients_${user.id}`
      const stored = localStorage.getItem(userStorageKey)
      const fallbackPatients = stored ? JSON.parse(stored) : []
      setPatients(fallbackPatients)
      console.log(`[v0] 🔄 Final fallback - showing ${fallbackPatients.length} patients from localStorage`)
      setLoading(false)
    } finally {
      loadingRef.current = false
    }
  }, [user?.id, user?.email])

  const addPatient = useCallback(
    async (patientInput: PatientInput): Promise<Patient> => {
      if (!user?.id) throw new Error("User not authenticated")

      const newPatientData = {
        user_id: user.id,
        patientId: generatePatientId(),
        name: patientInput.name,
        age: patientInput.age,
        gender: patientInput.gender,
        phone: patientInput.phone,
        address: patientInput.address,
        medicalHistory: patientInput.medicalHistory,
        allergies: patientInput.allergies,
        emergencyContact: patientInput.emergencyContact,
        lastVisit: new Date().toISOString(),
      }

      const newPatient: Patient = {
        id: Date.now().toString(),
        patientId: newPatientData.patientId,
        name: newPatientData.name,
        age: newPatientData.age,
        gender: newPatientData.gender,
        phone: newPatientData.phone,
        address: newPatientData.address,
        medicalHistory: newPatientData.medicalHistory,
        allergies: newPatientData.allergies,
        emergencyContact: newPatientData.emergencyContact,
        createdAt: newPatientData.lastVisit,
        updatedAt: newPatientData.lastVisit,
        lastVisit: newPatientData.lastVisit,
      }

      // Update UI immediately
      const updatedPatients = [newPatient, ...patients]
      setPatients(updatedPatients)

      // Save to localStorage immediately
      const userStorageKey = `patients_${user.id}`
      localStorage.setItem(userStorageKey, JSON.stringify(updatedPatients))
      console.log(`[v0] ✅ Patient added to localStorage: ${newPatient.name}`)

      // Try PocketBase sync in background
      try {
        const record = await pb.collection("patients").create(newPatientData)
        console.log(`[v0] ✅ Patient synced to PocketBase: ${newPatient.name}`)

        // Update with real PocketBase ID
        const pbPatient: Patient = {
          ...newPatient,
          id: record.id,
          createdAt: record.created,
          updatedAt: record.updated,
        }
        const finalPatients = updatedPatients.map((p) => (p.patientId === pbPatient.patientId ? pbPatient : p))
        setPatients(finalPatients)
        localStorage.setItem(userStorageKey, JSON.stringify(finalPatients))
      } catch (pbError) {
        console.log(`[v0] ⚠️ PocketBase sync failed, using localStorage only: ${pbError.message}`)
      }

      return newPatient
    },
    [generatePatientId, patients, user?.id],
  )

  const updatePatient = useCallback(
    async (updatedPatient: Patient): Promise<Patient | null> => {
      if (!user?.id) throw new Error("User not authenticated")

      try {
        const updateData = {
          name: updatedPatient.name,
          age: updatedPatient.age,
          gender: updatedPatient.gender,
          phone: updatedPatient.phone,
          address: updatedPatient.address,
          medicalHistory: updatedPatient.medicalHistory,
          allergies: updatedPatient.allergies,
          emergencyContact: updatedPatient.emergencyContact,
          lastVisit: new Date().toISOString(),
        }

        // Update localStorage immediately
        const finalPatient: Patient = { ...updatedPatient, updatedAt: new Date().toISOString() }
        const updatedPatients = patients.map((p) => (p.id === finalPatient.id ? finalPatient : p))
        setPatients(updatedPatients)

        const userStorageKey = `patients_${user.id}`
        localStorage.setItem(userStorageKey, JSON.stringify(updatedPatients))

        // Try PocketBase sync
        try {
          const record = await pb.collection("patients").update(updatedPatient.id, updateData)
          console.log(`[v0] ✅ Patient updated in PocketBase: ${updatedPatient.name}`)
        } catch (pbError) {
          console.log(`[v0] ⚠️ PocketBase update failed, using localStorage only: ${pbError.message}`)
        }

        return finalPatient
      } catch (error) {
        console.error("Error updating patient:", error)
        return null
      }
    },
    [patients, user?.id],
  )

  const deletePatient = useCallback(
    async (id: string): Promise<boolean> => {
      if (!user?.id) throw new Error("User not authenticated")

      try {
        // Update localStorage immediately
        const updatedPatients = patients.filter((p) => p.id !== id)
        setPatients(updatedPatients)

        const userStorageKey = `patients_${user.id}`
        localStorage.setItem(userStorageKey, JSON.stringify(updatedPatients))

        // Try PocketBase sync
        try {
          await pb.collection("patients").delete(id)
          console.log("[v0] ✅ Patient deleted from PocketBase")
        } catch (pbError) {
          console.log(`[v0] ⚠️ PocketBase delete failed, using localStorage only: ${pbError.message}`)
        }

        return true
      } catch (error) {
        console.error("Error deleting patient:", error)
        return false
      }
    },
    [patients, user?.id],
  )

  const getPatient = useCallback(
    async (id: string): Promise<Patient | null> => {
      if (!user?.id) return null

      try {
        const existingPatient = patients.find((p) => p.id === id || p.patientId === id)
        if (existingPatient) {
          console.log(`[v0] ✅ Found patient in memory: ${existingPatient.name}`)
          return existingPatient
        }

        const record = await pb.collection("patients").getOne(id, {
          filter: `user_id = "${user.id}"`,
        })

        const patient: Patient = {
          id: record.id,
          patientId: record.patientId,
          name: record.name,
          age: record.age,
          gender: record.gender,
          phone: record.phone,
          address: record.address,
          medicalHistory: record.medicalHistory,
          allergies: record.allergies,
          emergencyContact: record.emergencyContact,
          createdAt: record.created,
          updatedAt: record.updated,
          lastVisit: record.lastVisit || record.created,
        }

        console.log(`[v0] ✅ Found patient in PocketBase: ${patient.name}`)
        return patient
      } catch (error) {
        console.error("[v0] Error getting patient:", error)

        const userStorageKey = `patients_${user.id}`
        const stored = localStorage.getItem(userStorageKey)
        const localPatients = stored ? JSON.parse(stored) : []
        const localPatient = localPatients.find((p: Patient) => p.id === id || p.patientId === id)

        if (localPatient) {
          console.log(`[v0] ✅ Found patient in localStorage: ${localPatient.name}`)
          return localPatient
        }

        return null
      }
    },
    [user?.id, patients],
  )

  const exportPatients = useCallback(async () => {
    try {
      const data = {
        patients,
        exportDate: new Date().toISOString(),
        version: "1.0",
      }

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" })
      const url = URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `patients-backup-${new Date().toISOString().split("T")[0]}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error("Error exporting patients:", error)
    }
  }, [patients])

  useEffect(() => {
    if (!user?.id) return
    loadPatients()
  }, [loadPatients])

  return {
    patients,
    loading,
    addPatient,
    updatePatient,
    deletePatient,
    getPatient,
    refreshPatients: loadPatients,
    exportPatients,
  }
}
