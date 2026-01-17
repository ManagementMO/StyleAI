export interface Product {
  id: string
  title: string
  price: number
  description: string
  image: string
  vibe: string
}

export type AppStep = "upload" | "scanning" | "results" | "negotiation"

export type VibeType =
  | "Minimalist"
  | "Industrial"
  | "Mid-Century Modern"
  | "Scandinavian"
  | "Bohemian"

export interface CartItem extends Product {
  quantity: number
  negotiatedPrice?: number
}

export interface AnalysisResult {
  vibe: VibeType
  products: Product[]
  colorPalette?: string[]
  suggestions?: string[]
}

export interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
}
