"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useMedicineStorage } from "@/hooks/use-medicine-storage"
import { Save, X } from "lucide-react"
import type { Medicine } from "@/types/medicine"

interface MedicineFormProps {
  medicine?: Medicine
  onSuccess: () => void
  onCancel: () => void
}

export function MedicineForm({ medicine, onSuccess, onCancel }: MedicineFormProps) {
  const { addMedicine, updateMedicine } = useMedicineStorage()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    genericName: "",
    category: "",
    manufacturer: "",
    strength: "",
    form: "",
    price: "",
    stock: "",
    minStock: "",
    description: "",
    sideEffects: "",
    dosage: "",
  })

  useEffect(() => {
    if (medicine) {
      setFormData({
        name: medicine.name,
        genericName: medicine.genericName || "",
        category: medicine.category,
        manufacturer: medicine.manufacturer,
        strength: medicine.strength,
        form: medicine.form,
        price: medicine.price.toString(),
        stock: medicine.stock.toString(),
        minStock: medicine.minStock?.toString() || "",
        description: medicine.description || "",
        sideEffects: medicine.sideEffects || "",
        dosage: medicine.dosage || "",
      })
    }
  }, [medicine])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    console.log(`=== MEDICINE ${medicine ? "UPDATE" : "ADDITION"} STARTED ===`)
    setLoading(true)
    setError(null)

    console.log("Form data:", formData)

    if (!formData.name.trim()) {
      console.log("Validation failed: Medicine name is required")
      setError("Medicine name is required")
      setLoading(false)
      return
    }

    if (!formData.category.trim()) {
      console.log("Validation failed: Category is required")
      setError("Category is required")
      setLoading(false)
      return
    }

    if (!formData.manufacturer.trim()) {
      console.log("Validation failed: Manufacturer is required")
      setError("Manufacturer is required")
      setLoading(false)
      return
    }

    if (!formData.strength.trim()) {
      console.log("Validation failed: Strength is required")
      setError("Strength is required")
      setLoading(false)
      return
    }

    if (!formData.form) {
      console.log("Validation failed: Form is required")
      setError("Form is required")
      setLoading(false)
      return
    }

    if (!formData.price || Number.parseFloat(formData.price) <= 0) {
      console.log("Validation failed: Valid price is required")
      setError("Valid price is required")
      setLoading(false)
      return
    }

    if (!formData.stock || Number.parseInt(formData.stock) < 0) {
      console.log("Validation failed: Valid stock quantity is required")
      setError("Valid stock quantity is required")
      setLoading(false)
      return
    }

    console.log(`All validations passed, calling ${medicine ? "updateMedicine" : "addMedicine"}...`)

    try {
      const medicineData = {
        name: formData.name.trim(),
        genericName: formData.genericName.trim(),
        category: formData.category.trim(),
        manufacturer: formData.manufacturer.trim(),
        strength: formData.strength.trim(),
        form: formData.form as "tablet" | "capsule" | "syrup" | "injection" | "cream" | "drops" | "other",
        price: Number.parseFloat(formData.price),
        stock: Number.parseInt(formData.stock),
        minStock: formData.minStock ? Number.parseInt(formData.minStock) : 0,
        description: formData.description.trim(),
        sideEffects: formData.sideEffects.trim(),
        dosage: formData.dosage.trim(),
      }

      if (medicine) {
        console.log("Updating medicine:", medicineData)
        await updateMedicine({ ...medicine, ...medicineData })
        console.log("Medicine updated successfully")
      } else {
        console.log("Adding medicine:", medicineData)
        await addMedicine(medicineData)
        console.log("Medicine added successfully")
      }

      console.log("=== CALLING onSuccess() ===")
      onSuccess()
    } catch (error) {
      console.error(`Error ${medicine ? "updating" : "adding"} medicine:`, error)
      setError(
        `Failed to ${medicine ? "update" : "add"} medicine: ${error instanceof Error ? error.message : "Unknown error"}`,
      )
    } finally {
      setLoading(false)
      console.log(`=== MEDICINE ${medicine ? "UPDATE" : "ADDITION"} ENDED ===`)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle>{medicine ? "Edit Medicine" : "Add New Medicine"}</CardTitle>
      </CardHeader>
      <CardContent>
        {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md text-red-700">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Medicine Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                required
                placeholder="Brand name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="genericName">Generic Name</Label>
              <Input
                id="genericName"
                value={formData.genericName}
                onChange={(e) => handleChange("genericName", e.target.value)}
                placeholder="Generic/scientific name"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Input
                id="category"
                value={formData.category}
                onChange={(e) => handleChange("category", e.target.value)}
                required
                placeholder="e.g., Antibiotic, Painkiller, Vitamin"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="manufacturer">Manufacturer *</Label>
              <Input
                id="manufacturer"
                value={formData.manufacturer}
                onChange={(e) => handleChange("manufacturer", e.target.value)}
                required
                placeholder="Pharmaceutical company"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="strength">Strength *</Label>
              <Input
                id="strength"
                value={formData.strength}
                onChange={(e) => handleChange("strength", e.target.value)}
                required
                placeholder="e.g., 500mg, 10ml"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="form">Form *</Label>
              <Select value={formData.form} onValueChange={(value) => handleChange("form", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select form" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tablet">Tablet</SelectItem>
                  <SelectItem value="capsule">Capsule</SelectItem>
                  <SelectItem value="syrup">Syrup</SelectItem>
                  <SelectItem value="injection">Injection</SelectItem>
                  <SelectItem value="cream">Cream</SelectItem>
                  <SelectItem value="drops">Drops</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price (PKR) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => handleChange("price", e.target.value)}
                required
                placeholder="0.00"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stock">Current Stock *</Label>
              <Input
                id="stock"
                type="number"
                value={formData.stock}
                onChange={(e) => handleChange("stock", e.target.value)}
                required
                min="0"
                placeholder="Quantity in stock"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="minStock">Minimum Stock Alert</Label>
              <Input
                id="minStock"
                type="number"
                value={formData.minStock}
                onChange={(e) => handleChange("minStock", e.target.value)}
                min="0"
                placeholder="Alert when stock falls below"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dosage">Dosage Instructions</Label>
            <Textarea
              id="dosage"
              value={formData.dosage}
              onChange={(e) => handleChange("dosage", e.target.value)}
              placeholder="Standard dosage instructions"
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              placeholder="Medicine description and uses"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="sideEffects">Side Effects</Label>
            <Textarea
              id="sideEffects"
              value={formData.sideEffects}
              onChange={(e) => handleChange("sideEffects", e.target.value)}
              placeholder="Known side effects and warnings"
              rows={2}
            />
          </div>

          <div className="flex gap-4 pt-4">
            <Button type="submit" disabled={loading} className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              {loading ? (medicine ? "Updating..." : "Saving...") : medicine ? "Update Medicine" : "Save Medicine"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="flex items-center gap-2 bg-transparent"
            >
              <X className="w-4 h-4" />
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
