import { Product } from "../types"

export const mockProducts: Product[] = [
  // Minimalist
  {
    id: "min-sofa-1",
    title: "Zen Cloud Sofa",
    price: 1899,
    description: "Clean lines and neutral tones define this minimalist masterpiece. Perfect for creating serene living spaces.",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
    vibe: "Minimalist",
  },
  {
    id: "min-lamp-1",
    title: "Pure Light Floor Lamp",
    price: 289,
    description: "Sleek and simple, this floor lamp embodies minimalist design with its clean geometric form.",
    image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&q=80",
    vibe: "Minimalist",
  },

  // Industrial
  {
    id: "ind-chair-1",
    title: "Foundry Metal Chair",
    price: 449,
    description: "Raw steel meets comfort in this industrial-inspired dining chair with genuine leather seat.",
    image: "https://images.unsplash.com/photo-1503602642458-232111445657?w=800&q=80",
    vibe: "Industrial",
  },
  {
    id: "ind-lamp-1",
    title: "Edison Pipe Pendant",
    price: 199,
    description: "Exposed bulbs and iron pipes create the perfect industrial ambiance for modern lofts.",
    image: "https://images.unsplash.com/photo-1524484485831-a92ffc0de03f?w=800&q=80",
    vibe: "Industrial",
  },

  // Mid-Century Modern
  {
    id: "mcm-sofa-1",
    title: "Retro Velvet Lounger",
    price: 2199,
    description: "Channel the 1960s with this iconic velvet sofa featuring tapered wooden legs and curved silhouette.",
    image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800&q=80",
    vibe: "Mid-Century Modern",
  },
  {
    id: "mcm-chair-1",
    title: "Eames Style Armchair",
    price: 799,
    description: "A timeless classic that brings mid-century elegance to any room. Molded plywood with walnut finish.",
    image: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=800&q=80",
    vibe: "Mid-Century Modern",
  },

  // Scandinavian
  {
    id: "scand-rug-1",
    title: "Nordic Wool Rug",
    price: 599,
    description: "Hand-woven from natural fibers, this cozy rug brings warmth and hygge to your space.",
    image: "https://images.unsplash.com/photo-1600166898405-da9535204843?w=800&q=80",
    vibe: "Scandinavian",
  },
  {
    id: "scand-chair-1",
    title: "Copenhagen Lounge Chair",
    price: 899,
    description: "Light oak frame with natural linen upholstery. The epitome of Scandinavian comfort.",
    image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80",
    vibe: "Scandinavian",
  },
  {
    id: "scand-lamp-1",
    title: "Aurora Pendant Light",
    price: 349,
    description: "Soft diffused light through handblown glass. Inspired by Nordic winter skies.",
    image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800&q=80",
    vibe: "Scandinavian",
  },

  // Bohemian
  {
    id: "boho-rug-1",
    title: "Marrakech Kilim Rug",
    price: 749,
    description: "Vibrant patterns and rich textures transport you to exotic destinations. Handcrafted artisan piece.",
    image: "https://images.unsplash.com/photo-1600166898405-da9535204843?w=800&q=80",
    vibe: "Bohemian",
  },
  {
    id: "boho-chair-1",
    title: "Rattan Peacock Chair",
    price: 549,
    description: "Statement piece featuring intricate rattan weaving. Brings bohemian spirit to any corner.",
    image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&q=80",
    vibe: "Bohemian",
  },
  {
    id: "boho-lamp-1",
    title: "Macrame Pendant Lamp",
    price: 179,
    description: "Handknotted cotton macrame shade casts beautiful shadow patterns. Free-spirited lighting.",
    image: "https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=800&q=80",
    vibe: "Bohemian",
  },
]

export const vibes = [
  "Minimalist",
  "Industrial",
  "Mid-Century Modern",
  "Scandinavian",
  "Bohemian",
] as const

export function getProductsByVibe(vibe: string): Product[] {
  return mockProducts.filter((product) => product.vibe === vibe)
}

export function getRandomVibe(): string {
  return vibes[Math.floor(Math.random() * vibes.length)]
}

export function getRandomProducts(vibe: string, count: number = 4): Product[] {
  const vibeProducts = getProductsByVibe(vibe)
  const shuffled = [...vibeProducts].sort(() => 0.5 - Math.random())

  // If not enough products for this vibe, supplement with others
  if (shuffled.length < count) {
    const otherProducts = mockProducts
      .filter((p) => p.vibe !== vibe)
      .sort(() => 0.5 - Math.random())
    return [...shuffled, ...otherProducts].slice(0, count)
  }

  return shuffled.slice(0, count)
}
