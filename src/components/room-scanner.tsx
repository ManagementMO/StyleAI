"use client"

import { useCallback, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Upload, Image as ImageIcon, Loader2 } from "lucide-react"
import { useAppStore } from "@/lib/store"
import { analyzeRoom } from "@/app/actions/analyze-room"
import { cn } from "@/lib/utils"

const scanningStatuses = [
  "Analyzing spatial geometry...",
  "Detecting lighting conditions...",
  "Identifying furniture styles...",
  "Matching design patterns...",
]

export function RoomScanner() {
  const { currentStep, setStep, setImage, setVibe, setProducts, uploadedImage } =
    useAppStore()
  const [isDragging, setIsDragging] = useState(false)
  const [statusIndex, setStatusIndex] = useState(0)

  const handleFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        alert("Please upload an image file")
        return
      }

      // Convert to base64
      const reader = new FileReader()
      reader.onload = async (e) => {
        const base64 = e.target?.result as string
        setImage(base64)
        setStep("scanning")

        // Animate through status messages
        const statusInterval = setInterval(() => {
          setStatusIndex((prev) => (prev + 1) % scanningStatuses.length)
        }, 600)

        try {
          // Extract just the base64 data without the data URL prefix
          const base64Data = base64.split(",")[1]
          const result = await analyzeRoom(base64Data)

          clearInterval(statusInterval)
          setVibe(result.vibe)
          setProducts(result.products)
          setStep("results")
        } catch (error) {
          clearInterval(statusInterval)
          console.error("Analysis error:", error)
          setStep("upload")
          setImage(null)
        }
      }
      reader.readAsDataURL(file)
    },
    [setImage, setStep, setVibe, setProducts]
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFile(file)
    },
    [handleFile]
  )

  if (currentStep === "scanning") {
    return (
      <div className="flex flex-col items-center justify-center gap-8">
        {/* Image preview with scanning overlay */}
        <div className="relative overflow-hidden rounded-2xl">
          {uploadedImage && (
            <img
              src={uploadedImage}
              alt="Room being analyzed"
              className="max-h-[400px] w-auto object-contain opacity-70"
            />
          )}

          {/* Scanning line */}
          <motion.div
            className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent"
            initial={{ top: "0%" }}
            animate={{ top: "100%" }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear",
            }}
          />

          {/* Corner brackets */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-4 left-4 h-8 w-8 border-l-2 border-t-2 border-purple-400" />
            <div className="absolute top-4 right-4 h-8 w-8 border-r-2 border-t-2 border-purple-400" />
            <div className="absolute bottom-4 left-4 h-8 w-8 border-l-2 border-b-2 border-purple-400" />
            <div className="absolute bottom-4 right-4 h-8 w-8 border-r-2 border-b-2 border-purple-400" />
          </div>
        </div>

        {/* Status text */}
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-purple-400" />
          <AnimatePresence mode="wait">
            <motion.p
              key={statusIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-white/60 text-sm"
            >
              {scanningStatuses[statusIndex]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center gap-8">
      {/* Title */}
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight mb-3">
          <span className="gradient-text">AI-Powered</span>
          <span className="text-white"> Room Analysis</span>
        </h1>
        <p className="text-white/50 max-w-md">
          Upload a photo of your room and let AI detect your design style and
          recommend matching furniture
        </p>
      </div>

      {/* Upload dropzone */}
      <label
        onDragOver={(e) => {
          e.preventDefault()
          setIsDragging(true)
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={cn(
          "relative flex flex-col items-center justify-center gap-4 w-full max-w-xl aspect-[4/3] rounded-2xl cursor-pointer transition-all duration-300",
          "border-2 border-dashed",
          isDragging
            ? "border-purple-400 bg-purple-500/10"
            : "border-white/20 bg-white/5 hover:border-white/40 hover:bg-white/10"
        )}
      >
        <input
          type="file"
          accept="image/*"
          onChange={handleFileInput}
          className="absolute inset-0 opacity-0 cursor-pointer"
        />

        <div
          className={cn(
            "rounded-full p-4 transition-colors",
            isDragging ? "bg-purple-500/20" : "bg-white/5"
          )}
        >
          {isDragging ? (
            <ImageIcon className="h-8 w-8 text-purple-400" />
          ) : (
            <Upload className="h-8 w-8 text-white/40" />
          )}
        </div>

        <div className="text-center">
          <p className="text-white/70 font-medium">
            {isDragging ? "Drop your image here" : "Drag and drop your room photo"}
          </p>
          <p className="text-white/40 text-sm mt-1">or click to browse</p>
        </div>

        <p className="text-white/30 text-xs">Supports JPG, PNG, WebP</p>
      </label>
    </div>
  )
}
