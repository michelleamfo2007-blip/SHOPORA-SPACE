import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})
const db = new PrismaClient({ adapter: new PrismaPg(pool) })

const stores = await db.store.findMany({
  select: {
    id: true,
    name: true,
    slug: true,
    subscription: { include: { plan: true } },
    _count: { select: { products: true } },
  },
})

const over = stores
  .filter((s) => s._count.products > 25)
  .map((s) => ({
    storeId: s.id,
    name: s.name,
    slug: s.slug,
    plan: s.subscription?.plan?.name ?? "(no subscription)",
    products: s._count.products,
  }))
  .sort((a, b) => b.products - a.products)

console.log(JSON.stringify(over, null, 2))
await db.$disconnect()