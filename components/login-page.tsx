"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Stethoscope, Eye, EyeOff, Heart, Activity, Plus, UserCheck, Users } from "lucide-react"
import pb from "@/lib/pocketbase"

interface LoginPageProps {
  onLoginSuccess: () => void
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    console.log("[v0] Login attempt started")
    console.log("[v0] PocketBase URL:", process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8090")
    console.log("[v0] Email:", email)

    try {
      // Check if PocketBase is accessible
      console.log("[v0] Testing PocketBase connection...")
      await pb.health.check()
      console.log("[v0] PocketBase connection successful")

      // Check if users collection exists
      console.log("[v0] Checking users collection...")
      try {
        await pb.collection("users").getList(1, 1)
        console.log("[v0] Users collection exists")
      } catch (collectionError: any) {
        console.error("[v0] Users collection error:", collectionError)
        if (collectionError.status === 404) {
          setError("Users collection not found. Please create the 'users' collection in PocketBase admin panel.")
          return
        }
      }

      // Attempt authentication
      console.log("[v0] Attempting authentication...")
      const authData = await pb.collection("users").authWithPassword(email, password)
      console.log("[v0] Authentication successful:", authData)

      onLoginSuccess()
    } catch (error: any) {
      console.error("[v0] Login error details:", error)
      console.error("[v0] Error status:", error?.status)
      console.error("[v0] Error message:", error?.message)
      console.error("[v0] Error data:", error?.data)

      let errorMessage = "Failed to authenticate."

      if (error?.status === 0 || error?.message?.includes("fetch")) {
        errorMessage =
          "Cannot connect to PocketBase server. Please ensure PocketBase is running on http://127.0.0.1:8090"
      } else if (error?.status === 400) {
        errorMessage = "Invalid email or password. Please check your credentials."
      } else if (error?.status === 404) {
        errorMessage = "User not found. Please check your email address or create an account in PocketBase."
      } else if (error?.message) {
        errorMessage = error.message
      }

      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Left Side - Clean Medical Illustration */}
      <div className="w-full md:w-1/2 bg-gradient-to-br from-violet-50 via-white to-purple-50 flex items-center justify-center p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-10 left-10 w-20 h-20 bg-violet-100 rounded-full opacity-50"></div>
        <div className="absolute bottom-10 right-10 w-24 h-24 bg-purple-100 rounded-full opacity-30"></div>
        <div className="absolute top-1/2 right-5 w-16 h-16 bg-violet-200 rounded-full opacity-40"></div>

        <div className="relative z-10 text-center max-w-md">
          <div className="mb-8 relative">
            {/* Medical Team - Clean Professional Style */}
            <div className="flex items-center justify-center space-x-4 mb-6">
              {/* Doctor 1 */}
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <Stethoscope className="w-6 h-6 text-blue-600" />
                </div>
              </div>

              {/* Medical Heart Center */}
              <div className="w-24 h-24 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center shadow-xl">
                <Heart className="w-10 h-10 text-white fill-current" />
              </div>

              {/* Doctor 2 */}
              <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-teal-600 rounded-full flex items-center justify-center shadow-lg">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center">
                  <Users className="w-6 h-6 text-teal-600" />
                </div>
              </div>
            </div>

            {/* Floating Medical Icons */}
            <div className="absolute -top-2 left-8 w-8 h-8 bg-violet-500 rounded-full flex items-center justify-center shadow-lg animate-bounce">
              <Plus className="w-4 h-4 text-white" />
            </div>
            <div
              className="absolute -top-2 right-8 w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center shadow-lg animate-bounce"
              style={{ animationDelay: "0.5s" }}
            >
              <Activity className="w-4 h-4 text-white" />
            </div>
            <div
              className="absolute bottom-0 left-12 w-8 h-8 bg-violet-600 rounded-full flex items-center justify-center shadow-lg animate-bounce"
              style={{ animationDelay: "1s" }}
            >
              <UserCheck className="w-4 h-4 text-white" />
            </div>
          </div>

          {/* Welcome Text */}
          <div className="space-y-4">
            <h1 className="text-3xl md:text-4xl font-bold text-violet-800 mb-2">Welcome Back Doctor!</h1>
            <p className="text-base md:text-lg text-violet-600">
              Let's get you logged in to manage your patients and prescriptions
            </p>
          </div>
        </div>
      </div>

      {/* Right Side - Clean Login Form */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6 md:p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Clean White Card */}
          <Card className="bg-white border-0 shadow-2xl rounded-3xl">
            <CardHeader className="space-y-2 pb-6 text-center">
              <div className="flex items-center justify-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-purple-700 rounded-xl flex items-center justify-center shadow-lg">
                  <Stethoscope className="w-6 h-6 text-white" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">MedScript Pro</CardTitle>
              <CardDescription className="text-gray-600">Enter your credentials to continue</CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              <form onSubmit={handleLogin} className="space-y-6">
                {error && (
                  <Alert className="border-red-200 bg-red-50 rounded-xl">
                    <AlertDescription className="text-red-800">{error}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium text-gray-700">
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-12 text-base border-gray-200 focus:border-violet-500 focus:ring-violet-500 rounded-xl bg-gray-50 focus:bg-white transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-sm font-medium text-gray-700">
                    Password
                  </Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="h-12 text-base pr-12 border-gray-200 focus:border-violet-500 focus:ring-violet-500 rounded-xl bg-gray-50 focus:bg-white transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-violet-600 transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full h-12 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Signing In...
                    </div>
                  ) : (
                    "Login"
                  )}
                </Button>
              </form>

              <div className="pt-4 text-center border-t border-gray-100">
                <p className="text-xs text-gray-500">Secure medical data management</p>
              </div>
            </CardContent>
          </Card>

          <div className="mt-6 text-center">
            <p className="text-xs text-gray-400">Crafted by M Shahzaib Farooq - Web Developer</p>
          </div>
        </div>
      </div>
    </div>
  )
}
