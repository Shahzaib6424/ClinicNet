"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useTranslation } from "@/hooks/use-translation"
import { Languages, Copy, Check } from "lucide-react"

interface TranslationHelperProps {
  onTranslationSelect: (translation: string) => void
}

export function TranslationHelper({ onTranslationSelect }: TranslationHelperProps) {
  const [inputText, setInputText] = useState("")
  const [translatedText, setTranslatedText] = useState("")
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({})
  const { translateToUrdu, getTranslationSuggestions, getAllTranslations } = useTranslation()

  const handleTranslate = () => {
    const translation = translateToUrdu(inputText)
    setTranslatedText(translation)
  }

  const handleCopy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedStates((prev) => ({ ...prev, [key]: true }))
      setTimeout(() => {
        setCopiedStates((prev) => ({ ...prev, [key]: false }))
      }, 2000)
    } catch (error) {
      console.error("Failed to copy text:", error)
    }
  }

  const suggestions = getTranslationSuggestions(inputText)
  const commonTranslations = getAllTranslations()

  // Group common translations by category
  const translationCategories = {
    Dosage: ["1 tablet", "2 tablets", "1 capsule", "1 teaspoon", "5ml"],
    Frequency: ["once daily", "twice daily", "three times daily", "every 8 hours"],
    Timing: ["take with food", "take after meals", "take before meals", "at bedtime"],
    Duration: ["for 7 days", "for 1 week", "until finished", "as needed"],
    Instructions: ["swallow whole", "shake well before use", "complete the course", "avoid alcohol"],
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Languages className="w-5 h-5" />
          Translation Helper (English → Urdu)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Translation Input */}
        <div className="space-y-2">
          <div className="flex gap-2">
            <Input
              placeholder="Enter English instruction..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleTranslate()}
            />
            <Button onClick={handleTranslate} disabled={!inputText.trim()}>
              Translate
            </Button>
          </div>

          {translatedText && (
            <div className="p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-900">{translatedText}</span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopy(translatedText, "translated")}
                    className="flex items-center gap-1"
                  >
                    {copiedStates["translated"] ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                    {copiedStates["translated"] ? "Copied" : "Copy"}
                  </Button>
                  <Button size="sm" onClick={() => onTranslationSelect(translatedText)}>
                    Use
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Suggestions:</h4>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <Badge
                  key={suggestion}
                  variant="outline"
                  className="cursor-pointer hover:bg-slate-100"
                  onClick={() => {
                    setInputText(suggestion)
                    setTranslatedText(translateToUrdu(suggestion))
                  }}
                >
                  {suggestion}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Common Translations */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium">Common Medical Instructions:</h4>
          {Object.entries(translationCategories).map(([category, phrases]) => (
            <div key={category} className="space-y-2">
              <h5 className="text-xs font-medium text-slate-600 uppercase tracking-wide">{category}</h5>
              <div className="grid grid-cols-1 gap-2">
                {phrases.map((phrase) => (
                  <div key={phrase} className="flex items-center justify-between p-2 bg-slate-50 rounded text-sm">
                    <div className="flex-1">
                      <div className="font-medium">{phrase}</div>
                      <div className="text-slate-600">{commonTranslations[phrase]}</div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleCopy(commonTranslations[phrase], phrase)}
                        className="h-6 w-6 p-0"
                      >
                        {copiedStates[phrase] ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onTranslationSelect(commonTranslations[phrase])}
                        className="h-6 px-2 text-xs"
                      >
                        Use
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
