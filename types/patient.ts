export interface Patient {
  id: string
  patientId: string
  name: string
  age: number
  gender: "male" | "female" | "other"
  phone: string
  address?: string
  medicalHistory?: string
  allergies?: string
  emergencyContact?: string
  createdAt: string
  updatedAt: string
}

export interface PatientInput {
  name: string
  age: number
  gender: "male" | "female" | "other"
  phone: string
  address?: string
  medicalHistory?: string
  allergies?: string
  emergencyContact?: string
}
