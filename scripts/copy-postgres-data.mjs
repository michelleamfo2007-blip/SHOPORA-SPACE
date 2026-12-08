/**
 * Copies all public table rows Supabase → Neon (FK checks off). Needs pg installed.
 * Env: MIGRATE_SOURCE_DATABASE_URL, DIRECT_URL
 */
import "dotenv/config"
import pg from "pg"

const { Client } = pg

const sourceUrl = process.env.MIGRATE_SOURCE_DATABASE_URL
const targetUrl = process.env.DIRECT_URL
if (!sourceUrl || !targetUrl) {
  console.error("Set MIGRATE_SOURCE_DATABASE_URL and DIRECT_URL in .env")
  process.exit(1)
}

const ssl = { rejectUnauthorized: false }

async function main() {
  const source = new Client({ connectionString: sourceUrl, ssl })
  const target = new Client({ connectionString: targetUrl, ssl })
  await source.connect()
  await target.connect()

  const { rows: tables } = await source.query(
    `SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename`
  )
  const names = tables.map((t) => t.tablename)

  const { rows: fks } = await source.query(`
    SELECT
      kcu.table_name AS child,
      ccu.table_name AS parent
    FROM information_schema.table_constraints tc
    JOIN information_schema.key_column_usage kcu
      ON tc.constraint_name = kcu.constraint_name
      AND tc.table_schema = kcu.table_schema
    JOIN information_schema.constraint_column_usage ccu
      ON ccu.constraint_name = tc.constraint_name
      AND ccu.table_schema = tc.table_schema
    WHERE tc.constraint_type = 'FOREIGN KEY'
      AND tc.table_schema = 'public'
  `)

  const order = topo(names, fks)

  for (const tablename of order) {
    const { rows } = await source.query(`SELECT * FROM "${tablename}"`)
    if (rows.length === 0) {
      console.log(`${tablename}: 0 rows`)
      continue
    }

    const cols = Object.keys(rows[0])
    const colList = cols.map((c) => `"${c}"`).join(", ")
    const placeholders = cols.map((_, i) => `$${i + 1}`).join(", ")

    const chunk = 100
    for (let i = 0; i < rows.length; i += chunk) {
      const slice = rows.slice(i, i + chunk)
      for (const row of slice) {
        const values = cols.map((c) => row[c])
        await target.query(`INSERT INTO "${tablename}" (${colList}) VALUES (${placeholders})`, values)
      }
    }
    console.log(`${tablename}: ${rows.length} rows`)
  }

  await source.end()
  await target.end()
  console.log("Copy finished.")
}

/** Parents before children (Neon cannot disable FK checks). */
function topo(tables, fks) {
  const parents = new Map(tables.map((t) => [t, new Set()]))
  for (const { child, parent } of fks) {
    if (!parents.has(child) || !parents.has(parent) || child === parent) continue
    parents.get(child).add(parent)
  }
  const out = []
  const seen = new Set()
  while (out.length < tables.length) {
    let progress = false
    for (const t of tables) {
      if (seen.has(t)) continue
      const deps = [...parents.get(t)].filter((p) => p !== t)
      if (deps.every((p) => seen.has(p))) {
        out.push(t)
        seen.add(t)
        progress = true
      }
    }
    if (!progress) {
      for (const t of tables) {
        if (!seen.has(t)) {
          out.push(t)
          seen.add(t)
        }
      }
      break
    }
  }
  return out
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})