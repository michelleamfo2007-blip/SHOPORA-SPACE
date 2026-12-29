import { PrismaClient } from "@prisma/client"
import { Pool } from "pg"
import { PrismaPg } from "@prisma/adapter-pg"

const connectionString = process.env.DATABASE_URL

function remotePostgresSsl(url: string | undefined) {
  if (!url) return undefined
  const host = url.includes("@") ? url.split("@")[1]?.split("/")[0]?.toLowerCase() ?? "" : url.toLowerCase()
  if (
    host.includes("neon.tech") ||
    host.includes("supabase.co") ||
    host.includes("pooler.supabase.com")
  ) {
    return { rejectUnauthorized: false as const }
  }
  return undefined
}

const pool = new Pool({
  connectionString,
  ssl: remotePostgresSsl(connectionString),
})
const adapter = new PrismaPg(pool)

const prismaClientSingleton = () => {
  return new PrismaClient({ adapter })
}

declare global {
  var prismaGlobal: undefined | ReturnType<typeof prismaClientSingleton>
}

export const db = globalThis.prismaGlobal ?? prismaClientSingleton()

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = db
