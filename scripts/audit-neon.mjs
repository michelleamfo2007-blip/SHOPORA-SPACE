import "dotenv/config"
import pg from "pg"
import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"

const url = process.env.DATABASE_URL || ""
let dbHost = ""
try {
  dbHost = new URL(url.replace(/^postgresql:/, "http:")).hostname
} catch {
  dbHost = "invalid"
}

const pool = new Pool({ connectionString: url, ssl: { rejectUnauthorized: false } })
const db = new PrismaClient({ adapter: new PrismaPg(pool) })

const supabaseLogos = await db.store.count({ where: { logoUrl: { contains: "supabase.co" } } })
const products = await db.product.findMany({ select: { images: true } })
const supabaseImages = products.flatMap((p) => p.images).filter((u) => u?.includes("supabase.co")).length
const blobImages = products.flatMap((p) => p.images).filter((u) => u?.includes("blob.vercel-storage.com")).length

const variants = await db.productVariant.count({
  where: { imageUrl: { contains: "supabase.co" } },
})

console.log("--- Shopora DB audit ---")
console.log("DATABASE_URL host:", dbHost)
console.log("Provider:", dbHost.includes("neon.tech") ? "Neon" : dbHost.includes("supabase") ? "Supabase" : "other")
console.log("")
console.log("Data:", {
  stores: await db.store.count(),
  products: await db.product.count(),
  orders: await db.order.count(),
})
console.log("")
console.log("Images still on Supabase URLs:", {
  storeLogos: supabaseLogos,
  productImages: supabaseImages,
  variantImages: variants,
})
console.log("Product image URLs on Vercel Blob:", blobImages)

await db.$disconnect()
await pool.end()