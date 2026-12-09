/**
 * One-time: re-host images that still point at Supabase Storage → Vercel Blob.
 * Needs DATABASE_URL, BLOB_READ_WRITE_TOKEN, and (for private buckets) SUPABASE_* env still set.
 */
import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"
import { put } from "@vercel/blob"

const token = process.env.BLOB_READ_WRITE_TOKEN
if (!token) {
  console.error("Set BLOB_READ_WRITE_TOKEN first (Vercel → Storage → Blob).")
  process.exit(1)
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
const db = new PrismaClient({ adapter: new PrismaPg(pool) })

function isSupabaseUrl(url) {
  return typeof url === "string" && url.includes("supabase.co/storage")
}

async function rehost(url, storeId) {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`fetch ${res.status}`)
  const buf = Buffer.from(await res.arrayBuffer())
  const ext = url.split(".").pop()?.split("?")[0]?.slice(0, 4) || "jpg"
  const blob = await put(`store-images/${storeId}/migrated-${Date.now()}.${ext}`, buf, {
    access: "public",
    token,
    contentType: res.headers.get("content-type") || "image/jpeg",
  })
  return blob.url
}

let moved = 0

for (const store of await db.store.findMany({ select: { id: true, logoUrl: true, heroImage: true } })) {
  const patch = {}
  if (store.logoUrl && isSupabaseUrl(store.logoUrl)) {
    patch.logoUrl = await rehost(store.logoUrl, store.id)
    moved++
  }
  if (store.heroImage && isSupabaseUrl(store.heroImage)) {
    patch.heroImage = await rehost(store.heroImage, store.id)
    moved++
  }
  if (Object.keys(patch).length) {
    await db.store.update({ where: { id: store.id }, data: patch })
  }
}

for (const product of await db.product.findMany({ select: { id: true, storeId: true, images: true } })) {
  const next = []
  let changed = false
  for (const img of product.images) {
    if (isSupabaseUrl(img)) {
      next.push(await rehost(img, product.storeId))
      changed = true
      moved++
    } else next.push(img)
  }
  if (changed) await db.product.update({ where: { id: product.id }, data: { images: next } })
}

for (const variant of await db.productVariant.findMany({
  select: { id: true, imageUrl: true, product: { select: { storeId: true } } },
})) {
  if (variant.imageUrl && isSupabaseUrl(variant.imageUrl)) {
    const url = await rehost(variant.imageUrl, variant.product.storeId)
    await db.productVariant.update({ where: { id: variant.id }, data: { imageUrl: url } })
    moved++
  }
}

console.log(`Re-hosted ${moved} image(s).`)
await db.$disconnect()
await pool.end()