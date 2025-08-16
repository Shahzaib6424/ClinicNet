"use client"

import { useState, useEffect, useCallback } from "react"
import { pb } from "@/lib/pocketbase"
import type { Medicine, MedicineInput } from "@/types/medicine"
import { useAuth } from "./use-auth"

export function useMedicineStorage() {
  const { user } = useAuth()
  const [medicines, setMedicines] = useState<Medicine[]>([])
  const [loading, setLoading] = useState(true)

  const loadMedicines = useCallback(async () => {
    if (!user?.id) {
      setMedicines([])
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      console.log("[v0] Loading medicines for user:", user.id)

      const records = await pb.collection("medicines").getFullList({
        filter: `user_id = "${user.id}"`,
        sort: "name",
      })

      const formattedMedicines: Medicine[] = records.map((record) => ({
        id: record.id,
        user_id: record.user_id,
        name: record.name,
        genericName: record.genericName,
        strength: record.strength,
        form: record.form,
        category: record.category,
        manufacturer: record.manufacturer,
        price: record.price,
        stock: record.stock,
        minStock: record.minStock,
        description: record.description,
        sideEffects: record.sideEffects,
        dosage: record.dosage,
        createdAt: record.created,
        updatedAt: record.updated,
      }))

      setMedicines(formattedMedicines)
      // Also save to localStorage as backup
      const key = `medicines_${user.id}`
      localStorage.setItem(key, JSON.stringify(formattedMedicines))
      console.log("[v0] ✅ Loaded", formattedMedicines.length, "medicines from PocketBase")

      setLoading(false)
    } catch (error) {
      console.error("[v0] PocketBase error:", error)
      // Fallback to localStorage
      const key = `medicines_${user.id}`
      const stored = localStorage.getItem(key)
      const fallbackMedicines = stored ? JSON.parse(stored) : []
      console.log("[v0] Medicines loaded from localStorage:", fallbackMedicines.length)
      setMedicines(fallbackMedicines)
      setLoading(false)
    }
  }, [user])

  const addMedicine = useCallback(
    async (medicineInput: MedicineInput): Promise<Medicine> => {
      console.log("=== MEDICINE ADDITION DEBUG ===")
      console.log("User object:", user)

      if (!user?.id) {
        console.error("❌ User not authenticated")
        throw new Error("User not authenticated")
      }

      const newMedicineData = {
        user_id: user.id,
        name: medicineInput.name,
        genericName: medicineInput.genericName,
        strength: medicineInput.strength,
        form: medicineInput.form,
        category: medicineInput.category,
        manufacturer: medicineInput.manufacturer,
        price: medicineInput.price,
        stock: medicineInput.stock || 0,
        minStock: medicineInput.minStock,
        description: medicineInput.description,
        sideEffects: medicineInput.sideEffects,
        dosage: medicineInput.dosage,
      }

      try {
        const record = await pb.collection("medicines").create(newMedicineData)

        const newMedicine: Medicine = {
          id: record.id,
          user_id: record.user_id,
          name: record.name,
          genericName: record.genericName,
          strength: record.strength,
          form: record.form,
          category: record.category,
          manufacturer: record.manufacturer,
          price: record.price,
          stock: record.stock,
          minStock: record.minStock,
          description: record.description,
          sideEffects: record.sideEffects,
          dosage: record.dosage,
          createdAt: record.created,
          updatedAt: record.updated,
        }

        // Update local state immediately
        const updatedMedicines = [...medicines, newMedicine].sort((a, b) => a.name.localeCompare(b.name))
        setMedicines(updatedMedicines)

        // Also save to localStorage as backup
        const key = `medicines_${user.id}`
        localStorage.setItem(key, JSON.stringify(updatedMedicines))
        console.log("✅ Medicine added and saved to PocketBase")

        return newMedicine
      } catch (error) {
        console.error("❌ PocketBase insert error:", error)

        const tempId = `temp_${Date.now()}`
        const newMedicine: Medicine = {
          id: tempId,
          user_id: user.id,
          name: medicineInput.name,
          genericName: medicineInput.genericName,
          strength: medicineInput.strength,
          form: medicineInput.form,
          category: medicineInput.category,
          manufacturer: medicineInput.manufacturer,
          price: medicineInput.price,
          stock: medicineInput.stock || 0,
          minStock: medicineInput.minStock,
          description: medicineInput.description,
          sideEffects: medicineInput.sideEffects,
          dosage: medicineInput.dosage,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }

        // Update local state immediately
        const updatedMedicines = [...medicines, newMedicine].sort((a, b) => a.name.localeCompare(b.name))
        setMedicines(updatedMedicines)

        // Save to localStorage
        const key = `medicines_${user.id}`
        localStorage.setItem(key, JSON.stringify(updatedMedicines))
        console.log("✅ Medicine added to localStorage (PocketBase fallback)")

        return newMedicine
      }
    },
    [user, medicines],
  )

  const updateMedicine = useCallback(
    async (updatedMedicine: Medicine): Promise<Medicine> => {
      console.log("=== MEDICINE UPDATE DEBUG ===")
      console.log("Updating medicine:", updatedMedicine)

      if (!user?.id) {
        console.error("❌ User not authenticated")
        throw new Error("User not authenticated")
      }

      const updateData = {
        name: updatedMedicine.name,
        genericName: updatedMedicine.genericName,
        strength: updatedMedicine.strength,
        form: updatedMedicine.form,
        category: updatedMedicine.category,
        manufacturer: updatedMedicine.manufacturer,
        price: updatedMedicine.price,
        stock: updatedMedicine.stock,
        minStock: updatedMedicine.minStock,
        description: updatedMedicine.description,
        sideEffects: updatedMedicine.sideEffects,
        dosage: updatedMedicine.dosage,
      }

      try {
        const record = await pb.collection("medicines").update(updatedMedicine.id, updateData)

        const medicineWithTimestamp: Medicine = {
          ...updatedMedicine,
          updatedAt: record.updated,
        }

        // Update local state immediately
        const updatedMedicines = medicines
          .map((m) => (m.id === medicineWithTimestamp.id ? medicineWithTimestamp : m))
          .sort((a, b) => a.name.localeCompare(b.name))

        setMedicines(updatedMedicines)

        // Also save to localStorage as backup
        const key = `medicines_${user.id}`
        localStorage.setItem(key, JSON.stringify(updatedMedicines))
        console.log("✅ Medicine updated and saved to PocketBase")

        return medicineWithTimestamp
      } catch (error) {
        console.error("❌ PocketBase update error:", error)

        const medicineWithTimestamp: Medicine = {
          ...updatedMedicine,
          updatedAt: new Date().toISOString(),
        }

        // Update local state immediately
        const updatedMedicines = medicines
          .map((m) => (m.id === medicineWithTimestamp.id ? medicineWithTimestamp : m))
          .sort((a, b) => a.name.localeCompare(b.name))

        setMedicines(updatedMedicines)

        // Save to localStorage
        const key = `medicines_${user.id}`
        localStorage.setItem(key, JSON.stringify(updatedMedicines))
        console.log("✅ Medicine updated in localStorage (PocketBase fallback)")

        return medicineWithTimestamp
      }
    },
    [user, medicines],
  )

  const deleteMedicine = useCallback(
    async (medicineId: string): Promise<void> => {
      console.log("=== MEDICINE DELETE DEBUG ===")
      console.log("Deleting medicine ID:", medicineId)

      if (!user?.id) {
        console.error("❌ User not authenticated")
        throw new Error("User not authenticated")
      }

      try {
        await pb.collection("medicines").delete(medicineId)

        // Update local state immediately
        const updatedMedicines = medicines.filter((m) => m.id !== medicineId)
        setMedicines(updatedMedicines)

        // Also save to localStorage as backup
        const key = `medicines_${user.id}`
        localStorage.setItem(key, JSON.stringify(updatedMedicines))
        console.log("✅ Medicine deleted and saved to PocketBase")
      } catch (error) {
        console.error("❌ PocketBase delete error:", error)

        // Update local state immediately
        const updatedMedicines = medicines.filter((m) => m.id !== medicineId)
        setMedicines(updatedMedicines)

        // Save to localStorage
        const key = `medicines_${user.id}`
        localStorage.setItem(key, JSON.stringify(updatedMedicines))
        console.log("✅ Medicine deleted from localStorage (PocketBase fallback)")
      }
    },
    [user, medicines],
  )

  useEffect(() => {
    loadMedicines()
  }, [loadMedicines])

  return {
    medicines,
    loading,
    addMedicine,
    updateMedicine,
    deleteMedicine,
    refreshMedicines: loadMedicines,
  }
}
