export interface PrescriptionMedicine {
  medicineId: string
  medicineName: string
  dosage: string
  frequency: string
  duration: string
  instructions: string
  quantity: number
  isManual?: boolean
}

export interface PrescriptionVitals {
  pulse?: string
  bloodPressure?: string
  temperature?: string
  weight?: string
  bsr?: string
}

export interface LabTest {
  id: string
  testName: string
  instructions?: string
}

export interface InstantTreatment {
  id: string
  treatmentName: string
  dosage?: string
  instructions?: string
}

export interface Prescription {
  id: string
  patientId: string
  patientName: string
  patientAge?: string
  patientGender?: string
  chiefComplaint?: string
  diagnosis: string
  symptoms?: string
  medicines: PrescriptionMedicine[]
  vitalSigns?: PrescriptionVitals
  investigations?: string
  labTests?: LabTest[]
  instantTreatments?: InstantTreatment[]
  notes?: string
  followUpDate?: string
  consultationFeeType?: string
  consultationFeeAmount?: number
  isFreeConsultation?: boolean
  createdAt: string
  updatedAt: string
}

export interface PrescriptionInput {
  patientId: string
  patientName: string
  patientAge?: string
  patientGender?: string
  chiefComplaint?: string
  diagnosis: string
  symptoms?: string
  medicines: PrescriptionMedicine[]
  vitalSigns?: PrescriptionVitals
  investigations?: string
  labTests?: LabTest[]
  instantTreatments?: InstantTreatment[]
  notes?: string
  followUpDate?: string
  consultationFeeType?: string
  consultationFeeAmount?: number
  isFreeConsultation?: boolean
}
