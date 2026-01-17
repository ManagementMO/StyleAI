"use client"

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { MessageCircle, X, Send, Sparkles, Loader2 } from "lucide-react"
import { useAppStore } from "@/lib/store"
import { cn } from "@/lib/utils"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
}

const vibeGreetings: Record<string, string> = {
  Minimalist:
    "I see you appreciate clean lines and simplicity! Let me help you find the perfect minimalist pieces at great prices.",
  Industrial:
    "Love the industrial aesthetic! Raw textures and bold metals - let's negotiate some deals on these statement pieces.",
  "Mid-Century Modern":
    "Ah, a fan of timeless mid-century design! These retro pieces have amazing character. Let's talk pricing.",
  Scandinavian:
    "Hygge vibes! Nordic design is all about cozy functionality. I'd love to help you get these pieces for less.",
  Bohemian:
    "Free-spirited style! These eclectic pieces are perfect for your boho haven. Let's haggle for the best deals.",
}

export function AgentChat() {
  const { isChatOpen, setChatOpen, cart, detectedVibe, updateCartItemPrice } =
    useAppStore()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Initialize greeting when chat opens
  useEffect(() => {
    if (isChatOpen && messages.length === 0 && detectedVibe) {
      const greeting = vibeGreetings[detectedVibe] || vibeGreetings.Minimalist
      const cartSummary =
        cart.length > 0
          ? `\n\nI see you have ${cart.length} item(s) in your cart totaling $${cart
              .reduce((sum, item) => sum + item.price * item.quantity, 0)
              .toLocaleString()}. Want me to negotiate better prices?`
          : ""

      setMessages([
        {
          id: "greeting",
          role: "assistant",
          content: greeting + cartSummary,
        },
      ])
    }
  }, [isChatOpen, detectedVibe, cart, messages.length])

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsLoading(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          cart: cart.map((item) => ({
            title: item.title,
            price: item.price,
            quantity: item.quantity,
          })),
          vibe: detectedVibe,
        }),
      })

      if (!response.ok) throw new Error("Failed to get response")

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "",
      }

      setMessages((prev) => [...prev, assistantMessage])

      while (reader) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value)
        assistantMessage.content += chunk
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMessage.id
              ? { ...m, content: assistantMessage.content }
              : m
          )
        )
      }

      // Check if the AI offered a discount and apply it
      const discountMatch = assistantMessage.content.match(
        /(\d+)%\s*(?:off|discount)/i
      )
      if (discountMatch && cart.length > 0) {
        const discountPercent = parseInt(discountMatch[1])
        cart.forEach((item) => {
          const newPrice = Math.round(item.price * (1 - discountPercent / 100))
          updateCartItemPrice(item.id, newPrice)
        })
      }
    } catch (error) {
      console.error("Chat error:", error)
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content:
            "Sorry, I'm having trouble connecting. Please try again in a moment!",
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickHaggle = () => {
    setInput("Can you give me a better deal on these items?")
  }

  return (
    <>
      {/* Chat toggle button */}
      <AnimatePresence>
        {!isChatOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            onClick={() => setChatOpen(true)}
            className={cn(
              "fixed bottom-6 right-6 z-50",
              "h-14 w-14 rounded-full",
              "bg-gradient-to-r from-indigo-500 to-purple-500",
              "flex items-center justify-center",
              "shadow-lg shadow-purple-500/30",
              "hover:shadow-purple-500/50 transition-shadow"
            )}
          >
            <MessageCircle className="h-6 w-6 text-white" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat window */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={cn(
              "fixed bottom-6 right-6 z-50",
              "w-96 h-[500px] max-h-[80vh]",
              "glass-card flex flex-col overflow-hidden"
            )}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-sm">
                    Price Negotiator
                  </h3>
                  <p className="text-white/40 text-xs">AI-powered haggling</p>
                </div>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="p-1 rounded-full hover:bg-white/10 transition-colors"
              >
                <X className="h-5 w-5 text-white/60" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex",
                    message.role === "user" ? "justify-end" : "justify-start"
                  )}
                >
                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-4 py-2 text-sm",
                      message.role === "user"
                        ? "bg-gradient-to-r from-indigo-500 to-purple-500 text-white"
                        : "bg-white/10 text-white/90"
                    )}
                  >
                    {message.content}
                  </div>
                </motion.div>
              ))}

              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/10 rounded-2xl px-4 py-2">
                    <Loader2 className="h-4 w-4 animate-spin text-white/60" />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick action */}
            {cart.length > 0 && messages.length <= 1 && (
              <div className="px-4 pb-2">
                <button
                  onClick={handleQuickHaggle}
                  className={cn(
                    "w-full py-2 rounded-full text-sm",
                    "bg-white/5 border border-white/10 text-white/70",
                    "hover:bg-white/10 transition-colors"
                  )}
                >
                  Haggle for better prices
                </button>
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="p-4 border-t border-white/10"
            >
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type a message..."
                  className={cn(
                    "flex-1 px-4 py-2 rounded-full text-sm",
                    "bg-white/5 border border-white/10 text-white",
                    "placeholder:text-white/30",
                    "focus:outline-none focus:border-white/30"
                  )}
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center",
                    "bg-gradient-to-r from-indigo-500 to-purple-500",
                    "disabled:opacity-50 transition-opacity"
                  )}
                >
                  <Send className="h-4 w-4 text-white" />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
