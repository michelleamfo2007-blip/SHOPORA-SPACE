import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"

const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
const db = new PrismaClient({ adapter: new PrismaPg(pool) })

const stores = await db.store.count()
const products = await db.product.count()
const orders = await db.order.count()
console.log({ stores, products, orders })

await db.$disconnect()
await pool.end()