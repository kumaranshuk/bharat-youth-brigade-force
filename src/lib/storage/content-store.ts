import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { contentOverrides } from "@/db/schema";

// Stores editable text overrides (key -> value). Uses Neon when configured,
// else a local JSON file so the admin content editor works with no database.

const primaryDir = path.join(process.cwd(), ".data");
const fallbackDir = path.join("/tmp", "byss-data");
const FILE = "content_overrides.json";

async function localPath() {
  for (const dir of [primaryDir, fallbackDir]) {
    try {
      await fs.mkdir(dir, { recursive: true });
      return path.join(dir, FILE);
    } catch {
      /* try next */
    }
  }
  return path.join(fallbackDir, FILE);
}

async function readLocal(): Promise<Record<string, string>> {
  try {
    const raw = await fs.readFile(await localPath(), "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function writeLocal(map: Record<string, string>) {
  await fs.writeFile(await localPath(), JSON.stringify(map, null, 2), "utf8");
}

export async function getContentMap(): Promise<Record<string, string>> {
  const db = getDb();
  if (db) {
    const rows = await db.select().from(contentOverrides);
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  }
  return readLocal();
}

export async function setContent(key: string, value: string) {
  const db = getDb();
  if (db) {
    await db
      .insert(contentOverrides)
      .values({ key, value })
      .onConflictDoUpdate({ target: contentOverrides.key, set: { value, updatedAt: new Date() } });
    return;
  }
  const map = await readLocal();
  map[key] = value;
  await writeLocal(map);
}

export async function deleteContent(key: string) {
  const db = getDb();
  if (db) {
    await db.delete(contentOverrides).where(eq(contentOverrides.key, key));
    return;
  }
  const map = await readLocal();
  delete map[key];
  await writeLocal(map);
}
