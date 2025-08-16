"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Settings, Save } from "lucide-react"

interface ExportSettingsProps {
  onSave: (settings: ExportSettings) => void
}

export interface ExportSettings {
  doctorName: string
  clinicName: string
  address: string
  phone: string
  email: string
  includeLogo: boolean
  logoUrl?: string
  watermark: boolean
  customFooter: string
}

export function ExportSettings({ onSave }: ExportSettingsProps) {
  const [settings, setSettings] = useState<ExportSettings>({
    doctorName: "Dr. [Doctor Name]",
    clinicName: "[Clinic Name]",
    address: "[Address]",
    phone: "[Phone]",
    email: "[Email]",
    includeLogo: false,
    watermark: false,
    customFooter: "This prescription is valid for 30 days from the date of issue.",
  })

  const handleSave = () => {
    // Save to localStorage for persistence
    localStorage.setItem("prescriptionExportSettings", JSON.stringify(settings))
    onSave(settings)
  }

  const handleChange = (field: keyof ExportSettings, value: string | boolean) => {
    setSettings((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings className="w-5 h-5" />
          Export Settings
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Doctor Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Doctor & Clinic Information</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="doctorName">Doctor Name</Label>
              <Input
                id="doctorName"
                value={settings.doctorName}
                onChange={(e) => handleChange("doctorName", e.target.value)}
                placeholder="Dr. John Smith"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="clinicName">Clinic Name</Label>
              <Input
                id="clinicName"
                value={settings.clinicName}
                onChange={(e) => handleChange("clinicName", e.target.value)}
                placeholder="Medical Center"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              value={settings.address}
              onChange={(e) => handleChange("address", e.target.value)}
              placeholder="123 Medical Street, City, Country"
              rows={2}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={settings.phone}
                onChange={(e) => handleChange("phone", e.target.value)}
                placeholder="+1 (555) 123-4567"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={settings.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="doctor@clinic.com"
              />
            </div>
          </div>
        </div>

        {/* Export Options */}
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Export Options</h3>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Include Logo</Label>
              <p className="text-sm text-slate-600">Add clinic logo to prescriptions</p>
            </div>
            <Switch
              checked={settings.includeLogo}
              onCheckedChange={(checked) => handleChange("includeLogo", checked)}
            />
          </div>

          {settings.includeLogo && (
            <div className="space-y-2">
              <Label htmlFor="logoUrl">Logo URL</Label>
              <Input
                id="logoUrl"
                value={settings.logoUrl || ""}
                onChange={(e) => handleChange("logoUrl", e.target.value)}
                placeholder="https://example.com/logo.png"
              />
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Watermark</Label>
              <p className="text-sm text-slate-600">Add watermark to prevent forgery</p>
            </div>
            <Switch checked={settings.watermark} onCheckedChange={(checked) => handleChange("watermark", checked)} />
          </div>
        </div>

        {/* Custom Footer */}
        <div className="space-y-2">
          <Label htmlFor="customFooter">Custom Footer Text</Label>
          <Textarea
            id="customFooter"
            value={settings.customFooter}
            onChange={(e) => handleChange("customFooter", e.target.value)}
            placeholder="Custom footer message for prescriptions"
            rows={2}
          />
        </div>

        {/* Save Button */}
        <Button onClick={handleSave} className="w-full flex items-center gap-2">
          <Save className="w-4 h-4" />
          Save Settings
        </Button>
      </CardContent>
    </Card>
  )
}
