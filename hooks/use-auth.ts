"use client"

import { useState, useEffect } from "react"
import pb from "@/lib/pocketbase"

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const initAuth = () => {
      try {
        const authData = pb.authStore.model
        if (authData && pb.authStore.isValid) {
          setIsAuthenticated(true)
          setUser(authData)
        } else {
          setIsAuthenticated(false)
          setUser(null)
        }
      } catch (error) {
        console.error("[v0] Error initializing auth:", error)
        setIsAuthenticated(false)
        setUser(null)
      } finally {
        setIsLoading(false)
      }
    }

    // Initialize auth state
    initAuth()

    const unsubscribe = pb.authStore.onChange((token, model) => {
      try {
        setIsAuthenticated(!!model)
        setUser(model)
        setIsLoading(false)
      } catch (error) {
        console.error("[v0] Error in auth store onChange:", error)
      }
    })

    return () => {
      unsubscribe()
    }
  }, []) // Empty dependency array to run only once

  const logout = () => {
    try {
      pb.authStore.clear()
      setIsAuthenticated(false)
      setUser(null)
    } catch (error) {
      console.error("[v0] Error during logout:", error)
    }
  }

  return {
    isAuthenticated,
    isLoading,
    user,
    logout,
  }
}
