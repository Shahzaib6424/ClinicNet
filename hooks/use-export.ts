"use client"

import { useCallback } from "react"
import type { Prescription } from "@/types/prescription"
import { jsPDF } from "jspdf"
import html2canvas from "html2canvas"

export function useExport() {
  // Generate filename for exports
  const generateFilename = useCallback((prescription: Prescription, extension: string): string => {
    const date = new Date(prescription.createdAt).toISOString().split("T")[0]
    const patientName = prescription.patientName.replace(/\s+/g, "_").toLowerCase()
    return `prescription_${patientName}_${date}.${extension}`
  }, [])

  // Generate HTML content for prescription
  const generatePrescriptionHTML = useCallback((prescription: Prescription): string => {
    return `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Prescription - ${prescription.patientName}</title>
        <style>
          body {
            font-family: 'Arial', sans-serif;
            margin: 0;
            padding: 20px;
            background: white;
            color: #1e293b;
            line-height: 1.6;
          }
          .prescription-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            border: 2px solid #e2e8f0;
            border-radius: 8px;
            overflow: hidden;
          }
          .header {
            background: #f8fafc;
            padding: 30px;
            text-align: center;
            border-bottom: 2px solid #e2e8f0;
          }
          .header h1 {
            margin: 0 0 10px 0;
            font-size: 28px;
            font-weight: bold;
            color: #0f172a;
          }
          .header p {
            margin: 5px 0;
            color: #64748b;
          }
          .content {
            padding: 30px;
          }
          .section {
            margin-bottom: 25px;
          }
          .section-title {
            font-size: 18px;
            font-weight: bold;
            color: #0f172a;
            margin-bottom: 10px;
            padding-bottom: 5px;
            border-bottom: 1px solid #e2e8f0;
          }
          .patient-info {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
            margin-bottom: 20px;
          }
          .medicine-item {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            padding: 15px;
            margin-bottom: 15px;
          }
          .medicine-name {
            font-weight: bold;
            font-size: 16px;
            margin-bottom: 8px;
          }
          .medicine-details {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 10px;
            margin-bottom: 10px;
            font-size: 14px;
          }
          .medicine-instructions {
            font-size: 14px;
            color: #475569;
            font-style: italic;
          }
          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #e2e8f0;
            text-align: center;
            color: #64748b;
            font-size: 12px;
          }
          .signature-line {
            margin-top: 30px;
            text-align: right;
          }
          @media print {
            body { margin: 0; padding: 10px; }
            .prescription-container { border: none; box-shadow: none; }
          }
        </style>
      </head>
      <body>
        <div id="prescription-content" class="prescription-container">
          <div class="header">
            <h1>Medical Prescription</h1>
            <p><strong>Dr. [Doctor Name] - [Clinic Name]</strong></p>
            <p>[Address] | [Phone] | [Email]</p>
          </div>
          
          <div class="content">
            <div class="section">
              <div class="section-title">Patient Information</div>
              <div class="patient-info">
                <div><strong>Name:</strong> ${prescription.patientName}</div>
                <div><strong>Date:</strong> ${new Date(prescription.createdAt).toLocaleDateString()}</div>
              </div>
            </div>

            <div class="section">
              <div class="section-title">Diagnosis</div>
              <p>${prescription.diagnosis}</p>
              ${prescription.symptoms ? `<p><strong>Symptoms:</strong> ${prescription.symptoms}</p>` : ""}
            </div>

            <div class="section">
              <div class="section-title">Prescribed Medicines</div>
              ${prescription.medicines
                .map(
                  (medicine, index) => `
                <div class="medicine-item">
                  <div class="medicine-name">${index + 1}. ${medicine.medicineName} (Qty: ${medicine.quantity})</div>
                  <div class="medicine-details">
                    ${medicine.dosage ? `<div><strong>Dosage:</strong> ${medicine.dosage}</div>` : ""}
                    ${medicine.frequency ? `<div><strong>Frequency:</strong> ${medicine.frequency}</div>` : ""}
                    ${medicine.duration ? `<div><strong>Duration:</strong> ${medicine.duration}</div>` : ""}
                  </div>
                  ${medicine.instructions ? `<div class="medicine-instructions"><strong>Instructions:</strong> ${medicine.instructions}</div>` : ""}
                </div>
              `,
                )
                .join("")}
            </div>

            ${
              prescription.notes
                ? `
              <div class="section">
                <div class="section-title">Additional Notes</div>
                <p>${prescription.notes}</p>
              </div>
            `
                : ""
            }

            ${
              prescription.followUpDate
                ? `
              <div class="section">
                <div class="section-title">Follow-up</div>
                <p>Next visit: ${new Date(prescription.followUpDate).toLocaleDateString()}</p>
              </div>
            `
                : ""
            }

            <div class="footer">
              <p>This prescription is valid for 30 days from the date of issue.</p>
              <div class="signature-line">
                <p>Doctor's Signature: _________________________</p>
              </div>
            </div>
          </div>
        </div>
      </body>
      </html>
    `
  }, [])

  const exportAsPDF = useCallback(
    async (prescription: Prescription): Promise<void> => {
      try {
        // Check if we're in a PWA environment
        const isPWA =
          window.matchMedia("(display-mode: standalone)").matches ||
          window.navigator.standalone === true ||
          document.referrer.includes("android-app://")

        // Get the prescription content element
        const element = document.getElementById("prescription-content")
        if (!element) {
          throw new Error("Prescription content not found for export")
        }

        // Enhanced canvas options for PWA compatibility
        const canvasOptions = {
          backgroundColor: "#ffffff",
          scale: isPWA ? 1.2 : 1.5, // Reduced scale for PWA to avoid memory issues
          useCORS: true,
          allowTaint: true,
          width: 794,
          height: 1123,
          logging: false, // Disable logging in PWA
          imageTimeout: isPWA ? 5000 : 15000, // Shorter timeout for PWA
          ignoreElements: (element: Element) => {
            return element.classList?.contains("ignore-export") || false
          },
          onclone: (clonedDoc: Document) => {
            // Enhanced color replacement for PWA compatibility
            const style = clonedDoc.createElement("style")
            style.textContent = `
              * {
                color: #475569 !important;
                background-color: #ffffff !important;
                border-color: #e2e8f0 !important;
                box-shadow: none !important;
                text-shadow: none !important;
              }
              .text-emerald-600, .text-primary { color: #059669 !important; }
              .bg-emerald-600, .bg-primary { background-color: #059669 !important; }
              .text-emerald-500, .text-accent { color: #10b981 !important; }
              .bg-emerald-500, .bg-accent { background-color: #10b981 !important; }
              .text-slate-600 { color: #475569 !important; }
              .text-slate-500 { color: #64748b !important; }
              .bg-slate-50 { background-color: #f8fafc !important; }
              .border-slate-200 { border-color: #e2e8f0 !important; }
              /* Remove any problematic CSS properties */
              .backdrop-blur-sm, .backdrop-blur { backdrop-filter: none !important; }
              .shadow-lg, .shadow-xl { box-shadow: 0 1px 3px rgba(0,0,0,0.1) !important; }
            `
            clonedDoc.head.appendChild(style)
          },
        }

        const canvas = await html2canvas(element, canvasOptions)

        // Create PDF with PWA-compatible settings
        const pdf = new jsPDF({
          orientation: "portrait",
          unit: "mm",
          format: "a4",
          compress: true, // Enable compression for PWA
        })

        const imgWidth = 210
        const imgHeight = 297

        const imgData = canvas.toDataURL("image/png", 0.8) // Reduced quality for PWA
        pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight)

        const filename = generateFilename(prescription, "pdf")

        // PWA-compatible download
        if (isPWA && "showSaveFilePicker" in window) {
          // Use File System Access API if available (modern PWAs)
          try {
            const fileHandle = await (window as any).showSaveFilePicker({
              suggestedName: filename,
              types: [
                {
                  description: "PDF files",
                  accept: { "application/pdf": [".pdf"] },
                },
              ],
            })
            const writable = await fileHandle.createWritable()
            await writable.write(pdf.output("blob"))
            await writable.close()
          } catch (fsError) {
            // Fallback to regular download
            pdf.save(filename)
          }
        } else {
          pdf.save(filename)
        }
      } catch (error) {
        console.error("Error exporting as PDF:", error)
        throw new Error(`PDF export failed: ${error.message}`)
      }
    },
    [generateFilename],
  )

  const exportAsImage = useCallback(async (elementId: string, filename: string): Promise<void> => {
    try {
      const isPWA = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true

      const element = document.getElementById(elementId)
      if (!element) {
        throw new Error("Element not found for export")
      }

      const canvas = await html2canvas(element, {
        backgroundColor: "#ffffff",
        scale: isPWA ? 1.5 : 2, // Adjusted scale for PWA
        useCORS: true,
        allowTaint: true,
        logging: false,
        imageTimeout: isPWA ? 5000 : 15000,
        onclone: (clonedDoc: Document) => {
          const style = clonedDoc.createElement("style")
          style.textContent = `
            * {
              color: #475569 !important;
              background-color: #ffffff !important;
              border-color: #e2e8f0 !important;
              box-shadow: none !important;
            }
            .text-emerald-600, .text-primary { color: #059669 !important; }
            .bg-emerald-600, .bg-primary { background-color: #059669 !important; }
            .backdrop-blur-sm, .backdrop-blur { backdrop-filter: none !important; }
          `
          clonedDoc.head.appendChild(style)
        },
      })

      // PWA-compatible image download
      canvas.toBlob(
        async (blob) => {
          if (!blob) return

          if (isPWA && "showSaveFilePicker" in window) {
            try {
              const fileHandle = await (window as any).showSaveFilePicker({
                suggestedName: filename,
                types: [
                  {
                    description: "PNG images",
                    accept: { "image/png": [".png"] },
                  },
                ],
              })
              const writable = await fileHandle.createWritable()
              await writable.write(blob)
              await writable.close()
            } catch (fsError) {
              // Fallback to regular download
              const url = URL.createObjectURL(blob)
              const link = document.createElement("a")
              link.href = url
              link.download = filename
              document.body.appendChild(link)
              link.click()
              document.body.removeChild(link)
              URL.revokeObjectURL(url)
            }
          } else {
            const url = URL.createObjectURL(blob)
            const link = document.createElement("a")
            link.href = url
            link.download = filename
            document.body.appendChild(link)
            link.click()
            document.body.removeChild(link)
            URL.revokeObjectURL(url)
          }
        },
        "image/png",
        0.8,
      ) // Reduced quality for PWA
    } catch (error) {
      console.error("Error exporting as image:", error)
      throw new Error(`Image export failed: ${error.message}`)
    }
  }, [])

  const printPrescription = useCallback((prescriptionContent: string) => {
    try {
      const isPWA = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true

      if (isPWA) {
        // Enhanced PWA print handling
        const printWindow = window.open("", "_blank", "width=800,height=600")
        if (!printWindow) {
          // Fallback: use current window print with CSS media queries
          const printStyles = document.createElement("style")
          printStyles.textContent = `
            @media print {
              body * { visibility: hidden; }
              #prescription-content, #prescription-content * { visibility: visible; }
              #prescription-content { 
                position: absolute; 
                left: 0; 
                top: 0; 
                width: 100%; 
                background: white !important;
              }
              @page { 
                margin: 0.5in; 
                size: A4;
              }
            }
          `
          document.head.appendChild(printStyles)
          window.print()
          document.head.removeChild(printStyles)
          return
        }

        printWindow.document.write(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Prescription</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                margin: 0; 
                padding: 20px; 
                background: white;
                color: #000;
              }
              @page { 
                margin: 0.5in; 
                size: A4;
              }
              @media print {
                body { margin: 0; padding: 10px; }
              }
            </style>
          </head>
          <body>
            ${prescriptionContent}
            <script>
              window.onload = function() {
                window.print();
                setTimeout(function() { window.close(); }, 1000);
              }
            </script>
          </body>
          </html>
        `)
        printWindow.document.close()
      } else {
        // Regular web browser print
        window.print()
      }
    } catch (error) {
      console.error("Error printing:", error)
      // Ultimate fallback
      window.print()
    }
  }, [])

  // Print current page
  const printPage = useCallback(() => {
    window.print()
  }, [])

  return {
    exportAsPDF,
    exportAsImage,
    printPage,
    printPrescription, // Added new PWA-compatible print function
    generateFilename,
    generatePrescriptionHTML,
  }
}
