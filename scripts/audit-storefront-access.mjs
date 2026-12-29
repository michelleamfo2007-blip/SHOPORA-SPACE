import "dotenv/config"
import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})
const db = new PrismaClient({ adapter: new PrismaPg(pool) })

const now = new Date()
const subs = await db.subscription.groupBy({ by: ["status"], _count: { _all: true } })
const suspended = await db.store.count({ where: { status: "SUSPENDED" } })
const activeStores = await db.store.findMany({
  where: { status: "ACTIVE" },
  include: { subscription: true },
  take: 500,
})

let pastDue = 0
let lapsedByDate = 0
let open = 0
let noSub = 0

for (const s of activeStores) {
  if (!s.subscription) {
    noSub++
    open++
    continue
  }
  const sub = s.subscription
  if (sub.status === "PAST_DUE") pastDue++
  else if (sub.currentPeriodEnd && new Date(sub.currentPeriodEnd) < now) lapsedByDate++
  else open++
}

console.log({
  activeStoreCount: activeStores.length,
  suspended,
  subsByStatus: subs,
  wouldShowClosed: { pastDue, lapsedByDate },
  wouldShowOpen: { open, noSub },
  now: now.toISOString(),
})

await db.$disconnect()
await pool.end()