import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { imageOverrides } from "@/db/schema";

// Stores photo overrides. Uses Neon when configured, else a local JSON file
// so the admin photo manager works in development with no database.

const primaryDir = path.join(process.cwd(), ".data");
const fallbackDir = path.join("/tmp", "byss-data");
const FILE = "image_overrides.json";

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

export async function getOverridesMap(): Promise<Record<string, string>> {
  const db = getDb();
  if (db) {
    const rows = await db.select().from(imageOverrides);
    return Object.fromEntries(rows.map((r) => [r.slot, r.url]));
  }
  return readLocal();
}

export async function setOverride(slot: string, url: string) {
  const db = getDb();
  if (db) {
    await db
      .insert(imageOverrides)
      .values({ slot, url })
      .onConflictDoUpdate({ target: imageOverrides.slot, set: { url, updatedAt: new Date() } });
    return;
  }
  const map = await readLocal();
  map[slot] = url;
  await writeLocal(map);
}

export async function deleteOverride(slot: string) {
  const db = getDb();
  if (db) {
    await db.delete(imageOverrides).where(eq(imageOverrides.slot, slot));
    return;
  }
  const map = await readLocal();
  delete map[slot];
  await writeLocal(map);
}
