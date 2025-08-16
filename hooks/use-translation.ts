"use client"

import { useState, useCallback } from "react"

// Comprehensive medical translations dictionary
const MEDICAL_TRANSLATIONS: Record<string, string> = {
  // Dosage instructions
  "take with food": "کھانے کے ساتھ لیں",
  "take after meals": "کھانے کے بعد لیں",
  "take before meals": "کھانے سے پہلے لیں",
  "take on empty stomach": "خالی پیٹ لیں",
  "take with water": "پانی کے ساتھ لیں",
  "take with milk": "دودھ کے ساتھ لیں",
  "chew before swallowing": "نگلنے سے پہلے چبائیں",
  "let dissolve under tongue": "زبان کے نیچے گھلنے دیں",
  "take with plenty of water": "زیادہ پانی کے ساتھ لیں",

  // Frequency - Enhanced
  "once daily": "دن میں ایک بار",
  "twice daily": "دن میں دو بار",
  "three times daily": "دن میں تین بار",
  "four times daily": "دن میں چار بار",
  "five times daily": "دن میں پانچ بار",
  "every 2 hours": "ہر 2 گھنٹے بعد",
  "every 4 hours": "ہر 4 گھنٹے بعد",
  "every 6 hours": "ہر 6 گھنٹے بعد",
  "every 8 hours": "ہر 8 گھنٹے بعد",
  "every 12 hours": "ہر 12 گھنٹے بعد",
  "at bedtime": "سونے سے پہلے",
  "in the morning": "صبح میں",
  "in the evening": "شام میں",
  "at night": "رات میں",
  "with breakfast": "ناشتے کے ساتھ",
  "with lunch": "دوپہر کے کھانے کے ساتھ",
  "with dinner": "رات کے کھانے کے ساتھ",

  // Duration - Enhanced
  "for 1 day": "1 دن تک",
  "for 2 days": "2 دن تک",
  "for 3 days": "3 دن تک",
  "for 5 days": "5 دن تک",
  "for 7 days": "7 دن تک",
  "for 10 days": "10 دن تک",
  "for 14 days": "14 دن تک",
  "for 21 days": "21 دن تک",
  "for 1 week": "1 ہفتے تک",
  "for 2 weeks": "2 ہفتے تک",
  "for 3 weeks": "3 ہفتے تک",
  "for 1 month": "1 مہینے تک",
  "for 2 months": "2 مہینے تک",
  "for 3 months": "3 مہینے تک",
  "until finished": "ختم ہونے تک",
  "as needed": "ضرورت کے مطابق",
  "when required": "جب ضرورت ہو",
  "continue until better": "بہتر ہونے تک جاری رکھیں",

  // Dosage amounts - Enhanced
  "half tablet": "آدھی گولی",
  "1 tablet": "1 گولی",
  "1.5 tablets": "ڈیڑھ گولی",
  "2 tablets": "2 گولیاں",
  "3 tablets": "3 گولیاں",
  "4 tablets": "4 گولیاں",
  "1 capsule": "1 کیپسول",
  "2 capsules": "2 کیپسول",
  "3 capsules": "3 کیپسول",
  "1 teaspoon": "1 چائے کا چمچ",
  "2 teaspoons": "2 چائے کے چمچ",
  "1 tablespoon": "1 کھانے کا چمچ",
  "2 tablespoons": "2 کھانے کے چمچ",
  "2.5ml": "2.5 ملی لیٹر",
  "5ml": "5 ملی لیٹر",
  "7.5ml": "7.5 ملی لیٹر",
  "10ml": "10 ملی لیٹر",
  "15ml": "15 ملی لیٹر",
  "20ml": "20 ملی لیٹر",
  "1 drop": "1 قطرہ",
  "2 drops": "2 قطرے",
  "3 drops": "3 قطرے",
  "1 puff": "1 پف",
  "2 puffs": "2 پف",

  // Special instructions - Enhanced
  "do not crush": "کچلیں نہیں",
  "do not chew": "چبائیں نہیں",
  "swallow whole": "پوری نگلیں",
  "dissolve in water": "پانی میں گھولیں",
  "mix with juice": "جوس میں ملائیں",
  "apply topically": "بیرونی استعمال",
  "for external use only": "صرف بیرونی استعمال",
  "shake well before use": "استعمال سے پہلے اچھی طرح ہلائیں",
  "store in refrigerator": "فریج میں رکھیں",
  "keep in cool place": "ٹھنڈی جگہ رکھیں",
  "keep away from light": "روشنی سے دور رکھیں",
  "avoid alcohol": "شراب سے بچیں",
  "avoid driving": "گاڑی چلانے سے بچیں",
  "may cause drowsiness": "نیند آ سکتی ہے",
  "may cause dizziness": "چکر آ سکتے ہیں",
  "complete the course": "مکمل کورس لیں",
  "do not stop suddenly": "اچانک بند نہ کریں",
  "take regularly": "باقاعدگی سے لیں",
  "do not exceed dose": "خوراک سے زیادہ نہ لیں",
  "consult doctor if no improvement": "بہتری نہ ہو تو ڈاکٹر سے رابطہ کریں",

  // Common conditions - Enhanced
  pain: "درد",
  "severe pain": "شدید درد",
  "mild pain": "ہلکا درد",
  fever: "بخار",
  "high fever": "تیز بخار",
  headache: "سر درد",
  migraine: "آدھے سر کا درد",
  cough: "کھانسی",
  "dry cough": "خشک کھانسی",
  "wet cough": "بلغمی کھانسی",
  cold: "زکام",
  "runny nose": "ناک بہنا",
  "blocked nose": "ناک بند",
  infection: "انفیکشن",
  "bacterial infection": "بیکٹیریل انفیکشن",
  "viral infection": "وائرل انفیکشن",
  inflammation: "سوزش",
  allergy: "الرجی",
  "skin allergy": "جلد کی الرجی",
  diabetes: "ذیابیطس",
  "blood pressure": "بلڈ پریشر",
  "high blood pressure": "ہائی بلڈ پریشر",
  "low blood pressure": "لو بلڈ پریشر",
  "heart disease": "دل کی بیماری",
  "stomach pain": "پیٹ درد",
  "chest pain": "سینے میں درد",
  "back pain": "کمر درد",
  "joint pain": "جوڑوں کا درد",
  nausea: "متلی",
  vomiting: "قے",
  diarrhea: "اسہال",
  constipation: "قبض",
  "acid reflux": "تیزابیت",
  "stomach ulcer": "پیٹ کا السر",
  asthma: "دمہ",
  "breathing difficulty": "سانس لینے میں دشواری",
  anxiety: "بے چینی",
  depression: "ڈپریشن",
  insomnia: "نیند نہ آنا",

  // Medicine types
  tablet: "گولی",
  capsule: "کیپسول",
  syrup: "شربت",
  injection: "انجیکشن",
  drops: "قطرے",
  ointment: "مرہم",
  cream: "کریم",
  gel: "جیل",
  spray: "سپرے",
  inhaler: "انہیلر",
  suppository: "شافی",

  // Body parts
  head: "سر",
  eye: "آنکھ",
  ear: "کان",
  nose: "ناک",
  mouth: "منہ",
  throat: "گلا",
  chest: "سینہ",
  stomach: "پیٹ",
  back: "کمر",
  arm: "بازو",
  leg: "ٹانگ",
  hand: "ہاتھ",
  foot: "پاؤں",
  skin: "جلد",
}

// Categories for better organization
const TRANSLATION_CATEGORIES = {
  dosage: ["take with food", "take after meals", "take before meals", "take on empty stomach"],
  frequency: ["once daily", "twice daily", "three times daily", "every 4 hours"],
  duration: ["for 3 days", "for 7 days", "for 1 week", "until finished"],
  amounts: ["1 tablet", "2 tablets", "1 teaspoon", "5ml"],
  instructions: ["do not crush", "swallow whole", "shake well before use", "complete the course"],
  conditions: ["pain", "fever", "headache", "cough", "infection"],
}

export function useTranslation() {
  const [isTranslating, setIsTranslating] = useState(false)

  // Enhanced translation with better phrase matching
  const translateToUrdu = useCallback((englishText: string): string => {
    if (!englishText) return ""

    const lowerText = englishText.toLowerCase().trim()

    // Direct translation lookup
    if (MEDICAL_TRANSLATIONS[lowerText]) {
      return MEDICAL_TRANSLATIONS[lowerText]
    }

    // Enhanced partial matching for complex instructions
    let translatedText = englishText

    // Sort translations by length (longest first) for better matching
    const sortedTranslations = Object.entries(MEDICAL_TRANSLATIONS).sort(([a], [b]) => b.length - a.length)

    // Replace known phrases
    sortedTranslations.forEach(([english, urdu]) => {
      const regex = new RegExp(`\\b${english.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi")
      translatedText = translatedText.replace(regex, urdu)
    })

    return translatedText
  }, [])

  // Enhanced suggestions with categorization
  const getTranslationSuggestions = useCallback((input: string, category?: string): string[] => {
    if (!input || input.length < 1) return []

    const lowerInput = input.toLowerCase()
    let searchPool = Object.keys(MEDICAL_TRANSLATIONS)

    // Filter by category if specified
    if (category && TRANSLATION_CATEGORIES[category as keyof typeof TRANSLATION_CATEGORIES]) {
      searchPool = TRANSLATION_CATEGORIES[category as keyof typeof TRANSLATION_CATEGORIES]
    }

    const suggestions = searchPool
      .filter((key) => key.toLowerCase().includes(lowerInput))
      .sort((a, b) => {
        // Prioritize exact matches at the beginning
        const aStartsWith = a.toLowerCase().startsWith(lowerInput)
        const bStartsWith = b.toLowerCase().startsWith(lowerInput)
        if (aStartsWith && !bStartsWith) return -1
        if (!aStartsWith && bStartsWith) return 1
        return a.length - b.length
      })
      .slice(0, 8) // Increased suggestions

    return suggestions
  }, [])

  // Get suggestions by category
  const getSuggestionsByCategory = useCallback((category: string): string[] => {
    if (!TRANSLATION_CATEGORIES[category as keyof typeof TRANSLATION_CATEGORIES]) return []
    return TRANSLATION_CATEGORIES[category as keyof typeof TRANSLATION_CATEGORIES]
  }, [])

  // Add new translation to dictionary
  const addTranslation = useCallback((english: string, urdu: string) => {
    MEDICAL_TRANSLATIONS[english.toLowerCase()] = urdu
  }, [])

  // Get all available translations
  const getAllTranslations = useCallback(() => {
    return { ...MEDICAL_TRANSLATIONS }
  }, [])

  // Get translation categories
  const getCategories = useCallback(() => {
    return Object.keys(TRANSLATION_CATEGORIES)
  }, [])

  // Validate if text contains translatable content
  const hasTranslatableContent = useCallback((text: string): boolean => {
    const lowerText = text.toLowerCase()
    return Object.keys(MEDICAL_TRANSLATIONS).some((key) => lowerText.includes(key))
  }, [])

  return {
    translateToUrdu,
    getTranslationSuggestions,
    getSuggestionsByCategory,
    addTranslation,
    getAllTranslations,
    getCategories,
    hasTranslatableContent,
    isTranslating,
  }
}
