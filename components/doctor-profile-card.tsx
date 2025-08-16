"use client"

import { CardContent } from "@/components/ui/card"
import { User, Stethoscope } from "lucide-react"

interface DoctorSettings {
  doctorName?: string
  doctorTitle?: string
  doctorInfo?: string
  doctorPhoto?: string
  clinicName?: string
  clinicLogo?: string
}

interface DoctorProfileCardProps {
  doctorSettings: DoctorSettings
}

export function DoctorProfileCard({ doctorSettings }: DoctorProfileCardProps) {
  return (
    <div className="stunning-glass text-white slide-in-up shimmer">
      <CardContent className="p-8">
        <div className="flex items-center gap-6">
          <div className="relative">
            {doctorSettings.doctorPhoto ? (
              <img
                src={doctorSettings.doctorPhoto || "/placeholder.svg"}
                alt="Doctor"
                className="w-24 h-24 rounded-full object-cover border-4 border-white/30"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-gradient-to-br from-white/30 to-white/10 flex items-center justify-center border-4 border-white/30">
                <User className="w-12 h-12 text-white" />
              </div>
            )}
            <div className="absolute -bottom-2 -right-2 p-2 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full">
              <Stethoscope className="w-4 h-4 text-white" />
            </div>
          </div>

          <div className="flex-1">
            <h3 className="text-2xl font-heading font-bold text-white mb-2">
              {doctorSettings.doctorName || "Doctor Name"}
            </h3>
            {doctorSettings.doctorTitle && (
              <p className="text-violet-100 text-lg font-semibold mb-2">{doctorSettings.doctorTitle}</p>
            )}
            {doctorSettings.doctorInfo && <p className="text-violet-200 text-base">{doctorSettings.doctorInfo}</p>}
          </div>
        </div>
      </CardContent>
    </div>
  )
}
