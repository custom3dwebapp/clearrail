import { ConvexHttpClient } from "convex/browser";
import { api } from "../convex/_generated/api.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, "..");

function readEnv() {
  const envPath = path.join(projectRoot, ".env.local");
  const content = fs.readFileSync(envPath, "utf8");
  const match = content.match(/^NEXT_PUBLIC_CONVEX_URL=(.+)$/m);
  if (!match) throw new Error("NEXT_PUBLIC_CONVEX_URL not found in .env.local");
  return match[1].trim();
}

const url = readEnv();
const dataPath = path.join(projectRoot, "supabase-export.json");
const data = JSON.parse(fs.readFileSync(dataPath, "utf8"));

function normalizeSize(v) {
  if (typeof v === "number") return v;
  if (typeof v === "string") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  if (Array.isArray(v)) {
    for (const inner of v) {
      const n = normalizeSize(inner);
      if (n !== null) return n;
    }
  }
  return null;
}

let cleanedRows = 0;
for (const row of data.customerInformation) {
  if (!Array.isArray(row.sizes)) {
    row.sizes = [];
    cleanedRows++;
    continue;
  }
  let dirty = false;
  const cleaned = [];
  for (const s of row.sizes) {
    if (typeof s === "number") {
      cleaned.push(s);
    } else {
      dirty = true;
      const n = normalizeSize(s);
      if (n !== null) cleaned.push(n);
    }
  }
  if (dirty) {
    row.sizes = cleaned;
    cleanedRows++;
  }
}
console.log(`Normalized sizes on ${cleanedRows} rows.`);

console.log(`Convex URL: ${url}`);
console.log(`Importing:`);
for (const [table, rows] of Object.entries(data)) {
  console.log(`  ${table}: ${rows.length} rows`);
}

const client = new ConvexHttpClient(url);
const result = await client.mutation(api.migrate.importFromSupabase, {
  data,
  wipeFirst: true,
});

console.log("\n✓ Import complete:");
console.log(JSON.stringify(result, null, 2));
