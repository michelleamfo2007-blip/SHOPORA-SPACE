/**
 * One-time copy: Neon Postgres → Supabase (Docker pg_dump / pg_restore).
 *
 * Env (in .env.local, do not commit):
 *   MIGRATE_SOURCE_DATABASE_URL = Neon DIRECT (non-pooler), e.g. ep-xxx…neon.tech
 *   SUPABASE_DIRECT_URL           = Supabase direct db.*.supabase.co:5432
 *
 * If Neon returns "exceeded quota", briefly raise Neon limits or use Neon console
 * backup/export — dump must read from Neon while it still accepts connections.
 *
 * After restore:
 *   1. Set Vercel DATABASE_URL → Supabase Transaction pooler (:6543, ?pgbouncer=true)
 *   2. Set Vercel DIRECT_URL     → Supabase direct (:5432)
 *   3. npx prisma generate && node scripts/verify-db.mjs
 *   4. Redeploy Vercel
 */
import "dotenv/config"
import { spawnSync } from "child_process"
import fs from "fs"
import path from "path"

const source = process.env.MIGRATE_SOURCE_DATABASE_URL
const target = process.env.SUPABASE_DIRECT_URL || process.env.DIRECT_URL
if (!source || !target) {
  console.error("Need MIGRATE_SOURCE_DATABASE_URL (Neon direct) and SUPABASE_DIRECT_URL or DIRECT_URL (Supabase direct :5432)")
  process.exit(1)
}

const dumpPath = path.join(process.cwd(), ".migrate-neon-to-supabase.dump")
const docker = ["run", "--rm", "-v", `${dumpPath}:/dump.dump`, "postgres:17"]

console.log("Dumping Neon…")
const dump = spawnSync(
  "docker",
  [...docker, "pg_dump", source, "--no-owner", "--no-acl", "-Fc", "-f", "/dump.dump"],
  { stdio: "inherit", shell: true }
)
if (dump.status !== 0) {
  console.error("pg_dump failed. Use Neon DIRECT_URL (not pooled) for MIGRATE_SOURCE_DATABASE_URL.")
  process.exit(dump.status ?? 1)
}

console.log("Restoring into Supabase (direct connection)…")
const restore = spawnSync(
  "docker",
  [
    ...docker,
    "pg_restore",
    "--no-owner",
    "--no-acl",
    "--clean",
    "--if-exists",
    "-d",
    target,
    "/dump.dump",
  ],
  { stdio: "inherit", shell: true }
)

try {
  fs.unlinkSync(dumpPath)
} catch {
  /* ignore */
}

if (restore.status !== 0) {
  console.error("pg_restore may show extension warnings — confirm tables in Supabase Table Editor.")
  process.exit(restore.status ?? 1)
}

console.log("Done. Point DATABASE_URL/DIRECT_URL at Supabase, then verify with scripts/verify-db.mjs")