const DB_NAME = "PrescriptionApp"
const DB_VERSION = 1

export const STORES = {
  PATIENTS: "patients",
  MEDICINES: "medicines",
  PRESCRIPTIONS: "prescriptions",
} as const

// Centralized database initialization
export function initDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result

      // Create patients store
      if (!db.objectStoreNames.contains(STORES.PATIENTS)) {
        const patientsStore = db.createObjectStore(STORES.PATIENTS, { keyPath: "id" })
        patientsStore.createIndex("patientId", "patientId", { unique: true })
        patientsStore.createIndex("name", "name", { unique: false })
        patientsStore.createIndex("phone", "phone", { unique: false })
      }

      // Create medicines store
      if (!db.objectStoreNames.contains(STORES.MEDICINES)) {
        const medicinesStore = db.createObjectStore(STORES.MEDICINES, { keyPath: "id" })
        medicinesStore.createIndex("name", "name", { unique: false })
        medicinesStore.createIndex("category", "category", { unique: false })
        medicinesStore.createIndex("manufacturer", "manufacturer", { unique: false })
      }

      // Create prescriptions store
      if (!db.objectStoreNames.contains(STORES.PRESCRIPTIONS)) {
        const prescriptionsStore = db.createObjectStore(STORES.PRESCRIPTIONS, { keyPath: "id" })
        prescriptionsStore.createIndex("patientId", "patientId", { unique: false })
        prescriptionsStore.createIndex("patientName", "patientName", { unique: false })
        prescriptionsStore.createIndex("createdAt", "createdAt", { unique: false })
      }
    }
  })
}
