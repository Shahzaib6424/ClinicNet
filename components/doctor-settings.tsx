"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useDoctorSettings } from "@/hooks/use-doctor-settings"
import { Upload, Save, User, Building, ImageIcon, FileText, Plus, Trash2 } from "lucide-react"

type ConsultationFee = {
  id: string
  name: string
  price: number
  isDefault: boolean
}

export function DoctorSettings() {
  const { doctorSettings, updateDoctorSettings } = useDoctorSettings()
  const [formData, setFormData] = useState({
    clinicName: doctorSettings?.clinicName || "MedScript Pro",
    doctorName: doctorSettings?.doctorName || "",
    doctorTitle: doctorSettings?.doctorTitle || "",
    doctorInfo: doctorSettings?.doctorInfo || "",
    clinicAddress: doctorSettings?.clinicAddress || "",
    clinicPhone: doctorSettings?.clinicPhone || "",
    clinicEmail: doctorSettings?.clinicEmail || "",
    includeWatermark: doctorSettings?.includeWatermark ?? false,
    customFooter: doctorSettings?.customFooter || "This prescription is valid for 30 days from the date of issue.",
    clinicLogo: doctorSettings?.clinicLogo || "",
    doctorPhoto: doctorSettings?.doctorPhoto || "",
    showProfile: doctorSettings?.showProfile ?? true,
    doctorCardPosition: doctorSettings?.doctorCardPosition || "below", // "above" or "below"
    logoSize: doctorSettings?.logoSize || 48,
    clinicNameSize: doctorSettings?.clinicNameSize || 24,
    headerSubtitle: doctorSettings?.headerSubtitle || "Welcome to Your Prescription Hub",
    headerDescription: doctorSettings?.headerDescription || "Stay on track with your medications effortlessly",
    subtitleSize: doctorSettings?.subtitleSize || 20,
    descriptionSize: doctorSettings?.descriptionSize || 16,
    clinicNameBold: doctorSettings?.clinicNameBold ?? true,
    clinicNameItalic: doctorSettings?.clinicNameItalic ?? false,
    subtitleBold: doctorSettings?.subtitleBold ?? true,
    subtitleItalic: doctorSettings?.subtitleItalic ?? false,
    descriptionBold: doctorSettings?.descriptionBold ?? false,
    descriptionItalic: doctorSettings?.descriptionItalic ?? false,
    headerSpacing: doctorSettings?.headerSpacing || 16,
    subtitleSpacing: doctorSettings?.subtitleSpacing || 8,
    consultationFees: doctorSettings?.consultationFees || [
      { id: "1", name: "General Consultation", price: 1000, isDefault: true },
    ],
    currency: doctorSettings?.currency || "PKR",
    allowFreeConsultation: doctorSettings?.allowFreeConsultation ?? true,
    showLogoBox: doctorSettings?.showLogoBox ?? true,
    prescriptionPad: doctorSettings?.prescriptionPad || "",
  })
  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState("")

  useEffect(() => {
    if (doctorSettings) {
      setFormData({
        clinicName: doctorSettings.clinicName || "MedScript Pro",
        doctorName: doctorSettings.doctorName || "",
        doctorTitle: doctorSettings.doctorTitle || "",
        doctorInfo: doctorSettings.doctorInfo || "",
        clinicAddress: doctorSettings.clinicAddress || "",
        clinicPhone: doctorSettings.clinicPhone || "",
        clinicEmail: doctorSettings.clinicEmail || "",
        includeWatermark: doctorSettings.includeWatermark ?? false,
        customFooter: doctorSettings.customFooter || "This prescription is valid for 30 days from the date of issue.",
        clinicLogo: doctorSettings.clinicLogo || "",
        doctorPhoto: doctorSettings.doctorPhoto || "",
        showProfile: doctorSettings.showProfile ?? true,
        doctorCardPosition: doctorSettings.doctorCardPosition || "below",
        logoSize: doctorSettings.logoSize || 48,
        clinicNameSize: doctorSettings.clinicNameSize || 24,
        headerSubtitle: doctorSettings.headerSubtitle || "Welcome to Your Prescription Hub",
        headerDescription: doctorSettings.headerDescription || "Stay on track with your medications effortlessly",
        subtitleSize: doctorSettings.subtitleSize || 20,
        descriptionSize: doctorSettings.descriptionSize || 16,
        clinicNameBold: doctorSettings.clinicNameBold ?? true,
        clinicNameItalic: doctorSettings.clinicNameItalic ?? false,
        subtitleBold: doctorSettings.subtitleBold ?? true,
        subtitleItalic: doctorSettings.subtitleItalic ?? false,
        descriptionBold: doctorSettings.descriptionBold ?? false,
        descriptionItalic: doctorSettings.descriptionItalic ?? false,
        headerSpacing: doctorSettings.headerSpacing || 16,
        subtitleSpacing: doctorSettings.subtitleSpacing || 8,
        consultationFees: doctorSettings.consultationFees || [
          { id: "1", name: "General Consultation", price: 1000, isDefault: true },
        ],
        currency: doctorSettings.currency || "PKR",
        allowFreeConsultation: doctorSettings.allowFreeConsultation ?? true,
        showLogoBox: doctorSettings.showLogoBox ?? true,
        prescriptionPad: doctorSettings.prescriptionPad || "",
      })
    }
  }, [doctorSettings])

  const handleSave = async () => {
    setIsSaving(true)
    setSaveMessage("")

    try {
      await updateDoctorSettings(formData)
      setSaveMessage("Settings saved successfully!")

      window.dispatchEvent(
        new CustomEvent("doctorSettingsUpdated", {
          detail: formData,
        }),
      )

      setTimeout(() => setSaveMessage(""), 3000)
    } catch (error) {
      setSaveMessage("Error saving settings. Please try again.")
      setTimeout(() => setSaveMessage(""), 3000)
    } finally {
      setIsSaving(false)
    }
  }

  const handleImageUpload = (field: "clinicLogo" | "doctorPhoto") => (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        // 5MB limit
        setSaveMessage("Image size should be less than 5MB")
        setTimeout(() => setSaveMessage(""), 3000)
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setFormData((prev) => ({
          ...prev,
          [field]: result,
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const handlePrescriptionPadUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        // 10MB limit for prescription pads
        setSaveMessage("File size should be less than 10MB")
        setTimeout(() => setSaveMessage(""), 3000)
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const result = e.target?.result as string
        setFormData((prev) => ({
          ...prev,
          prescriptionPad: result,
        }))
      }
      reader.readAsDataURL(file)
    }
  }

  const addConsultationFee = () => {
    const newFee = {
      id: Date.now().toString(),
      name: "",
      price: 0,
      isDefault: false,
    }
    setFormData((prev) => ({
      ...prev,
      consultationFees: [...prev.consultationFees, newFee],
    }))
  }

  const removeConsultationFee = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      consultationFees: prev.consultationFees.filter((fee) => fee.id !== id),
    }))
  }

  const updateConsultationFee = (id: string, field: keyof ConsultationFee, value: string | number | boolean) => {
    setFormData((prev) => ({
      ...prev,
      consultationFees: prev.consultationFees.map((fee) => (fee.id === id ? { ...fee, [field]: value } : fee)),
    }))
  }

  const setDefaultConsultationFee = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      consultationFees: prev.consultationFees.map((fee) => ({
        ...fee,
        isDefault: fee.id === id,
      })),
    }))
  }

  return (
    <div className="space-y-6">
      <div className="stunning-card slide-up">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl font-heading text-violet-800">
            <User className="w-8 h-8" />
            Doctor Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-8">
          {saveMessage && (
            <div
              className={`p-4 rounded-lg ${saveMessage.includes("Error") ? "bg-red-50 text-red-700 border border-red-200" : "bg-green-50 text-green-700 border border-green-200"}`}
            >
              {saveMessage}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Navigation Tabs */}
            <div className="lg:col-span-1">
              <div className="sticky top-4 space-y-2">
                <div className="p-3 stunning-glass rounded-xl border border-violet-200">
                  <h3 className="font-semibold text-violet-800 mb-3">Settings Sections</h3>
                  <nav className="space-y-1">
                    <a href="#clinic-info" className="block p-2 text-sm rounded-lg hover:bg-violet-100 text-violet-700">
                      <Building className="w-4 h-4 inline mr-2" />
                      Clinic Information
                    </a>
                    <a
                      href="#header-styling"
                      className="block p-2 text-sm rounded-lg hover:bg-violet-100 text-violet-700"
                    >
                      <FileText className="w-4 h-4 inline mr-2" />
                      Header Styling
                    </a>
                    <a
                      href="#doctor-profile"
                      className="block p-2 text-sm rounded-lg hover:bg-violet-100 text-violet-700"
                    >
                      <User className="w-4 h-4 inline mr-2" />
                      Doctor Profile
                    </a>
                    <a
                      href="#export-settings"
                      className="block p-2 text-sm rounded-lg hover:bg-violet-100 text-violet-700"
                    >
                      <FileText className="w-4 h-4 inline mr-2" />
                      Export Settings
                    </a>
                    <a
                      href="#consultation-fee"
                      className="block p-2 text-sm rounded-lg hover:bg-violet-100 text-violet-700"
                    >
                      <FileText className="w-4 h-4 inline mr-2" />
                      Consultation Fee
                    </a>
                  </nav>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3 space-y-8">
              {/* Clinic Information Section */}
              <section id="clinic-info" className="p-6 stunning-glass rounded-2xl border border-violet-200">
                <h3 className="text-xl font-semibold text-violet-700 flex items-center gap-2 mb-6">
                  <Building className="w-6 h-6" />
                  Clinic Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Logo Section with Enhanced Controls */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="clinicName" className="text-base font-semibold">
                        Clinic Name
                      </Label>
                      <Input
                        id="clinicName"
                        value={formData.clinicName}
                        onChange={(e) => setFormData((prev) => ({ ...prev, clinicName: e.target.value }))}
                        className="stunning-input"
                        placeholder="Enter clinic name"
                      />
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="clinicLogo" className="text-base font-semibold">
                        Clinic Logo
                      </Label>
                      <div className="flex items-center gap-4">
                        <Input
                          id="clinicLogo"
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload("clinicLogo")}
                          className="stunning-input"
                        />
                        <Button variant="outline" className="stunning-nav-item bg-transparent">
                          <Upload className="w-4 h-4" />
                        </Button>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-violet-100">
                        <div>
                          <Label htmlFor="showLogoBox" className="text-base font-semibold">
                            Show Logo with Box
                          </Label>
                          <p className="text-sm text-gray-600 mt-1">Display logo with decorative border box</p>
                        </div>
                        <Switch
                          id="showLogoBox"
                          checked={formData.showLogoBox}
                          onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, showLogoBox: checked }))}
                        />
                      </div>

                      {formData.clinicLogo && (
                        <div className="space-y-3">
                          <div
                            className={`flex items-center justify-center p-4 bg-white rounded-xl ${
                              formData.showLogoBox ? "border-2 border-dashed border-violet-300" : "border-none"
                            }`}
                            style={{
                              width: `${Math.max(formData.logoSize + (formData.showLogoBox ? 32 : 0), 80)}px`,
                              height: `${Math.max(formData.logoSize + (formData.showLogoBox ? 32 : 0), 80)}px`,
                            }}
                          >
                            <img
                              src={formData.clinicLogo || "/placeholder.svg"}
                              alt="Clinic Logo"
                              className="object-contain rounded-lg"
                              style={{
                                width: `${formData.logoSize}px`,
                                height: `${formData.logoSize}px`,
                                maxWidth: "100%",
                                maxHeight: "100%",
                              }}
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="logoSize" className="text-sm font-medium text-gray-600">
                              Logo Size: {formData.logoSize}px
                            </Label>
                            <input
                              id="logoSize"
                              type="range"
                              min="24"
                              max="128"
                              value={formData.logoSize}
                              onChange={(e) =>
                                setFormData((prev) => ({ ...prev, logoSize: Number.parseInt(e.target.value) }))
                              }
                              className="w-full h-2 bg-violet-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between text-xs text-gray-500">
                              <span>24px</span>
                              <span>64px</span>
                              <span>128px</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="clinicAddress" className="text-base font-semibold">
                        Clinic Address
                      </Label>
                      <Textarea
                        id="clinicAddress"
                        value={formData.clinicAddress}
                        onChange={(e) => setFormData((prev) => ({ ...prev, clinicAddress: e.target.value }))}
                        className="stunning-input"
                        placeholder="123 Medical Street, City, Country"
                        rows={3}
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="clinicPhone" className="text-base font-semibold">
                          Phone Number
                        </Label>
                        <Input
                          id="clinicPhone"
                          value={formData.clinicPhone}
                          onChange={(e) => setFormData((prev) => ({ ...prev, clinicPhone: e.target.value }))}
                          className="stunning-input"
                          placeholder="+92 300 1234567"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="clinicEmail" className="text-base font-semibold">
                          Email Address
                        </Label>
                        <Input
                          id="clinicEmail"
                          type="email"
                          value={formData.clinicEmail}
                          onChange={(e) => setFormData((prev) => ({ ...prev, clinicEmail: e.target.value }))}
                          className="stunning-input"
                          placeholder="doctor@clinic.com"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              {/* Header Styling Section */}
              <section id="header-styling" className="p-6 stunning-glass rounded-2xl border border-violet-200">
                <h3 className="text-xl font-semibold text-violet-700 flex items-center gap-2 mb-6">
                  <FileText className="w-6 h-6" />
                  Header Text Styling
                </h3>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Clinic Name Styling */}
                  <div className="p-4 bg-white rounded-xl border border-violet-100">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Clinic Name</h4>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="clinicNameSize" className="text-sm font-medium text-gray-600">
                          Size: {formData.clinicNameSize}px
                        </Label>
                        <input
                          id="clinicNameSize"
                          type="range"
                          min="16"
                          max="48"
                          value={formData.clinicNameSize}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, clinicNameSize: Number.parseInt(e.target.value) }))
                          }
                          className="w-full h-2 bg-violet-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="headerSpacing" className="text-sm font-medium text-gray-600">
                          Bottom Spacing: {formData.headerSpacing}px
                        </Label>
                        <input
                          id="headerSpacing"
                          type="range"
                          min="8"
                          max="32"
                          value={formData.headerSpacing}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, headerSpacing: Number.parseInt(e.target.value) }))
                          }
                          className="w-full h-2 bg-violet-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      <div className="flex gap-4">
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="clinicNameBold"
                            checked={formData.clinicNameBold}
                            onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, clinicNameBold: checked }))}
                          />
                          <Label htmlFor="clinicNameBold" className="text-sm font-medium">
                            Bold
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="clinicNameItalic"
                            checked={formData.clinicNameItalic}
                            onCheckedChange={(checked) =>
                              setFormData((prev) => ({ ...prev, clinicNameItalic: checked }))
                            }
                          />
                          <Label htmlFor="clinicNameItalic" className="text-sm font-medium">
                            Italic
                          </Label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Subtitle Styling */}
                  <div className="p-4 bg-white rounded-xl border border-violet-100">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Subtitle</h4>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="headerSubtitle" className="text-sm font-medium">
                          Subtitle Text
                        </Label>
                        <Input
                          id="headerSubtitle"
                          value={formData.headerSubtitle}
                          onChange={(e) => setFormData((prev) => ({ ...prev, headerSubtitle: e.target.value }))}
                          className="stunning-input"
                          placeholder="Welcome to Your Prescription Hub"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="subtitleSize" className="text-sm font-medium text-gray-600">
                          Size: {formData.subtitleSize}px
                        </Label>
                        <input
                          id="subtitleSize"
                          type="range"
                          min="14"
                          max="32"
                          value={formData.subtitleSize}
                          onChange={(e) =>
                            setFormData((prev) => ({ ...prev, subtitleSize: Number.parseInt(e.target.value) }))
                          }
                          className="w-full h-2 bg-violet-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      <div className="flex gap-4">
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="subtitleBold"
                            checked={formData.subtitleBold}
                            onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, subtitleBold: checked }))}
                          />
                          <Label htmlFor="subtitleBold" className="text-sm font-medium">
                            Bold
                          </Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Switch
                            id="subtitleItalic"
                            checked={formData.subtitleItalic}
                            onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, subtitleItalic: checked }))}
                          />
                          <Label htmlFor="subtitleItalic" className="text-sm font-medium">
                            Italic
                          </Label>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Description Styling */}
                  <div className="lg:col-span-2 p-4 bg-white rounded-xl border border-violet-100">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Description</h4>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="headerDescription" className="text-sm font-medium">
                          Description Text
                        </Label>
                        <Input
                          id="headerDescription"
                          value={formData.headerDescription}
                          onChange={(e) => setFormData((prev) => ({ ...prev, headerDescription: e.target.value }))}
                          className="stunning-input"
                          placeholder="Stay on track with your medications effortlessly"
                        />
                      </div>

                      <div className="grid grid-cols-3 gap-4 max-w-md">
                        <div className="space-y-2">
                          <Label htmlFor="descriptionSize" className="text-sm font-medium text-gray-600">
                            Size: {formData.descriptionSize}px
                          </Label>
                          <input
                            id="descriptionSize"
                            type="range"
                            min="12"
                            max="24"
                            value={formData.descriptionSize}
                            onChange={(e) =>
                              setFormData((prev) => ({
                                ...prev,
                                descriptionSize: Number.parseInt(e.target.value) || 0,
                              }))
                            }
                            className="w-full h-2 bg-violet-200 rounded-lg appearance-none cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center space-x-2">
                          <Switch
                            id="descriptionBold"
                            checked={formData.descriptionBold}
                            onCheckedChange={(checked) =>
                              setFormData((prev) => ({ ...prev, descriptionBold: checked }))
                            }
                          />
                          <Label htmlFor="descriptionBold" className="text-sm font-medium">
                            Bold
                          </Label>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Switch
                            id="descriptionItalic"
                            checked={formData.descriptionItalic}
                            onCheckedChange={(checked) =>
                              setFormData((prev) => ({ ...prev, descriptionItalic: checked }))
                            }
                          />
                          <Label htmlFor="descriptionItalic" className="text-sm font-medium">
                            Italic
                          </Label>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Live Preview */}
                <div className="mt-6 p-6 bg-gradient-to-br from-violet-500 to-purple-600 rounded-2xl text-white">
                  <h4 className="text-lg font-semibold mb-4 text-violet-100">Live Preview</h4>
                  <div className="space-y-2">
                    <h1
                      className={`font-heading tracking-tight ${formData.clinicNameBold ? "font-bold" : "font-normal"} ${formData.clinicNameItalic ? "italic" : ""}`}
                      style={{
                        fontSize: `${formData.clinicNameSize}px`,
                        marginBottom: `${formData.headerSpacing}px`,
                      }}
                    >
                      {formData.clinicName}
                    </h1>
                    <p
                      className={`text-violet-100 ${formData.subtitleBold ? "font-semibold" : "font-normal"} ${formData.subtitleItalic ? "italic" : ""}`}
                      style={{
                        fontSize: `${formData.subtitleSize}px`,
                        marginBottom: `${formData.subtitleSpacing}px`,
                      }}
                    >
                      {formData.headerSubtitle}
                    </p>
                    <p
                      className={`text-violet-200 ${formData.descriptionBold ? "font-semibold" : "font-normal"} ${formData.descriptionItalic ? "italic" : ""}`}
                      style={{ fontSize: `${formData.descriptionSize}px` }}
                    >
                      {formData.headerDescription}
                    </p>
                  </div>
                </div>
              </section>

              {/* Doctor Profile Section */}
              <section id="doctor-profile" className="p-6 stunning-glass rounded-2xl border border-violet-200">
                <h3 className="text-xl font-semibold text-violet-700 flex items-center gap-2 mb-6">
                  <User className="w-6 h-6" />
                  Doctor Profile
                </h3>

                <div className="space-y-6">
                  <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-violet-100">
                    <div>
                      <Label htmlFor="showProfile" className="text-base font-semibold">
                        Show Doctor Profile Card
                      </Label>
                      <p className="text-sm text-gray-600 mt-1">Display doctor information on the dashboard</p>
                    </div>
                    <Switch
                      id="showProfile"
                      checked={formData.showProfile}
                      onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, showProfile: checked }))}
                    />
                  </div>

                  {formData.showProfile && (
                    <>
                      <div className="p-4 bg-white rounded-xl border border-violet-100">
                        <div className="space-y-4">
                          <Label className="text-base font-semibold">Doctor Card Position</Label>
                          <p className="text-sm text-gray-600">
                            Choose where to display the doctor profile card relative to statistics
                          </p>
                          <div className="flex gap-4">
                            <Button
                              type="button"
                              variant={formData.doctorCardPosition === "above" ? "default" : "outline"}
                              onClick={() => setFormData((prev) => ({ ...prev, doctorCardPosition: "above" }))}
                              className="stunning-nav-item flex-1"
                            >
                              Above Statistics
                            </Button>
                            <Button
                              type="button"
                              variant={formData.doctorCardPosition === "below" ? "default" : "outline"}
                              onClick={() => setFormData((prev) => ({ ...prev, doctorCardPosition: "below" }))}
                              className="stunning-nav-item flex-1"
                            >
                              Below Statistics
                            </Button>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-4">
                          <div className="space-y-2">
                            <Label htmlFor="doctorName" className="text-base font-semibold">
                              Doctor Name
                            </Label>
                            <Input
                              id="doctorName"
                              value={formData.doctorName}
                              onChange={(e) => setFormData((prev) => ({ ...prev, doctorName: e.target.value }))}
                              className="stunning-input"
                              placeholder="Dr. Muhammad Usman Sheikh"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="doctorTitle" className="text-base font-semibold">
                              Title & Qualifications
                            </Label>
                            <Input
                              id="doctorTitle"
                              value={formData.doctorTitle}
                              onChange={(e) => setFormData((prev) => ({ ...prev, doctorTitle: e.target.value }))}
                              className="stunning-input"
                              placeholder="MBBS, DPH, M.Phil, Dip. Diabetology, CHPE"
                            />
                          </div>

                          <div className="space-y-2">
                            <Label htmlFor="doctorInfo" className="text-base font-semibold">
                              Additional Information
                            </Label>
                            <Textarea
                              id="doctorInfo"
                              value={formData.doctorInfo}
                              onChange={(e) => setFormData((prev) => ({ ...prev, doctorInfo: e.target.value }))}
                              className="stunning-input min-h-[100px]"
                              placeholder="Diabetologist | Family Physician | Preventive Medicine Consultant"
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="doctorPhoto" className="text-base font-semibold">
                            Doctor Photo
                          </Label>
                          <div className="flex items-center gap-4">
                            <Input
                              id="doctorPhoto"
                              type="file"
                              accept="image/*"
                              onChange={handleImageUpload("doctorPhoto")}
                              className="stunning-input"
                            />
                            <Button variant="outline" className="stunning-nav-item bg-transparent">
                              <ImageIcon className="w-4 h-4" />
                            </Button>
                          </div>
                          {formData.doctorPhoto && (
                            <img
                              src={formData.doctorPhoto || "/placeholder.svg"}
                              alt="Doctor Photo"
                              className="w-32 h-32 object-cover rounded-lg border-2 border-violet-200"
                            />
                          )}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </section>

              {/* Export Settings Section */}
              <section id="export-settings" className="p-6 stunning-glass rounded-2xl border border-violet-200">
                <h3 className="text-xl font-semibold text-violet-700 flex items-center gap-2 mb-6">
                  <FileText className="w-6 h-6" />
                  Prescription Export Settings
                </h3>

                <div className="space-y-6">
                  {/* Custom Prescription Pad Section */}
                  <div className="p-4 bg-white rounded-xl border border-violet-100">
                    <h4 className="text-lg font-semibold text-gray-800 mb-4">Custom Prescription Pad</h4>
                    <p className="text-sm text-gray-600 mb-4">
                      Upload your custom prescription pad template (PDF, JPG, PNG) to use as background when printing
                      prescriptions
                    </p>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="prescriptionPad" className="text-base font-semibold">
                          Prescription Pad Template
                        </Label>
                        <div className="flex items-center gap-4">
                          <Input
                            id="prescriptionPad"
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png,.gif,.bmp,.webp"
                            onChange={handlePrescriptionPadUpload}
                            className="stunning-input"
                          />
                          <Button variant="outline" className="stunning-nav-item bg-transparent">
                            <Upload className="w-4 h-4" />
                          </Button>
                        </div>
                        <p className="text-xs text-gray-500">
                          Supported formats: PDF, JPG, PNG, GIF, BMP, WebP (Max size: 10MB)
                        </p>
                      </div>

                      {formData.prescriptionPad && (
                        <div className="space-y-3">
                          <div className="p-4 bg-gray-50 rounded-xl border border-gray-200">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <FileText className="w-8 h-8 text-violet-600" />
                                <div>
                                  <p className="font-semibold text-gray-800">Prescription Pad Uploaded</p>
                                  <p className="text-sm text-gray-600">Template ready for prescription printing</p>
                                </div>
                              </div>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setFormData((prev) => ({ ...prev, prescriptionPad: "" }))}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>

                          {/* Preview for image files */}
                          {formData.prescriptionPad.startsWith("data:image/") && (
                            <div className="max-w-md">
                              <p className="text-sm font-medium text-gray-700 mb-2">Preview:</p>
                              <img
                                src={formData.prescriptionPad || "/placeholder.svg"}
                                alt="Prescription Pad Preview"
                                className="w-full h-auto max-h-64 object-contain rounded-lg border border-gray-200"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-violet-100">
                    <div>
                      <Label htmlFor="includeWatermark" className="text-base font-semibold">
                        Include Watermark
                      </Label>
                      <p className="text-sm text-gray-600 mt-1">Add watermark to prescriptions to prevent forgery</p>
                    </div>
                    <Switch
                      id="includeWatermark"
                      checked={formData.includeWatermark}
                      onCheckedChange={(checked) => setFormData((prev) => ({ ...prev, includeWatermark: checked }))}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="customFooter" className="text-base font-semibold">
                      Custom Footer Text
                    </Label>
                    <Textarea
                      id="customFooter"
                      value={formData.customFooter}
                      onChange={(e) => setFormData((prev) => ({ ...prev, customFooter: e.target.value }))}
                      className="stunning-input"
                      placeholder="Custom footer message for prescriptions"
                      rows={3}
                    />
                  </div>
                </div>
              </section>

              {/* Consultation Fee Section */}
              <section id="consultation-fee" className="p-6 stunning-glass rounded-2xl border border-violet-200">
                <h3 className="text-xl font-semibold text-violet-700 flex items-center gap-2 mb-6">
                  <FileText className="w-6 h-6" />
                  Consultation Fee Settings
                </h3>

                <div className="space-y-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label className="text-base font-semibold">Consultation Types</Label>
                        <p className="text-sm text-gray-600">
                          Add different consultation types with their respective fees
                        </p>
                      </div>
                      <Button
                        type="button"
                        onClick={addConsultationFee}
                        className="stunning-nav-item bg-violet-600 hover:bg-violet-700 text-white"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Add Fee Type
                      </Button>
                    </div>

                    <div className="space-y-4">
                      {formData.consultationFees.map((fee, index) => (
                        <div key={fee.id} className="p-4 bg-white rounded-xl border border-violet-100">
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Consultation Type</Label>
                              <Input
                                value={fee.name}
                                onChange={(e) => updateConsultationFee(fee.id, "name", e.target.value)}
                                className="stunning-input"
                                placeholder="e.g., General Consultation"
                              />
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Fee Amount</Label>
                              <div className="flex items-center gap-2">
                                <span className="text-sm font-semibold text-gray-700">{formData.currency}</span>
                                <Input
                                  type="number"
                                  value={fee.price}
                                  onChange={(e) =>
                                    updateConsultationFee(fee.id, "price", Number.parseInt(e.target.value) || 0)
                                  }
                                  className="stunning-input"
                                  placeholder="1000"
                                  min="0"
                                />
                              </div>
                            </div>

                            <div className="space-y-2">
                              <Label className="text-sm font-medium">Default</Label>
                              <div className="flex items-center space-x-2">
                                <Switch
                                  checked={fee.isDefault || false}
                                  onCheckedChange={() => setDefaultConsultationFee(fee.id)}
                                />
                                <span className="text-sm text-gray-600">
                                  {fee.isDefault ? "Default" : "Set as default"}
                                </span>
                              </div>
                            </div>

                            <div className="flex justify-end">
                              {formData.consultationFees.length > 1 && (
                                <Button
                                  type="button"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => removeConsultationFee(fee.id)}
                                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="currency" className="text-base font-semibold">
                        Currency
                      </Label>
                      <select
                        id="currency"
                        value={formData.currency}
                        onChange={(e) => setFormData((prev) => ({ ...prev, currency: e.target.value }))}
                        className="stunning-input"
                      >
                        <option value="PKR">PKR - Pakistani Rupee</option>
                        <option value="USD">USD - US Dollar</option>
                        <option value="EUR">EUR - Euro</option>
                        <option value="GBP">GBP - British Pound</option>
                      </select>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-white rounded-xl border border-violet-100">
                      <div>
                        <Label htmlFor="allowFreeConsultation" className="text-base font-semibold">
                          Allow Free Consultation
                        </Label>
                        <p className="text-sm text-gray-600 mt-1">Enable option to mark consultations as free</p>
                      </div>
                      <Switch
                        id="allowFreeConsultation"
                        checked={formData.allowFreeConsultation}
                        onCheckedChange={(checked) =>
                          setFormData((prev) => ({ ...prev, allowFreeConsultation: checked }))
                        }
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                    <h4 className="text-lg font-semibold text-green-800 mb-3">Fee Preview</h4>
                    <div className="space-y-2">
                      {formData.consultationFees.map((fee) => (
                        <div key={fee.id} className="flex justify-between items-center">
                          <span className="text-green-700 font-medium">
                            {fee.name || "Unnamed Consultation"}
                            {fee.isDefault && (
                              <span className="text-xs bg-green-200 text-green-800 px-2 py-1 rounded-full ml-2">
                                Default
                              </span>
                            )}
                          </span>
                          <span className="text-green-700 font-bold">
                            {formData.currency} {fee.price.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="text-sm text-green-600 mt-2">
                      These fees will be available in today's visits and prescription records
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>

          <div className="flex justify-end pt-6 border-t border-violet-200">
            <Button onClick={handleSave} disabled={isSaving} className="stunning-button px-8 py-3">
              <Save className="w-5 h-5 mr-2" />
              {isSaving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </CardContent>
      </div>
    </div>
  )
}
