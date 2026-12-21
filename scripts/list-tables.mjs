import "dotenv/config"
import pg from "pg"

const c = new pg.Client({
  connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})
await c.connect()
const r = await c.query(
  `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`
)
console.log(`Public tables: ${r.rows.length}\n`)
for (const { tablename } of r.rows) console.log(`  ${tablename}`)
await c.end()