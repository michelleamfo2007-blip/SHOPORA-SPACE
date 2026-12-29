/**
 * After you create a Supabase project, set these in the shell then run:
 *   node scripts/patch-env-supabase.mjs
 *
 * SUPABASE_DIRECT_URL   — Session/direct, port 5432 (migrations, pg_restore)
 * SUPABASE_POOLED_URL   — Transaction pooler, port 6543 + ?pgbouncer=true (Vercel app)
 */
import fs from "fs"
import path from "path"

const direct = process.env.SUPABASE_DIRECT_URL
const pooled = process.env.SUPABASE_POOLED_URL
if (!direct || !pooled) {
  console.error("Set SUPABASE_DIRECT_URL and SUPABASE_POOLED_URL in the environment (no quotes in values).")
  process.exit(1)
}

const envPath = path.join(process.cwd(), ".env")
let text = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : ""

if (!/^MIGRATE_SOURCE_DATABASE_URL=/m.test(text)) {
  const match = text.match(/^DATABASE_URL=(.+)$/m)
  if (match) text = `MIGRATE_SOURCE_DATABASE_URL=${match[1]}\n${text}`
}

text = text.replace(/^DATABASE_URL=.*$/m, `DATABASE_URL="${pooled}"`)
text = text.replace(/^DIRECT_URL=.*$/m, `DIRECT_URL="${direct}"`)
if (!/^DIRECT_URL=/m.test(text)) text += `\nDIRECT_URL="${direct}"\n`

fs.writeFileSync(envPath, text)
console.log("Updated .env: saved old DATABASE_URL as MIGRATE_SOURCE_DATABASE_URL; app → pooler, DIRECT_URL → Supabase direct.")