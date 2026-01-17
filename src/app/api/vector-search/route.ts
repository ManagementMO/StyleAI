import { NextRequest, NextResponse } from "next/server"
import { GoogleGenerativeAI } from "@google/generative-ai"
import { getProductsCollection } from "@/lib/db/mongodb"
import { mockProducts } from "@/lib/data/mock-products"

const MOCK_MODE = process.env.MOCK_MODE === "true"

async function generateEmbedding(text: string): Promise<number[]> {
  const apiKey = process.env.GOOGLE_API_KEY
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY is not configured")
  }

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: "text-embedding-004" })

  const result = await model.embedContent(text)
  return result.embedding.values
}

async function mockVectorSearch(query: string) {
  // Simple keyword matching for mock mode
  const queryLower = query.toLowerCase()

  const results = mockProducts.filter((product) => {
    const searchText =
      `${product.title} ${product.description} ${product.vibe}`.toLowerCase()
    return queryLower.split(" ").some((word) => searchText.includes(word))
  })

  // If no matches, return random products
  if (results.length === 0) {
    return mockProducts.slice(0, 4)
  }

  return results.slice(0, 4)
}

async function realVectorSearch(query: string) {
  try {
    const embedding = await generateEmbedding(query)
    const collection = await getProductsCollection()

    const results = await collection
      .aggregate([
        {
          $vectorSearch: {
            index: "product_embeddings",
            path: "embedding",
            queryVector: embedding,
            numCandidates: 100,
            limit: 4,
          },
        },
        {
          $project: {
            _id: 0,
            id: 1,
            title: 1,
            price: 1,
            description: 1,
            image: 1,
            vibe: 1,
            score: { $meta: "vectorSearchScore" },
          },
        },
      ])
      .toArray()

    return results
  } catch (error) {
    console.error("Vector search error:", error)
    // Fallback to mock search
    return mockVectorSearch(query)
  }
}

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json()

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Query is required" },
        { status: 400 }
      )
    }

    const results = MOCK_MODE
      ? await mockVectorSearch(query)
      : await realVectorSearch(query)

    return NextResponse.json({ products: results })
  } catch (error) {
    console.error("Vector search API error:", error)
    return NextResponse.json(
      { error: "Failed to search products" },
      { status: 500 }
    )
  }
}
