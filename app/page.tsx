"use client"

import { PatientDashboard } from "@/components/patient-dashboard"
import LoginPage from "@/components/login-page"
import { useAuth } from "@/hooks/use-auth"

export default function HomePage() {
  const { isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-violet-50 via-white to-violet-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading MedScript Pro...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={() => window.location.reload()} />
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-violet-100">
      <PatientDashboard />
    </main>
  )
}
