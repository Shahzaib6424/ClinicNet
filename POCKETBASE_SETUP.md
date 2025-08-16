# PocketBase Setup Guide for Cross-Device Sync

## 🚨 Important: Without this setup, your data won't sync across devices!

## Step 1: Access Your PocketBase Admin
1. Go to: `https://clinic-pocketbase.fly.dev/_/`
2. Login with your admin credentials

## Step 2: Create Collections

### Create "patients" Collection
1. Click "New collection"
2. Name: `patients`
3. Type: Base collection
4. Add these fields:
   - `user_id` (Text, Required)
   - `patientId` (Text, Required, Unique)
   - `name` (Text, Required)
   - `age` (Number, Required)
   - `gender` (Select: male,female,other, Required)
   - `phone` (Text)
   - `address` (Text)
   - `medicalHistory` (Text)
   - `allergies` (Text)
   - `emergencyContact` (Text)
   - `lastVisit` (DateTime)

### Create "medicines" Collection
1. Click "New collection"
2. Name: `medicines`
3. Type: Base collection
4. Add these fields:
   - `user_id` (Text, Required)
   - `name` (Text, Required)
   - `genericName` (Text)
   - `category` (Text, Required)
   - `manufacturer` (Text, Required)
   - `strength` (Text, Required)
   - `form` (Select: tablet,capsule,syrup,injection,cream,drops,other, Required)
   - `price` (Number, Required)
   - `stock` (Number, Required)
   - `minStock` (Number)
   - `description` (Text)
   - `sideEffects` (Text)
   - `dosage` (Text)

### Create "prescriptions" Collection
1. Click "New collection"
2. Name: `prescriptions`
3. Type: Base collection
4. Add these fields:
   - `user_id` (Text, Required)
   - `patientId` (Text, Required)
   - `patientName` (Text, Required)
   - `patientAge` (Text)
   - `patientGender` (Text)
   - `chiefComplaint` (Text)
   - `diagnosis` (Text, Required)
   - `symptoms` (Text)
   - `medicines` (JSON)
   - `vitalSigns` (JSON)
   - `investigations` (Text)
   - `labTests` (JSON)
   - `instantTreatments` (JSON)
   - `notes` (Text)
   - `followUpDate` (Text)
   - `consultationFeeType` (Text)
   - `consultationFeeAmount` (Number)
   - `isFreeConsultation` (Bool)

### Create "doctor_settings" Collection
1. Click "New collection"
2. Name: `doctor_settings`
3. Type: Base collection
4. Add these fields:
   - `user_id` (Text, Required)
   - `clinicName` (Text)
   - `doctorName` (Text)
   - `doctorTitle` (Text)
   - `doctorInfo` (Text)
   - `clinicAddress` (Text)
   - `clinicPhone` (Text)
   - `clinicEmail` (Text)
   - `clinicLogo` (Text)
   - `doctorPhoto` (Text)
   - `prescriptionPad` (Text)
   - `showProfile` (Bool)
   - `doctorCardPosition` (Text)
   - `showLogoBox` (Bool)
   - `logoSize` (Number)
   - `headerSubtitle` (Text)
   - `headerDescription` (Text)
   - `clinicNameSize` (Number)
   - `subtitleSize` (Number)
   - `descriptionSize` (Number)
   - `clinicNameBold` (Bool)
   - `clinicNameItalic` (Bool)
   - `subtitleBold` (Bool)
   - `subtitleItalic` (Bool)
   - `descriptionBold` (Bool)
   - `descriptionItalic` (Bool)
   - `headerSpacing` (Number)
   - `subtitleSpacing` (Number)
   - `includeWatermark` (Bool)
   - `customFooter` (Text)
   - `consultationFees` (JSON)
   - `currency` (Text)
   - `allowFreeConsultation` (Bool)

### Create "patient_queue" Collection
1. Click "New collection"
2. Name: `patient_queue`
3. Type: Base collection
4. Add these fields:
   - `user_id` (Text, Required)
   - `patientId` (Text, Required)
   - `patientName` (Text, Required)
   - `gender` (Text, Required)
   - `age` (Number, Required)
   - `arrivalTime` (Text, Required)
   - `status` (Select: waiting,in-consultation,completed, Required)

## Step 3: Set API Rules for Each Collection

**⚠️ CRITICAL: This step is required for cross-device sync!**

For EACH collection created above:

1. Click on the collection name
2. Go to "API rules" tab
3. Set ALL 5 rules (List/Search, View, Create, Update, Delete) to:
   \`\`\`
   user_id = @request.auth.id
   \`\`\`
4. Click "Save changes"

## Step 4: Test the Connection
1. Refresh your app
2. Try adding a patient or medicine
3. Check if it appears immediately and persists after page refresh
4. Test on another device with the same login credentials

## Troubleshooting
- **Permission errors**: Double-check that ALL API rules are set to `user_id = @request.auth.id`
- **Collection not found**: Make sure the `user_id` field exists and is set as "Required"
- **Data not syncing**: Verify your user account has correct permissions in PocketBase
- **Still using localStorage**: Check browser console for specific error messages

## Quick Test
After setup, check your browser console. You should see:
- ✅ `Patient Storage - Loaded X patients from PocketBase`
- ❌ `Patient Storage - LocalStorage fallback count: X` (means setup incomplete)
