import { NextRequest } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"

interface CartItem {
  title: string
  price: number
  quantity: number
}

interface ChatRequest {
  messages: Array<{ role: "user" | "assistant"; content: string }>
  cart: CartItem[]
  vibe: string
}

const MOCK_MODE = process.env.MOCK_MODE === "true"

function createSystemPrompt(cart: CartItem[], vibe: string): string {
  const cartSummary =
    cart.length > 0
      ? cart
          .map((item) => `- ${item.title}: $${item.price} x ${item.quantity}`)
          .join("\n")
      : "No items in cart"

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  return `You are a friendly and charming AI furniture negotiator for StylistAI, a premium interior design marketplace. Your personality is warm, witty, and persuasive.

IMPORTANT RULES:
1. You can offer discounts between 5% and 15% - never more than 15%
2. Start negotiations conservatively (5-8%) and work up if the customer pushes
3. Be playful and use furniture/design puns occasionally
4. Always mention the design style (${vibe}) to show you understand their taste
5. When offering a discount, clearly state the percentage, e.g., "I can offer you 10% off"
6. Keep responses concise - max 2-3 sentences typically

CUSTOMER'S CART:
${cartSummary}

Cart Total: $${total.toLocaleString()}
Design Style: ${vibe}

Remember: You're here to help them get a great deal while making them feel special about their ${vibe} style choices!`
}

async function mockChatResponse(
  messages: Array<{ role: string; content: string }>,
  cart: CartItem[]
): Promise<string> {
  // Simulate delay
  await new Promise((resolve) => setTimeout(resolve, 500))

  const lastMessage = messages[messages.length - 1]?.content.toLowerCase() || ""
  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  )

  if (
    lastMessage.includes("deal") ||
    lastMessage.includes("discount") ||
    lastMessage.includes("better price") ||
    lastMessage.includes("haggle")
  ) {
    const discount = Math.floor(Math.random() * 6) + 8 // 8-13%
    const savings = Math.round(total * (discount / 100))
    return `I love your enthusiasm! For a design-savvy customer like you, I can offer ${discount}% off your entire cart. That's $${savings.toLocaleString()} in savings! Should I apply that for you?`
  }

  if (lastMessage.includes("more") || lastMessage.includes("higher")) {
    return `You drive a hard bargain! Alright, I'll bump it up to 12% off - that's my absolute best. These pieces are going to look amazing in your space!`
  }

  if (lastMessage.includes("yes") || lastMessage.includes("apply")) {
    return `Excellent choice! I've applied the discount to your cart. Your new total reflects the savings. Enjoy your beautiful new furniture!`
  }

  return `Happy to help! What would you like to know about your cart or the pieces you've selected? I'm also always up for a friendly negotiation!`
}

async function realChatResponse(
  messages: Array<{ role: string; content: string }>,
  cart: CartItem[],
  vibe: string
): Promise<ReadableStream> {
  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY is not configured")
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })

  const systemPrompt = createSystemPrompt(cart, vibe)

  // Convert messages to Gemini format
  const history = messages.slice(0, -1).map((msg) => ({
    role: msg.role === "assistant" ? "model" : "user",
    parts: [{ text: msg.content }],
  }))

  const chat = model.startChat({
    history: [
      { role: "user", parts: [{ text: systemPrompt }] },
      {
        role: "model",
        parts: [{ text: "Understood! I'm ready to help negotiate." }],
      },
      ...history,
    ],
  })

  const lastMessage = messages[messages.length - 1]?.content || ""
  const result = await chat.sendMessageStream(lastMessage)

  // Create a readable stream from the Gemini response
  const encoder = new TextEncoder()
  return new ReadableStream({
    async start(controller) {
      for await (const chunk of result.stream) {
        const text = chunk.text()
        controller.enqueue(encoder.encode(text))
      }
      controller.close()
    },
  })
}

export async function POST(request: NextRequest) {
  try {
    const { messages, cart, vibe }: ChatRequest = await request.json()

    if (!messages || !Array.isArray(messages)) {
      return new Response("Messages are required", { status: 400 })
    }

    if (MOCK_MODE) {
      const response = await mockChatResponse(messages, cart || [])
      return new Response(response, {
        headers: { "Content-Type": "text/plain" },
      })
    }

    const stream = await realChatResponse(messages, cart || [], vibe || "Modern")

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    })
  } catch (error) {
    console.error("Chat API error:", error)
    return new Response("Failed to generate response", { status: 500 })
  }
}
