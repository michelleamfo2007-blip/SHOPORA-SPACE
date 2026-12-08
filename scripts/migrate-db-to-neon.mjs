/**
 * One-time copy: Supabase Postgres → Neon using Docker pg_dump/pg_restore.
 * Requires MIGRATE_SOURCE_DATABASE_URL (Supabase) and DIRECT_URL (Neon direct, non-pooler) in .env.
 */
import "dotenv/config"
import { spawnSync } from "child_process"
import fs from "fs"
import path from "path"

const source = process.env.MIGRATE_SOURCE_DATABASE_URL
const target = process.env.DIRECT_URL
if (!source || !target) {
  console.error("Need MIGRATE_SOURCE_DATABASE_URL and DIRECT_URL in .env")
  process.exit(1)
}

const dumpPath = path.join(process.cwd(), ".migrate-db.dump")
const docker = ["run", "--rm", "-v", `${dumpPath}:/dump.dump`, "postgres:17"]

console.log("Dumping Supabase (this can take a minute)…")
const dump = spawnSync(
  "docker",
  [...docker, "pg_dump", source, "--no-owner", "--no-acl", "-Fc", "-f", "/dump.dump"],
  { stdio: "inherit", shell: true }
)
if (dump.status !== 0) {
  console.error(
    "pg_dump failed. If you use Supabase pooler, set MIGRATE_SOURCE_DATABASE_URL to the direct connection (db.*.supabase.co:5432)."
  )
  process.exit(dump.status ?? 1)
}

console.log("Restoring into Neon…")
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
  console.error("pg_restore finished with warnings or errors (common for --clean on extensions). Check output.")
  process.exit(restore.status ?? 1)
}

console.log("Done. Run: npx prisma generate && npx prisma db push (should report already in sync).")