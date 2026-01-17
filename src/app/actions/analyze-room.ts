"use server"

import { GoogleGenerativeAI } from "@google/generative-ai"
import { AnalysisResult, VibeType } from "@/lib/types"
import { getRandomProducts, getRandomVibe } from "@/lib/data/mock-products"

const MOCK_MODE = process.env.MOCK_MODE === "true"

async function mockAnalyze(): Promise<AnalysisResult> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 2000))

  const vibe = getRandomVibe() as VibeType
  const products = getRandomProducts(vibe, 4)

  return {
    vibe,
    products,
    colorPalette: ["#F5F5F5", "#333333", "#8B7355", "#556B2F"],
    suggestions: [
      "Consider adding more natural light",
      "A statement piece would complement your style",
      "Layering textures will enhance the ambiance",
    ],
  }
}

async function realAnalyze(imageBase64: string): Promise<AnalysisResult> {
  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY is not configured")
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

  const prompt = `Analyze this room image and determine its interior design style.

  Return a JSON response with the following structure:
  {
    "vibe": "one of: Minimalist, Industrial, Mid-Century Modern, Scandinavian, Bohemian",
    "colorPalette": ["array of 4 hex color codes found in the room"],
    "suggestions": ["array of 3 design improvement suggestions"]
  }

  Only return valid JSON, no markdown or additional text.`

  try {
    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          mimeType: "image/jpeg",
          data: imageBase64,
        },
      },
    ])

    const response = result.response.text()
    // Clean up potential markdown formatting
    const cleanJson = response.replace(/```json\n?|\n?```/g, "").trim()
    const parsed = JSON.parse(cleanJson)

    // Validate and normalize the vibe
    const validVibes: VibeType[] = [
      "Minimalist",
      "Industrial",
      "Mid-Century Modern",
      "Scandinavian",
      "Bohemian",
    ]

    let detectedVibe: VibeType = "Minimalist"
    if (validVibes.includes(parsed.vibe)) {
      detectedVibe = parsed.vibe
    } else {
      // Try to match partial strings
      const lowerVibe = parsed.vibe?.toLowerCase() || ""
      if (lowerVibe.includes("minimal")) detectedVibe = "Minimalist"
      else if (lowerVibe.includes("industrial")) detectedVibe = "Industrial"
      else if (lowerVibe.includes("mid-century") || lowerVibe.includes("modern"))
        detectedVibe = "Mid-Century Modern"
      else if (lowerVibe.includes("scandinavian") || lowerVibe.includes("nordic"))
        detectedVibe = "Scandinavian"
      else if (lowerVibe.includes("boho") || lowerVibe.includes("bohemian"))
        detectedVibe = "Bohemian"
    }

    const products = getRandomProducts(detectedVibe, 4)

    return {
      vibe: detectedVibe,
      products,
      colorPalette: parsed.colorPalette || ["#F5F5F5", "#333333", "#8B7355", "#556B2F"],
      suggestions: parsed.suggestions || [
        "Consider adding more accent pieces",
        "Lighting can enhance the ambiance",
        "Texture variation adds depth",
      ],
    }
  } catch (error) {
    console.error("Error analyzing image:", error)
    // Fallback to mock on error
    return mockAnalyze()
  }
}

export async function analyzeRoom(imageBase64: string): Promise<AnalysisResult> {
  if (MOCK_MODE) {
    return mockAnalyze()
  }
  return realAnalyze(imageBase64)
}
