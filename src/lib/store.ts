import { create } from "zustand"
import { AppStep, CartItem, Product, VibeType } from "./types"

interface AppState {
  // Navigation state
  currentStep: AppStep
  setStep: (step: AppStep) => void

  // Image state
  uploadedImage: string | null
  setImage: (image: string | null) => void

  // Analysis state
  detectedVibe: VibeType | null
  setVibe: (vibe: VibeType | null) => void

  // Products state
  recommendedProducts: Product[]
  setProducts: (products: Product[]) => void

  // Cart state
  cart: CartItem[]
  addToCart: (product: Product) => void
  removeFromCart: (productId: string) => void
  updateCartItemPrice: (productId: string, newPrice: number) => void
  clearCart: () => void
  getCartTotal: () => number
  getCartCount: () => number

  // Chat state
  isChatOpen: boolean
  setChatOpen: (open: boolean) => void

  // Reset state
  reset: () => void
}

const initialState = {
  currentStep: "upload" as AppStep,
  uploadedImage: null,
  detectedVibe: null,
  recommendedProducts: [],
  cart: [],
  isChatOpen: false,
}

export const useAppStore = create<AppState>((set, get) => ({
  ...initialState,

  setStep: (step) => set({ currentStep: step }),

  setImage: (image) => set({ uploadedImage: image }),

  setVibe: (vibe) => set({ detectedVibe: vibe }),

  setProducts: (products) => set({ recommendedProducts: products }),

  addToCart: (product) =>
    set((state) => {
      const existingItem = state.cart.find((item) => item.id === product.id)
      if (existingItem) {
        return {
          cart: state.cart.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        }
      }
      return {
        cart: [...state.cart, { ...product, quantity: 1 }],
      }
    }),

  removeFromCart: (productId) =>
    set((state) => ({
      cart: state.cart.filter((item) => item.id !== productId),
    })),

  updateCartItemPrice: (productId, newPrice) =>
    set((state) => ({
      cart: state.cart.map((item) =>
        item.id === productId ? { ...item, negotiatedPrice: newPrice } : item
      ),
    })),

  clearCart: () => set({ cart: [] }),

  getCartTotal: () => {
    const { cart } = get()
    return cart.reduce(
      (total, item) =>
        total + (item.negotiatedPrice ?? item.price) * item.quantity,
      0
    )
  },

  getCartCount: () => {
    const { cart } = get()
    return cart.reduce((count, item) => count + item.quantity, 0)
  },

  setChatOpen: (open) => set({ isChatOpen: open }),

  reset: () => set(initialState),
}))
