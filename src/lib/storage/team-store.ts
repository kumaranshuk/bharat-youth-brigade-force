import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { teamMembers } from "@/db/schema";

export interface TeamMemberRow {
  id: number;
  name: string;
  designation: string;
  location: string | null;
  imageUrl: string | null;
  sort: number;
}

const primaryDir = path.join(process.cwd(), ".data");
const fallbackDir = path.join("/tmp", "byss-data");
const FILE = "team_members.json";

async function localPath() {
  for (const dir of [primaryDir, fallbackDir]) {
    try {
      await fs.mkdir(dir, { recursive: true });
      return path.join(dir, FILE);
    } catch {
      /* next */
    }
  }
  return path.join(fallbackDir, FILE);
}
async function readLocal(): Promise<TeamMemberRow[]> {
  try {
    const raw = await fs.readFile(await localPath(), "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
async function writeLocal(rows: TeamMemberRow[]) {
  await fs.writeFile(await localPath(), JSON.stringify(rows, null, 2), "utf8");
}

export async function listTeamMembers(): Promise<TeamMemberRow[]> {
  const db = getDb();
  if (db) {
    const rows = await db.select().from(teamMembers).orderBy(asc(teamMembers.sort), asc(teamMembers.id));
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      designation: r.designation,
      location: r.location,
      imageUrl: r.imageUrl,
      sort: r.sort,
    }));
  }
  const rows = await readLocal();
  return rows.sort((a, b) => a.sort - b.sort || a.id - b.id);
}

export async function addTeamMember(data: {
  name: string;
  designation: string;
  location?: string;
  imageUrl?: string;
}): Promise<number> {
  const db = getDb();
  if (db) {
    const [row] = await db
      .insert(teamMembers)
      .values({
        name: data.name,
        designation: data.designation,
        location: data.location || null,
        imageUrl: data.imageUrl || null,
      })
      .returning({ id: teamMembers.id });
    return row.id;
  }
  const rows = await readLocal();
  const id = rows.reduce((m, r) => Math.max(m, r.id), 0) + 1;
  rows.push({ id, name: data.name, designation: data.designation, location: data.location || null, imageUrl: data.imageUrl || null, sort: id });
  await writeLocal(rows);
  return id;
}

export async function updateTeamMember(
  id: number,
  data: { name?: string; designation?: string; location?: string; imageUrl?: string },
) {
  const db = getDb();
  if (db) {
    const patch: Record<string, unknown> = {};
    if (data.name !== undefined) patch.name = data.name;
    if (data.designation !== undefined) patch.designation = data.designation;
    if (data.location !== undefined) patch.location = data.location || null;
    if (data.imageUrl !== undefined && data.imageUrl !== "") patch.imageUrl = data.imageUrl;
    if (Object.keys(patch).length) await db.update(teamMembers).set(patch).where(eq(teamMembers.id, id));
    return;
  }
  const rows = await readLocal();
  const r = rows.find((x) => x.id === id);
  if (r) {
    if (data.name !== undefined) r.name = data.name;
    if (data.designation !== undefined) r.designation = data.designation;
    if (data.location !== undefined) r.location = data.location || null;
    if (data.imageUrl !== undefined && data.imageUrl !== "") r.imageUrl = data.imageUrl;
    await writeLocal(rows);
  }
}

export async function deleteTeamMember(id: number) {
  const db = getDb();
  if (db) {
    await db.delete(teamMembers).where(eq(teamMembers.id, id));
    return;
  }
  const rows = await readLocal();
  await writeLocal(rows.filter((r) => r.id !== id));
}
