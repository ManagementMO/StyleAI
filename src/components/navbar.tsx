"use client"

import { ShoppingCart, Sparkles } from "lucide-react"
import { useAppStore } from "@/lib/store"
import { cn } from "@/lib/utils"

export function Navbar() {
  const { cart, setChatOpen, isChatOpen } = useAppStore()
  const cartCount = cart.reduce((count, item) => count + item.quantity, 0)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 p-4">
      <div className="mx-auto max-w-6xl">
        <div className="glass-card flex items-center justify-between px-6 py-4">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-purple-400" />
            <span className="text-xl font-semibold tracking-tight">
              <span className="gradient-text">Stylist</span>
              <span className="text-white/80">AI</span>
            </span>
          </div>

          {/* Cart Button */}
          <button
            onClick={() => setChatOpen(!isChatOpen)}
            className={cn(
              "relative flex items-center gap-2 rounded-full px-4 py-2 transition-all",
              "bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20"
            )}
          >
            <ShoppingCart className="h-5 w-5 text-white/70" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-xs font-medium text-white">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </nav>
  )
}
