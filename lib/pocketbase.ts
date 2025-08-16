import PocketBase from "pocketbase"

// PocketBase client configuration
const pocketbaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8090"
console.log("[v0] PocketBase URL:", pocketbaseUrl)

const pb = new PocketBase(pocketbaseUrl)

// Disable auto cancellation
pb.autoCancellation(false)

// Collections should be created manually in PocketBase admin panel
export const checkCollectionsExist = async () => {
  try {
    const collections = await pb.collections.getFullList()
    const requiredCollections = ["patients", "medicines", "prescriptions", "doctor_settings"]
    const existingNames = collections.map((c) => c.name)

    const missingCollections = requiredCollections.filter((name) => !existingNames.includes(name))

    if (missingCollections.length > 0) {
      console.warn("Missing collections:", missingCollections)
      console.warn("Please create these collections manually in PocketBase admin panel")
      return false
    }

    return true
  } catch (error) {
    console.error("Error checking collections:", error)
    return false
  }
}

export const getCollectionSchemas = () => {
  return {
    patients: {
      name: "patients",
      type: "base",
      schema: [
        { name: "patient_id", type: "text", required: true },
        { name: "name", type: "text", required: true },
        { name: "age", type: "number" },
        { name: "gender", type: "select", options: { values: ["male", "female", "other"] } },
        { name: "phone", type: "text" },
        { name: "address", type: "text" },
        { name: "medical_history", type: "text" },
        { name: "allergies", type: "text" },
        { name: "emergency_contact", type: "text" },
        { name: "last_visit", type: "date" },
      ],
    },
    medicines: {
      name: "medicines",
      type: "base",
      schema: [
        { name: "name", type: "text", required: true },
        { name: "strength", type: "text" },
        {
          name: "form",
          type: "select",
          options: { values: ["tablet", "capsule", "syrup", "injection", "cream", "drops", "other"] },
          required: true,
        },
        { name: "category", type: "text" },
        { name: "manufacturer", type: "text" },
      ],
    },
    prescriptions: {
      name: "prescriptions",
      type: "base",
      schema: [
        { name: "patient_id", type: "text", required: true },
        { name: "chief_complaint", type: "text" },
        { name: "vital_signs", type: "json" },
        { name: "medicines", type: "json" },
        { name: "advice", type: "text" },
        { name: "follow_up_date", type: "date" },
      ],
    },
    doctor_settings: {
      name: "doctor_settings",
      type: "base",
      schema: [
        { name: "clinic_name", type: "text" },
        { name: "clinic_logo", type: "text" },
        { name: "doctor_name", type: "text" },
        { name: "doctor_specialization", type: "text" },
        { name: "doctor_phone", type: "text" },
        { name: "doctor_email", type: "email" },
        { name: "doctor_photo", type: "text" },
        { name: "show_profile", type: "bool" },
        { name: "logo_size", type: "number" },
        { name: "clinic_name_size", type: "number" },
      ],
    },
  }
}

export const testConnection = async () => {
  try {
    console.log("[v0] Testing PocketBase connection to:", pocketbaseUrl)
    await pb.health.check()
    console.log("[v0] PocketBase is accessible at:", pocketbaseUrl)
    return true
  } catch (error) {
    console.error("[v0] PocketBase connection failed to:", pocketbaseUrl, error)
    return false
  }
}

export const createTestUser = async (email: string, password: string) => {
  try {
    console.log("[v0] Creating test user...")
    const user = await pb.collection("users").create({
      email: email,
      password: password,
      passwordConfirm: password,
      name: "Test Doctor",
    })
    console.log("[v0] Test user created:", user)
    return user
  } catch (error) {
    console.error("[v0] Failed to create test user:", error)
    throw error
  }
}

export { pb }
export default pb
