"use client"

import { AnimatePresence, motion } from "framer-motion"
import { useAppStore } from "@/lib/store"
import { RoomScanner } from "@/components/room-scanner"
import { ProductCarousel } from "@/components/product-carousel"
import { AgentChat } from "@/components/agent-chat"

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
}

export default function Home() {
  const { currentStep } = useAppStore()

  return (
    <div className="container mx-auto px-4">
      <AnimatePresence mode="wait">
        {(currentStep === "upload" || currentStep === "scanning") && (
          <motion.div
            key="scanner"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="flex min-h-[70vh] items-center justify-center"
          >
            <RoomScanner />
          </motion.div>
        )}

        {(currentStep === "results" || currentStep === "negotiation") && (
          <motion.div
            key="results"
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.3 }}
            className="py-8"
          >
            <ProductCarousel />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat widget available after results */}
      {(currentStep === "results" || currentStep === "negotiation") && (
        <AgentChat />
      )}
    </div>
  )
}
