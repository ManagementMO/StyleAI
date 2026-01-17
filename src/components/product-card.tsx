"use client"

import { motion } from "framer-motion"
import { Plus, Check } from "lucide-react"
import { Product } from "@/lib/types"
import { useAppStore } from "@/lib/store"
import { cn } from "@/lib/utils"

interface ProductCardProps {
  product: Product
  index: number
}

export function ProductCard({ product, index }: ProductCardProps) {
  const { cart, addToCart } = useAppStore()
  const isInCart = cart.some((item) => item.id === product.id)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={{ scale: 1.03 }}
      className="glass-card overflow-hidden flex-shrink-0 w-72 scroll-snap-item"
    >
      {/* Image */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={product.image}
          alt={product.title}
          className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Vibe badge */}
        <span className="absolute top-3 left-3 px-2 py-1 text-xs font-medium rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/80">
          {product.vibe}
        </span>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-semibold text-white mb-1 truncate">{product.title}</h3>
        <p className="text-white/50 text-sm line-clamp-2 mb-3 h-10">
          {product.description}
        </p>

        <div className="flex items-center justify-between">
          <span className="text-xl font-bold gradient-text">
            ${product.price.toLocaleString()}
          </span>

          <button
            onClick={() => !isInCart && addToCart(product)}
            disabled={isInCart}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
              isInCart
                ? "bg-green-500/20 text-green-400 cursor-default"
                : "gradient-button"
            )}
          >
            {isInCart ? (
              <>
                <Check className="h-4 w-4" />
                Added
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  )
}
