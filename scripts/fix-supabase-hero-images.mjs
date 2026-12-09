/**
 * Store.heroImage was not in the first Blob migration. Supabase is gone, so
 * re-point heroes to logo or first product image on Blob, or clear for cover tiles.
 */
import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
const db = new PrismaClient({ adapter: new PrismaPg(pool) })

function isSupabaseUrl(url) {
  return typeof url === "string" && url.includes("supabase.co")
}

function isGoodUrl(url) {
  return typeof url === "string" && url.startsWith("http") && !isSupabaseUrl(url)
}

const stores = await db.store.findMany({
  where: { heroImage: { contains: "supabase.co" } },
  select: { id: true, slug: true, heroImage: true, logoUrl: true },
})

for (const store of stores) {
  let heroImage = null
  if (isGoodUrl(store.logoUrl)) heroImage = store.logoUrl
  if (!heroImage) {
    const product = await db.product.findFirst({
      where: { storeId: store.id, images: { isEmpty: false } },
      orderBy: { createdAt: "desc" },
      select: { images: true },
    })
    const img = product?.images.find(isGoodUrl)
    if (img) heroImage = img
  }
  await db.store.update({
    where: { id: store.id },
    data: { heroImage },
  })
  console.log(store.slug, heroImage ? "→ Blob URL" : "→ cleared (uses product grid)")
}

console.log(`Fixed ${stores.length} store hero image(s).`)
await db.$disconnect()
await pool.end()