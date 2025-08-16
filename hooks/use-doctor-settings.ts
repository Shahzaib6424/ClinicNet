"use client"

import { useState, useEffect } from "react"
import { useAuth } from "./use-auth"

interface DoctorSettings {
  clinicName: string
  doctorName: string
  doctorTitle: string
  doctorInfo: string
  clinicLogo: string
  doctorPhoto: string
  showProfile: boolean
  logoSize: number
  clinicNameSize: number
}

export function useDoctorSettings() {
  const { user } = useAuth()
  const [doctorSettings, setDoctorSettings] = useState<DoctorSettings | null>(null)
  const [loading, setLoading] = useState(true)

  // Default settings
  const getDefaultSettings = (): DoctorSettings => ({
    clinicName: "MedScript Pro",
    doctorName: "",
    doctorTitle: "",
    doctorInfo: "",
    clinicLogo: "",
    doctorPhoto: "",
    showProfile: true,
    logoSize: 48,
    clinicNameSize: 24,
  })

  // Load settings from user-specific localStorage
  const loadDoctorSettings = () => {
    if (!user?.id) {
      setDoctorSettings(null)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const userStorageKey = `doctorSettings_${user.id}`
      const stored = localStorage.getItem(userStorageKey)

      if (stored) {
        const settings = JSON.parse(stored) as DoctorSettings
        setDoctorSettings(settings)
      } else {
        const defaultSettings = getDefaultSettings()
        setDoctorSettings(defaultSettings)
        localStorage.setItem(userStorageKey, JSON.stringify(defaultSettings))
      }
    } catch (error) {
      console.error("Error loading doctor settings:", error)
      const defaultSettings = getDefaultSettings()
      setDoctorSettings(defaultSettings)
    } finally {
      setLoading(false)
    }
  }

  // Update settings for current user
  const updateDoctorSettings = async (settings: Partial<DoctorSettings>) => {
    if (!user?.id) throw new Error("User not authenticated")

    try {
      const updatedSettings = { ...doctorSettings, ...settings } as DoctorSettings

      const userStorageKey = `doctorSettings_${user.id}`
      localStorage.setItem(userStorageKey, JSON.stringify(updatedSettings))
      setDoctorSettings(updatedSettings)

      // Dispatch custom event for real-time updates across components
      window.dispatchEvent(
        new CustomEvent("doctorSettingsUpdated", {
          detail: { userId: user.id, settings: updatedSettings },
        }),
      )

      return updatedSettings
    } catch (error) {
      console.error("Error updating doctor settings:", error)
      throw error
    }
  }

  // Load settings when user changes
  useEffect(() => {
    loadDoctorSettings()
  }, [user?.id])

  // Listen for storage changes from other tabs (user-specific)
  useEffect(() => {
    if (!user?.id) return

    const userStorageKey = `doctorSettings_${user.id}`

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === userStorageKey && e.newValue) {
        try {
          const settings = JSON.parse(e.newValue) as DoctorSettings
          setDoctorSettings(settings)
        } catch (error) {
          console.error("Error parsing storage change:", error)
        }
      }
    }

    window.addEventListener("storage", handleStorageChange)
    return () => window.removeEventListener("storage", handleStorageChange)
  }, [user?.id])

  // Listen for custom events (user-specific)
  useEffect(() => {
    if (!user?.id) return

    const handleSettingsUpdate = (e: CustomEvent) => {
      if (e.detail.userId === user.id) {
        setDoctorSettings(e.detail.settings)
      }
    }

    window.addEventListener("doctorSettingsUpdated", handleSettingsUpdate as EventListener)
    return () => window.removeEventListener("doctorSettingsUpdated", handleSettingsUpdate as EventListener)
  }, [user?.id])

  return {
    doctorSettings,
    loading,
    updateDoctorSettings,
  }
}
