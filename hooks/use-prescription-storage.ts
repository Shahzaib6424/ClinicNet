"use client"

import { useState, useEffect, useCallback } from "react"
import type { Prescription, PrescriptionInput } from "@/types/prescription"
import pb from "@/lib/pocketbase"
import { useAuth } from "@/hooks/use-auth"

export function usePrescriptionStorage() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([])
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  const loadPrescriptions = useCallback(async () => {
    if (!user?.id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)

      // Try PocketBase first
      try {
        const records = await pb.collection("prescriptions").getFullList({
          filter: `user_id = "${user.id}"`,
          sort: "-created",
          expand: "patient_id",
        })

        const transformedPrescriptions: Prescription[] = records.map((record: any) => ({
          id: record.id,
          patientId: record.patient_id,
          patientName: record.expand?.patient_id?.name || "",
          chiefComplaint: record.chief_complaint || "",
          vitalSigns: record.vital_signs || {},
          medicines: record.medicines || [],
          labTests: record.lab_tests || [],
          instantTreatments: record.instant_treatments || [],
          advice: record.advice || "",
          followUpDate: record.follow_up_date,
          consultationFeeAmount: record.consultation_fee_amount || 0,
          consultationFeeType: record.consultation_fee_type || "",
          isFreeConsultation: record.is_free_consultation || false,
          createdAt: record.created,
          updatedAt: record.updated,
        }))

        setPrescriptions(transformedPrescriptions)
        setLoading(false)
        return
      } catch (pbError: any) {
        console.warn("PocketBase error, falling back to localStorage:", pbError)

        // Fall back to localStorage
        const stored = localStorage.getItem(`prescriptions_${user.id}`)
        if (stored) {
          const parsedPrescriptions = JSON.parse(stored)
          setPrescriptions(parsedPrescriptions)
        } else {
          setPrescriptions([])
        }
        setLoading(false)
      }
    } catch (error) {
      console.error("Error loading prescriptions:", error)
      setPrescriptions([])
      setLoading(false)
    }
  }, [user?.id])

  const addPrescription = useCallback(
    async (prescriptionInput: PrescriptionInput): Promise<Prescription> => {
      if (!user?.id) {
        throw new Error("User not authenticated")
      }

      console.log("[v0] Adding prescription with consultation fee data:", {
        consultationFeeAmount: prescriptionInput.consultationFeeAmount,
        consultationFeeType: prescriptionInput.consultationFeeType,
        isFreeConsultation: prescriptionInput.isFreeConsultation,
        fullInput: prescriptionInput,
      })

      const prescriptionData = {
        user_id: user.id,
        patient_id: prescriptionInput.patientId,
        chief_complaint: prescriptionInput.chiefComplaint,
        vital_signs: prescriptionInput.vitalSigns,
        medicines: prescriptionInput.medicines,
        lab_tests: prescriptionInput.labTests || [],
        instant_treatments: prescriptionInput.instantTreatments || [],
        advice: prescriptionInput.advice,
        follow_up_date: prescriptionInput.followUpDate,
        consultation_fee_amount: prescriptionInput.consultationFeeAmount || 0,
        consultation_fee_type: prescriptionInput.consultationFeeType || "",
        is_free_consultation: prescriptionInput.isFreeConsultation || false,
      }

      console.log("[v0] PocketBase data being saved:", {
        consultation_fee_amount: prescriptionData.consultation_fee_amount,
        consultation_fee_type: prescriptionData.consultation_fee_type,
        is_free_consultation: prescriptionData.is_free_consultation,
      })

      try {
        // Try PocketBase first
        const record = await pb.collection("prescriptions").create(prescriptionData, {
          expand: "patient_id",
        })

        const newPrescription: Prescription = {
          id: record.id,
          patientId: record.patient_id,
          patientName: record.expand?.patient_id?.name || "",
          chiefComplaint: record.chief_complaint || "",
          vitalSigns: record.vital_signs || {},
          medicines: record.medicines || [],
          labTests: record.lab_tests || [],
          instantTreatments: record.instant_treatments || [],
          advice: record.advice || "",
          followUpDate: record.follow_up_date,
          consultationFeeAmount: record.consultation_fee_amount || 0,
          consultationFeeType: record.consultation_fee_type || "",
          isFreeConsultation: record.is_free_consultation || false,
          createdAt: record.created,
          updatedAt: record.updated,
        }

        console.log("[v0] Prescription created with consultation fee:", {
          id: newPrescription.id,
          consultationFeeAmount: newPrescription.consultationFeeAmount,
          consultationFeeType: newPrescription.consultationFeeType,
          isFreeConsultation: newPrescription.isFreeConsultation,
        })

        setPrescriptions((prev) => [newPrescription, ...prev])
        return newPrescription
      } catch (pbError) {
        console.warn("PocketBase error, using localStorage:", pbError)

        // Fall back to localStorage
        const newPrescription: Prescription = {
          id: Date.now().toString(),
          patientId: prescriptionInput.patientId,
          patientName: prescriptionInput.patientName || "",
          chiefComplaint: prescriptionInput.chiefComplaint,
          vitalSigns: prescriptionInput.vitalSigns,
          medicines: prescriptionInput.medicines,
          labTests: prescriptionInput.labTests || [],
          instantTreatments: prescriptionInput.instantTreatments || [],
          advice: prescriptionInput.advice,
          followUpDate: prescriptionInput.followUpDate,
          consultationFeeAmount: prescriptionInput.consultationFeeAmount || 0,
          consultationFeeType: prescriptionInput.consultationFeeType || "",
          isFreeConsultation: prescriptionInput.isFreeConsultation || false,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }

        const updatedPrescriptions = [newPrescription, ...prescriptions]
        setPrescriptions(updatedPrescriptions)
        localStorage.setItem(`prescriptions_${user.id}`, JSON.stringify(updatedPrescriptions))

        console.log("[v0] Prescription saved to localStorage:", newPrescription)
        return newPrescription
      }
    },
    [user?.id, prescriptions],
  )

  const getPrescription = useCallback(
    async (id: string): Promise<Prescription | null> => {
      if (!user?.id) return null

      try {
        // Try PocketBase first
        const record = await pb.collection("prescriptions").getOne(id, {
          expand: "patient_id",
        })

        if (record.user_id !== user.id) return null

        return {
          id: record.id,
          patientId: record.patient_id,
          patientName: record.expand?.patient_id?.name || "",
          chiefComplaint: record.chief_complaint || "",
          vitalSigns: record.vital_signs || {},
          medicines: record.medicines || [],
          labTests: record.lab_tests || [],
          instantTreatments: record.instant_treatments || [],
          advice: record.advice || "",
          followUpDate: record.follow_up_date,
          consultationFeeAmount: record.consultation_fee_amount || 0,
          consultationFeeType: record.consultation_fee_type || "",
          isFreeConsultation: record.is_free_consultation || false,
          createdAt: record.created,
          updatedAt: record.updated,
        }
      } catch (pbError) {
        console.warn("PocketBase error, checking localStorage:", pbError)

        // Fall back to localStorage
        const stored = localStorage.getItem(`prescriptions_${user.id}`)
        if (stored) {
          const parsedPrescriptions = JSON.parse(stored)
          return parsedPrescriptions.find((p: Prescription) => p.id === id) || null
        }
        return null
      }
    },
    [user?.id],
  )

  const updatePrescription = useCallback(
    async (id: string, updates: Partial<PrescriptionInput>): Promise<Prescription | null> => {
      if (!user?.id) return null

      try {
        // Try PocketBase first
        const updateData: any = {}
        if (updates.patientId !== undefined) updateData.patient_id = updates.patientId
        if (updates.chiefComplaint !== undefined) updateData.chief_complaint = updates.chiefComplaint
        if (updates.vitalSigns !== undefined) updateData.vital_signs = updates.vitalSigns
        if (updates.medicines !== undefined) updateData.medicines = updates.medicines
        if (updates.labTests !== undefined) updateData.lab_tests = updates.labTests
        if (updates.instantTreatments !== undefined) updateData.instant_treatments = updates.instantTreatments
        if (updates.advice !== undefined) updateData.advice = updates.advice
        if (updates.followUpDate !== undefined) updateData.follow_up_date = updates.followUpDate
        if (updates.consultationFeeAmount !== undefined)
          updateData.consultation_fee_amount = updates.consultationFeeAmount
        if (updates.consultationFeeType !== undefined) updateData.consultation_fee_type = updates.consultationFeeType
        if (updates.isFreeConsultation !== undefined) updateData.is_free_consultation = updates.isFreeConsultation

        const record = await pb.collection("prescriptions").update(id, updateData, {
          expand: "patient_id",
        })

        const updatedPrescription: Prescription = {
          id: record.id,
          patientId: record.patient_id,
          patientName: record.expand?.patient_id?.name || "",
          chiefComplaint: record.chief_complaint || "",
          vitalSigns: record.vital_signs || {},
          medicines: record.medicines || [],
          labTests: record.lab_tests || [],
          instantTreatments: record.instant_treatments || [],
          advice: record.advice || "",
          followUpDate: record.follow_up_date,
          consultationFeeAmount: record.consultation_fee_amount || 0,
          consultationFeeType: record.consultation_fee_type || "",
          isFreeConsultation: record.is_free_consultation || false,
          createdAt: record.created,
          updatedAt: record.updated,
        }

        setPrescriptions((prev) => prev.map((p) => (p.id === id ? updatedPrescription : p)))
        return updatedPrescription
      } catch (pbError) {
        console.warn("PocketBase error, using localStorage:", pbError)

        // Fall back to localStorage
        const stored = localStorage.getItem(`prescriptions_${user.id}`)
        if (stored) {
          const parsedPrescriptions = JSON.parse(stored)
          const updatedPrescriptions = parsedPrescriptions.map((p: Prescription) => {
            if (p.id === id) {
              return { ...p, ...updates, updatedAt: new Date().toISOString() }
            }
            return p
          })
          setPrescriptions(updatedPrescriptions)
          localStorage.setItem(`prescriptions_${user.id}`, JSON.stringify(updatedPrescriptions))
          return updatedPrescriptions.find((p: Prescription) => p.id === id) || null
        }
        return null
      }
    },
    [user?.id],
  )

  const deletePrescription = useCallback(
    async (id: string): Promise<boolean> => {
      if (!user?.id) return false

      try {
        // Try PocketBase first
        await pb.collection("prescriptions").delete(id)
        setPrescriptions((prev) => prev.filter((p) => p.id !== id))
        return true
      } catch (pbError) {
        console.warn("PocketBase error, using localStorage:", pbError)

        // Fall back to localStorage
        const stored = localStorage.getItem(`prescriptions_${user.id}`)
        if (stored) {
          const parsedPrescriptions = JSON.parse(stored)
          const updatedPrescriptions = parsedPrescriptions.filter((p: Prescription) => p.id !== id)
          setPrescriptions(updatedPrescriptions)
          localStorage.setItem(`prescriptions_${user.id}`, JSON.stringify(updatedPrescriptions))
          return true
        }
        return false
      }
    },
    [user?.id],
  )

  const getPrescriptionsByPatient = useCallback(
    async (patientId: string): Promise<Prescription[]> => {
      if (!user?.id) return []

      try {
        // Try PocketBase first
        const records = await pb.collection("prescriptions").getFullList({
          filter: `user_id = "${user.id}" && patient_id = "${patientId}"`,
          sort: "-created",
          expand: "patient_id",
        })

        return records.map((record: any) => ({
          id: record.id,
          patientId: record.patient_id,
          patientName: record.expand?.patient_id?.name || "",
          chiefComplaint: record.chief_complaint || "",
          vitalSigns: record.vital_signs || {},
          medicines: record.medicines || [],
          labTests: record.lab_tests || [],
          instantTreatments: record.instant_treatments || [],
          advice: record.advice || "",
          followUpDate: record.follow_up_date,
          consultationFeeAmount: record.consultation_fee_amount || 0,
          consultationFeeType: record.consultation_fee_type || "",
          isFreeConsultation: record.is_free_consultation || false,
          createdAt: record.created,
          updatedAt: record.updated,
        }))
      } catch (pbError) {
        console.warn("PocketBase error, checking localStorage:", pbError)

        // Fall back to localStorage
        const stored = localStorage.getItem(`prescriptions_${user.id}`)
        if (stored) {
          const parsedPrescriptions = JSON.parse(stored)
          return parsedPrescriptions.filter((p: Prescription) => p.patientId === patientId)
        }
        return []
      }
    },
    [user?.id],
  )

  // Load prescriptions on mount
  useEffect(() => {
    loadPrescriptions()
  }, [loadPrescriptions])

  useEffect(() => {
    if (!user?.id) return

    try {
      // Set up real-time subscription for prescriptions collection
      pb.collection("prescriptions").subscribe("*", (e) => {
        console.log("Real-time prescription change:", e)

        // Only process changes for current user
        if (e.record?.user_id !== user.id) return

        if (e.action === "create") {
          const newPrescription: Prescription = {
            id: e.record.id,
            patientId: e.record.patient_id,
            patientName: "", // Will be populated by expand
            chiefComplaint: e.record.chief_complaint || "",
            vitalSigns: e.record.vital_signs || {},
            medicines: e.record.medicines || [],
            labTests: e.record.lab_tests || [],
            instantTreatments: e.record.instant_treatments || [],
            advice: e.record.advice || "",
            followUpDate: e.record.follow_up_date,
            consultationFeeAmount: e.record.consultation_fee_amount || 0,
            consultationFeeType: e.record.consultation_fee_type || "",
            isFreeConsultation: e.record.is_free_consultation || false,
            createdAt: e.record.created,
            updatedAt: e.record.updated,
          }
          setPrescriptions((prev) => {
            if (prev.some((p) => p.id === newPrescription.id)) return prev
            return [newPrescription, ...prev]
          })
        }

        if (e.action === "update") {
          const updatedPrescription: Prescription = {
            id: e.record.id,
            patientId: e.record.patient_id,
            patientName: "", // Will be populated by expand
            chiefComplaint: e.record.chief_complaint || "",
            vitalSigns: e.record.vital_signs || {},
            medicines: e.record.medicines || [],
            labTests: e.record.lab_tests || [],
            instantTreatments: e.record.instant_treatments || [],
            advice: e.record.advice || "",
            followUpDate: e.record.follow_up_date,
            consultationFeeAmount: e.record.consultation_fee_amount || 0,
            consultationFeeType: e.record.consultation_fee_type || "",
            isFreeConsultation: e.record.is_free_consultation || false,
            createdAt: e.record.created,
            updatedAt: e.record.updated,
          }
          setPrescriptions((prev) => prev.map((p) => (p.id === updatedPrescription.id ? updatedPrescription : p)))
        }

        if (e.action === "delete") {
          setPrescriptions((prev) => prev.filter((p) => p.id !== e.record?.id))
        }
      })

      return () => {
        pb.collection("prescriptions").unsubscribe()
      }
    } catch (error) {
      console.warn("Real-time subscription failed, continuing without it:", error)
    }
  }, [user?.id])

  return {
    prescriptions,
    loading,
    addPrescription,
    getPrescription,
    updatePrescription,
    deletePrescription,
    getPrescriptionsByPatient,
    refreshPrescriptions: loadPrescriptions,
  }
}
