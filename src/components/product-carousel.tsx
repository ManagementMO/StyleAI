"use client"

import { motion } from "framer-motion"
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react"
import { useRef } from "react"
import { useAppStore } from "@/lib/store"
import { ProductCard } from "./product-card"
import { cn } from "@/lib/utils"

export function ProductCarousel() {
  const { detectedVibe, recommendedProducts, setStep, reset } = useAppStore()
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const scrollAmount = direction === "left" ? -300 : 300
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" })
    }
  }

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <p className="text-white/50 text-sm mb-2">Detected Style</p>
        <h2 className="text-3xl font-bold">
          <span className="gradient-text">{detectedVibe}</span>
        </h2>
        <p className="text-white/40 mt-2 max-w-md mx-auto">
          Based on your room analysis, here are furniture pieces that match your style
        </p>
      </motion.div>

      {/* Carousel container */}
      <div className="relative">
        {/* Scroll buttons */}
        <button
          onClick={() => scroll("left")}
          className={cn(
            "absolute left-0 top-1/2 -translate-y-1/2 z-10",
            "h-10 w-10 rounded-full flex items-center justify-center",
            "bg-white/10 backdrop-blur-md border border-white/20",
            "text-white/70 hover:text-white hover:bg-white/20 transition-all",
            "-translate-x-1/2"
          )}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>

        <button
          onClick={() => scroll("right")}
          className={cn(
            "absolute right-0 top-1/2 -translate-y-1/2 z-10",
            "h-10 w-10 rounded-full flex items-center justify-center",
            "bg-white/10 backdrop-blur-md border border-white/20",
            "text-white/70 hover:text-white hover:bg-white/20 transition-all",
            "translate-x-1/2"
          )}
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        {/* Products scroll container */}
        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto scroll-snap-x py-4 px-2 scrollbar-hide"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {recommendedProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="flex justify-center gap-4 mt-8"
      >
        <button
          onClick={() => {
            reset()
          }}
          className={cn(
            "flex items-center gap-2 px-6 py-3 rounded-full",
            "bg-white/5 border border-white/10 text-white/70",
            "hover:bg-white/10 hover:border-white/20 transition-all"
          )}
        >
          <RefreshCw className="h-4 w-4" />
          Scan Another Room
        </button>

        <button
          onClick={() => setStep("negotiation")}
          className="gradient-button flex items-center gap-2"
        >
          Negotiate Prices
        </button>
      </motion.div>
    </div>
  )
}
