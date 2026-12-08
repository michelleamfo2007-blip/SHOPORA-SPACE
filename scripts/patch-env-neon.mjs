import fs from "fs"

const path = ".env"
let text = fs.readFileSync(path, "utf8")

const neonDirect = process.env.NEON_DIRECT_URL
const neonPooled = process.env.NEON_POOLED_URL
if (!neonDirect || !neonPooled) {
  console.error("Set NEON_DIRECT_URL and NEON_POOLED_URL (no quotes), then run again.")
  process.exit(1)
}

if (!/^MIGRATE_SOURCE_DATABASE_URL=/m.test(text)) {
  const match = text.match(/^DATABASE_URL=(.+)$/m)
  if (match) text = `MIGRATE_SOURCE_DATABASE_URL=${match[1]}\n${text}`
}

text = text.replace(/^DATABASE_URL=.*$/m, `DATABASE_URL="${neonPooled}"`)
text = text.replace(/^DIRECT_URL=.*$/m, `DIRECT_URL="${neonDirect}"`)

fs.writeFileSync(path, text)
console.log("Saved old DATABASE_URL as MIGRATE_SOURCE_DATABASE_URL; DATABASE_URL/DIRECT_URL now point at Neon.")