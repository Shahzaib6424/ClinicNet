export interface Medicine {
  id: string
  user_id: string // Added user_id field for user-specific data isolation
  name: string
  genericName?: string
  category: string
  manufacturer: string
  strength: string
  form: "tablet" | "capsule" | "syrup" | "injection" | "cream" | "drops" | "other"
  price: number
  stock: number
  minStock?: number
  description?: string
  sideEffects?: string
  dosage?: string
  createdAt: string
  updatedAt: string
}

export interface MedicineInput {
  name: string
  genericName?: string
  category: string
  manufacturer: string
  strength: string
  form: "tablet" | "capsule" | "syrup" | "injection" | "cream" | "drops" | "other"
  price: number
  stock: number
  minStock?: number
  description?: string
  sideEffects?: string
  dosage?: string
}
