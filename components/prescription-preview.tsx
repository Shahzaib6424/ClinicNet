"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { usePrescriptionStorage } from "@/hooks/use-prescription-storage"
import { usePatientStorage } from "@/hooks/use-patient-storage"
import { useExport } from "@/hooks/use-export"
import type { Prescription } from "@/types/prescription"
import { ArrowLeft, User, Calendar, FileText, Pill, PrinterIcon as Print, ImageIcon, FileDown } from "lucide-react"

interface PrescriptionPreviewProps {
  prescriptionId: string
  onBack: () => void
}

export function PrescriptionPreview({ prescriptionId, onBack }: PrescriptionPreviewProps) {
  const { getPrescription } = usePrescriptionStorage()
  const { patients } = usePatientStorage()
  const { exportAsPDF, exportAsImage, printPage, generateFilename } = useExport()
  const [prescription, setPrescription] = useState<Prescription | null>(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState<string | null>(null)
  const [overlayMode, setOverlayMode] = useState(false)
  const [printOverlayMode, setPrintOverlayMode] = useState(false)

  useEffect(() => {
    const loadPrescription = async () => {
      try {
        const prescriptionData = await getPrescription(prescriptionId)
        if (prescriptionData) {
          const patient = patients.find((p) => p.id === prescriptionData.patientId)
          if (patient) {
            prescriptionData.patientAge = patient.age.toString()
            prescriptionData.patientGender = patient.gender
          }
        }
        setPrescription(prescriptionData)
      } catch (error) {
        console.error("Error loading prescription:", error)
      } finally {
        setLoading(false)
      }
    }

    loadPrescription()
  }, [prescriptionId, getPrescription, patients])

  const handlePrint = () => {
    window.print()
  }

  const handleExportPDF = async () => {
    if (!prescription) return

    setExporting("pdf")
    try {
      await exportAsPDF(prescription)
    } catch (error) {
      console.error("Export failed:", error)
      alert("Failed to export PDF. Please try again.")
    } finally {
      setExporting(null)
    }
  }

  const handleExportImage = async () => {
    if (!prescription) return

    setExporting("image")
    try {
      const filename = generateFilename(prescription, "png")
      await exportAsImage("prescription-content", filename)
    } catch (error) {
      console.error("Export failed:", error)
      alert("Failed to export image. Please try again.")
    } finally {
      setExporting(null)
    }
  }

  if (loading) {
    return (
      <Card className="premium-card">
        <CardContent className="p-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-slate-200 rounded w-1/3"></div>
            <div className="h-6 bg-slate-200 rounded w-1/2"></div>
            <div className="space-y-3">
              <div className="h-4 bg-slate-200 rounded"></div>
              <div className="h-4 bg-slate-200 rounded w-3/4"></div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!prescription) {
    return (
      <Card className="premium-card">
        <CardContent className="text-center py-16">
          <h3 className="text-xl font-heading font-semibold text-slate-900 mb-3">Prescription not found</h3>
          <p className="text-slate-600 mb-6">The requested prescription could not be found</p>
          <Button onClick={onBack} className="premium-gradient">
            Go Back
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between bg-gradient-to-r from-slate-50 to-gray-50 p-6 rounded-xl border border-slate-200">
        <Button
          variant="outline"
          onClick={onBack}
          className="flex items-center gap-3 bg-white hover:bg-slate-50 border-slate-200"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Prescriptions
        </Button>
        <div className="flex items-center gap-6">
          {/* Overlay Mode Toggle */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-3">
              <label htmlFor="overlay-mode" className="text-sm font-medium text-slate-700">
                With Pad
              </label>
              <Switch id="overlay-mode" checked={overlayMode} onCheckedChange={setOverlayMode} />
            </div>
            <div className="flex items-center gap-3">
              <label htmlFor="print-overlay-mode" className="text-sm font-medium text-slate-700">
                Print Only
              </label>
              <Switch id="print-overlay-mode" checked={printOverlayMode} onCheckedChange={setPrintOverlayMode} />
            </div>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={handlePrint}
              variant="outline"
              className="flex items-center gap-2 bg-white hover:bg-slate-50 border-slate-200"
              disabled={!!exporting}
            >
              <Print className="w-4 h-4" />
              Print
            </Button>
            <Button
              onClick={handleExportImage}
              variant="outline"
              className="flex items-center gap-2 bg-white hover:bg-slate-50 border-slate-200"
              disabled={!!exporting}
            >
              <ImageIcon className="w-4 h-4" />
              {exporting === "image" ? "Exporting..." : "Export Image"}
            </Button>
            <Button
              onClick={handleExportPDF}
              className="bg-slate-900 hover:bg-slate-800 text-white flex items-center gap-2"
              disabled={!!exporting}
            >
              <FileDown className="w-4 h-4" />
              {exporting === "pdf" ? "Exporting..." : "Export PDF"}
            </Button>
          </div>
        </div>
      </div>

      {printOverlayMode ? (
        <div id="prescription-content" className="prescription-print-overlay bg-transparent print:shadow-none">
          {/* Patient Name */}
          <div className="prescription-field prescription-patient-name">{prescription.patientName}</div>

          {/* Age/Gender */}
          <div className="prescription-field prescription-age-gender">
            {prescription.patientAge || "--"} Y / {prescription.patientGender || "M"}
          </div>

          {/* Date */}
          <div className="prescription-field prescription-date">
            {new Date(prescription.createdAt).toLocaleDateString("en-GB")}
          </div>

          {/* Chief Complaint/Symptoms */}
          <div className="prescription-field prescription-complaint">
            {prescription.chiefComplaint || prescription.symptoms || prescription.diagnosis}
          </div>

          {/* Medicines */}
          <div className="prescription-field prescription-medicines">
            {prescription.medicines.map((medicine, index) => (
              <div key={index} className="mb-3">
                <div className="font-medium">✓ Tab {medicine.medicineName}</div>
                <div className="text-sm mt-1">
                  {medicine.dosage || "--"} | {medicine.frequency || "--"} | {medicine.duration || "--"} |{" "}
                  {medicine.instructions || "--"}
                </div>
              </div>
            ))}
          </div>

          {/* Vital Signs */}
          <div className="prescription-field prescription-pulse">
            {prescription.vitalSigns?.pulse ? `${prescription.vitalSigns.pulse} bpm` : "--"}
          </div>
          <div className="prescription-field prescription-bp">
            {prescription.vitalSigns?.bloodPressure ? `${prescription.vitalSigns.bloodPressure} mmHg` : "--"}
          </div>
          <div className="prescription-field prescription-temperature">
            {prescription.vitalSigns?.temperature ? `${prescription.vitalSigns.temperature}°F` : "--"}
          </div>
          <div className="prescription-field prescription-weight">
            {prescription.vitalSigns?.weight ? `${prescription.vitalSigns.weight} kg` : "--"}
          </div>
          <div className="prescription-field prescription-bsr">
            {prescription.vitalSigns?.bsr ? `${prescription.vitalSigns.bsr} mg/dL` : "--"}
          </div>

          {/* Investigations */}
          <div className="prescription-field prescription-investigations">
            {prescription.investigations || prescription.notes}
          </div>
        </div>
      ) : overlayMode ? (
        <div id="prescription-content" className="prescription-overlay bg-white print:shadow-none">
          <img
            src="/prescription-pad.jpg"
            alt="Prescription Pad"
            className="absolute inset-0 w-full h-full object-cover"
          />

          {/* Overlay fields using same CSS classes as print mode */}
          <div className="prescription-field prescription-patient-name">{prescription.patientName}</div>
          <div className="prescription-field prescription-age-gender">
            {prescription.patientAge || "--"} Y / {prescription.patientGender || "M"}
          </div>
          <div className="prescription-field prescription-date">
            {new Date(prescription.createdAt).toLocaleDateString("en-GB")}
          </div>
          <div className="prescription-field prescription-complaint">
            {prescription.chiefComplaint || prescription.symptoms || prescription.diagnosis}
          </div>
          <div className="prescription-field prescription-medicines">
            {prescription.medicines.map((medicine, index) => (
              <div key={index} className="mb-3">
                <div className="font-medium">✓ Tab {medicine.medicineName}</div>
                <div className="text-sm mt-1">
                  {medicine.dosage || "--"} | {medicine.frequency || "--"} | {medicine.duration || "--"} |{" "}
                  {medicine.instructions || "--"}
                </div>
              </div>
            ))}
          </div>
          <div className="prescription-field prescription-pulse">
            {prescription.vitalSigns?.pulse ? `${prescription.vitalSigns.pulse} bpm` : "--"}
          </div>
          <div className="prescription-field prescription-bp">
            {prescription.vitalSigns?.bloodPressure ? `${prescription.vitalSigns.bloodPressure} mmHg` : "--"}
          </div>
          <div className="prescription-field prescription-temperature">
            {prescription.vitalSigns?.temperature ? `${prescription.vitalSigns.temperature}°F` : "--"}
          </div>
          <div className="prescription-field prescription-weight">
            {prescription.vitalSigns?.weight ? `${prescription.vitalSigns.weight} kg` : "--"}
          </div>
          <div className="prescription-field prescription-bsr">
            {prescription.vitalSigns?.bsr ? `${prescription.vitalSigns.bsr} mg/dL` : "--"}
          </div>
          <div className="prescription-field prescription-investigations">
            {prescription.investigations || prescription.notes}
          </div>
        </div>
      ) : (
        // Standard Card Layout Mode
        <div
          id="prescription-content"
          className="bg-white border border-slate-200 rounded-xl p-10 shadow-lg print:shadow-none print:border-none animate-fade-in"
        >
          {/* Header */}
          <div className="text-center mb-12 border-b-2 border-slate-200 pb-8">
            <h1 className="text-3xl font-heading font-bold text-slate-900 mb-3">Medical Prescription</h1>
            <p className="text-slate-600 font-medium">Dr. [Doctor Name] - [Clinic Name]</p>
            <p className="text-sm text-slate-500 mt-2">[Address] | [Phone] | [Email]</p>
          </div>

          {/* Patient Information */}
          <div className="mb-8">
            <h2 className="text-xl font-heading font-semibold mb-4 flex items-center gap-3 text-slate-800">
              <User className="w-6 h-6" />
              Patient Information
            </h2>
            <div className="grid grid-cols-2 gap-6 text-base bg-slate-50 p-6 rounded-lg border border-slate-200">
              <div>
                <strong className="text-slate-800">Name:</strong>{" "}
                <span className="ml-2">{prescription.patientName}</span>
              </div>
              <div>
                <strong className="text-slate-800">Date:</strong>{" "}
                <span className="ml-2">{new Date(prescription.createdAt).toLocaleDateString()}</span>
              </div>
              {prescription.patientAge && (
                <div>
                  <strong className="text-slate-800">Age:</strong>{" "}
                  <span className="ml-2">{prescription.patientAge} years</span>
                </div>
              )}
              {prescription.patientGender && (
                <div>
                  <strong className="text-slate-800">Gender:</strong>{" "}
                  <span className="ml-2">{prescription.patientGender}</span>
                </div>
              )}
            </div>
          </div>

          {/* Chief Complaint */}
          {prescription.chiefComplaint && (
            <div className="mb-8">
              <h2 className="text-xl font-heading font-semibold mb-4 flex items-center gap-3 text-slate-800">
                <FileText className="w-6 h-6" />
                C/O (Chief Complaint)
              </h2>
              <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                <p className="text-base">{prescription.chiefComplaint}</p>
              </div>
            </div>
          )}

          {/* Diagnosis */}
          <div className="mb-8">
            <h2 className="text-xl font-heading font-semibold mb-4 flex items-center gap-3 text-slate-800">
              <FileText className="w-6 h-6" />
              Diagnosis
            </h2>
            <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
              <p className="text-base font-medium">{prescription.diagnosis}</p>
              {prescription.symptoms && (
                <div className="mt-4">
                  <strong className="text-slate-800">Symptoms:</strong>
                  <p className="text-slate-600 mt-2">{prescription.symptoms}</p>
                </div>
              )}
            </div>
          </div>

          {/* Vital Signs */}
          {prescription.vitalSigns && Object.values(prescription.vitalSigns).some((v) => v) && (
            <div className="mb-8">
              <h2 className="text-xl font-heading font-semibold mb-4 flex items-center gap-3 text-slate-800">
                <FileText className="w-6 h-6" />
                Vital Signs
              </h2>
              <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                  {prescription.vitalSigns.pulse && (
                    <div>
                      <strong className="text-slate-800">Pulse:</strong>
                      <p>{prescription.vitalSigns.pulse} bpm</p>
                    </div>
                  )}
                  {prescription.vitalSigns.bloodPressure && (
                    <div>
                      <strong className="text-slate-800">BP:</strong>
                      <p>{prescription.vitalSigns.bloodPressure} mmHg</p>
                    </div>
                  )}
                  {prescription.vitalSigns.temperature && (
                    <div>
                      <strong className="text-slate-800">Temp:</strong>
                      <p>{prescription.vitalSigns.temperature}°F</p>
                    </div>
                  )}
                  {prescription.vitalSigns.weight && (
                    <div>
                      <strong className="text-slate-800">Weight:</strong>
                      <p>{prescription.vitalSigns.weight} kg</p>
                    </div>
                  )}
                  {prescription.vitalSigns.bsr && (
                    <div>
                      <strong className="text-slate-800">BSR:</strong>
                      <p>{prescription.vitalSigns.bsr} mg/dL</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Prescribed Medicines */}
          <div className="mb-8">
            <h2 className="text-xl font-heading font-semibold mb-4 flex items-center gap-3 text-slate-800">
              <Pill className="w-6 h-6" />
              Rx - Prescribed Medicines
            </h2>
            <div className="space-y-6">
              {prescription.medicines.map((medicine, index) => (
                <div key={index} className="border-2 border-slate-200 rounded-xl p-6 bg-slate-50/50">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-heading text-lg font-semibold text-slate-800">
                      {index + 1}. {medicine.medicineName}
                    </h3>
                    <Badge variant="outline" className="border-slate-300 text-slate-700">
                      Qty: {medicine.quantity}
                    </Badge>
                  </div>
                  <div className="text-base text-slate-700">
                    <strong className="text-slate-800">Dosage:</strong> {medicine.dosage || "--"} |
                    <strong className="text-slate-800"> Frequency:</strong> {medicine.frequency || "--"} |
                    <strong className="text-slate-800"> Duration:</strong> {medicine.duration || "--"} |
                    <strong className="text-slate-800"> Instructions:</strong> {medicine.instructions || "--"}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Notes */}
          {prescription.notes && (
            <div className="mb-8">
              <h2 className="text-xl font-heading font-semibold mb-4 text-slate-800">Additional Notes</h2>
              <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                <p className="text-base text-slate-600">{prescription.notes}</p>
              </div>
            </div>
          )}

          {/* Follow-up */}
          {prescription.followUpDate && (
            <div className="mb-8">
              <h2 className="text-xl font-heading font-semibold mb-4 flex items-center gap-3 text-slate-800">
                <Calendar className="w-6 h-6" />
                Follow-up
              </h2>
              <div className="bg-slate-50 p-6 rounded-lg border border-slate-200">
                <p className="text-base">
                  Next visit: <strong>{new Date(prescription.followUpDate).toLocaleDateString()}</strong>
                </p>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="border-t-2 border-slate-200 pt-8 mt-12 text-center text-slate-500">
            <p className="text-base">This prescription is valid for 30 days from the date of issue.</p>
            <p className="mt-4 text-lg">Doctor's Signature: _________________________</p>
          </div>
        </div>
      )}
    </div>
  )
}
