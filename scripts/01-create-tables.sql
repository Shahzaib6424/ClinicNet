-- Create patients table
CREATE TABLE IF NOT EXISTS patients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  age INTEGER,
  gender VARCHAR(10),
  phone VARCHAR(20),
  address TEXT,
  medical_history TEXT,
  allergies TEXT,
  emergency_contact VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create medicines table
CREATE TABLE IF NOT EXISTS medicines (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  strength VARCHAR(100),
  form VARCHAR(50) NOT NULL, -- tablet, capsule, syrup, injection, cream, drops, other
  category VARCHAR(100),
  manufacturer VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create prescriptions table
CREATE TABLE IF NOT EXISTS prescriptions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE,
  chief_complaint TEXT,
  vital_signs JSONB, -- Store vital signs as JSON
  medicines JSONB, -- Store prescribed medicines as JSON array
  advice TEXT,
  follow_up_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create doctor_settings table
CREATE TABLE IF NOT EXISTS doctor_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  clinic_name VARCHAR(255) DEFAULT 'MedScript Pro',
  clinic_logo TEXT, -- Base64 encoded image
  doctor_name VARCHAR(255),
  doctor_specialization VARCHAR(255),
  doctor_phone VARCHAR(20),
  doctor_email VARCHAR(255),
  doctor_photo TEXT, -- Base64 encoded image
  show_profile BOOLEAN DEFAULT true,
  logo_size INTEGER DEFAULT 48,
  clinic_name_size INTEGER DEFAULT 24,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_patients_name ON patients(name);
CREATE INDEX IF NOT EXISTS idx_patients_phone ON patients(phone);
CREATE INDEX IF NOT EXISTS idx_medicines_name ON medicines(name);
CREATE INDEX IF NOT EXISTS idx_medicines_category ON medicines(category);
CREATE INDEX IF NOT EXISTS idx_prescriptions_patient_id ON prescriptions(patient_id);
CREATE INDEX IF NOT EXISTS idx_prescriptions_created_at ON prescriptions(created_at);

-- Insert default doctor settings
INSERT INTO doctor_settings (clinic_name, show_profile) 
VALUES ('MedScript Pro', true)
ON CONFLICT DO NOTHING;
