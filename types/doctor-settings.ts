export interface ConsultationFee {
  id: string
  name: string
  price: number
  isDefault?: boolean
}

export interface DoctorSettings {
  id?: string
  clinicName: string
  clinicLogo?: string
  doctorName?: string
  doctorTitle?: string
  doctorInfo?: string
  doctorPhoto?: string
  showProfile: boolean
  doctorCardPosition: "above" | "below"
  logoSize: number
  showLogoBox?: boolean
  clinicNameSize: number
  headerSubtitle: string
  headerDescription: string
  subtitleSize: number
  descriptionSize: number
  clinicNameBold: boolean
  clinicNameItalic: boolean
  subtitleBold: boolean
  subtitleItalic: boolean
  descriptionBold: boolean
  descriptionItalic: boolean
  headerSpacing: number
  subtitleSpacing: number
  clinicAddress?: string
  clinicPhone?: string
  clinicEmail?: string
  includeWatermark?: boolean
  customFooter?: string
  prescriptionPad?: string
  consultationFees?: ConsultationFee[]
  currency?: string
  allowFreeConsultation?: boolean
  createdAt?: string
  updatedAt?: string
}
