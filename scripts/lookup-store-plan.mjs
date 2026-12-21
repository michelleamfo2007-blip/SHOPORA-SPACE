import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"

const slug = process.argv[2] || "opulentstrandsgh"

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})
const db = new PrismaClient({ adapter: new PrismaPg(pool) })

const store = await db.store.findFirst({
  where: { slug },
  select: {
    id: true,
    name: true,
    slug: true,
    createdAt: true,
    subscription: {
      include: {
        plan: true,
        payments: { orderBy: { createdAt: "desc" }, take: 3 },
      },
    },
    _count: { select: { products: true } },
    members: {
      take: 1,
      include: { user: { select: { email: true, name: true } } },
    },
  },
})

console.log(JSON.stringify(store, null, 2))
await db.$disconnect()
await pool.end()