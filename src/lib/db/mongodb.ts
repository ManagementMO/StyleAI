import { MongoClient, Db } from "mongodb"

declare global {
  // eslint-disable-next-line no-var
  var _mongoClientPromise: Promise<MongoClient> | undefined
}

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  console.warn("MONGODB_URI not defined - MongoDB features will be disabled")
}

let client: MongoClient | null = null
let clientPromise: Promise<MongoClient> | null = null

function getMongoClient(): Promise<MongoClient> {
  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is not configured")
  }

  if (process.env.NODE_ENV === "development") {
    // In development, use a global variable to preserve the client across HMR
    if (!global._mongoClientPromise) {
      client = new MongoClient(MONGODB_URI)
      global._mongoClientPromise = client.connect()
    }
    return global._mongoClientPromise
  }

  // In production, create a new client
  if (!clientPromise) {
    client = new MongoClient(MONGODB_URI)
    clientPromise = client.connect()
  }
  return clientPromise
}

export async function getDatabase(dbName: string = "stylistai"): Promise<Db> {
  const client = await getMongoClient()
  return client.db(dbName)
}

export async function getProductsCollection() {
  const db = await getDatabase()
  return db.collection("products")
}

export { getMongoClient }
