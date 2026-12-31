import "server-only";
import { cache } from "react";
import { getContentMap } from "@/lib/storage/content-store";

// Per-request cached fetch of the text-override map.
export const getContent = cache(async () => {
  try {
    return await getContentMap();
  } catch {
    return {} as Record<string, string>;
  }
});

export type FieldType = "text" | "multiline";
export interface FieldSpec {
  field: string; // may be dotted, e.g. "body.started"
  label: string;
  type: FieldType;
}

export type ContentType = "program" | "event" | "chapter" | "story" | "leader" | "member" | "hero";

export const contentFields: Record<ContentType, FieldSpec[]> = {
  program: [
    { field: "title", label: "Title", type: "text" },
    { field: "category", label: "Category", type: "text" },
    { field: "location", label: "Location", type: "text" },
    { field: "summary", label: "Summary", type: "multiline" },
    { field: "description", label: "Full description", type: "multiline" },
  ],
  event: [
    { field: "title", label: "Title", type: "text" },
    { field: "category", label: "Category", type: "text" },
    { field: "venue", label: "Venue", type: "text" },
    { field: "city", label: "City", type: "text" },
    { field: "state", label: "State", type: "text" },
    { field: "organiser", label: "Organiser", type: "text" },
    { field: "summary", label: "Summary", type: "multiline" },
    { field: "description", label: "Full description", type: "multiline" },
  ],
  chapter: [
    { field: "name", label: "Chapter name", type: "text" },
    { field: "city", label: "City", type: "text" },
    { field: "district", label: "District", type: "text" },
    { field: "state", label: "State", type: "text" },
    { field: "pincode", label: "PIN code", type: "text" },
    { field: "coordinator", label: "Coordinator", type: "text" },
    { field: "contactPublic", label: "Public contact (email)", type: "text" },
    { field: "description", label: "Description", type: "multiline" },
  ],
  story: [
    { field: "name", label: "Name", type: "text" },
    { field: "role", label: "Role", type: "text" },
    { field: "location", label: "Location", type: "text" },
    { field: "quote", label: "Pull quote", type: "text" },
    { field: "excerpt", label: "Excerpt", type: "multiline" },
    { field: "body.started", label: "Where they started", type: "multiline" },
    { field: "body.did", label: "What they did", type: "multiline" },
    { field: "body.changed", label: "What changed", type: "multiline" },
  ],
  leader: [
    { field: "name", label: "Name", type: "text" },
    { field: "role", label: "Role", type: "text" },
    { field: "location", label: "Location", type: "text" },
    { field: "bio", label: "Bio", type: "multiline" },
  ],
  member: [
    { field: "name", label: "Name", type: "text" },
    { field: "designation", label: "Designation", type: "text" },
    { field: "location", label: "Location", type: "text" },
  ],
  hero: [], // photo-only (homepage hero background)
};

// Default homepage hero background (mirrors HERO_BG_DEFAULT in lib/images.ts).
export const HERO_BG_DEFAULT_URL =
  "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1920&q=70";

export function contentKey(slot: string, field: string) {
  return `${slot}:${field}`;
}

function getPath(obj: any, pathStr: string) {
  return pathStr.split(".").reduce((o, k) => (o == null ? o : o[k]), obj);
}
function setPath<T>(obj: T, pathStr: string, value: unknown): T {
  const keys = pathStr.split(".");
  const clone: any = Array.isArray(obj) ? [...(obj as any)] : { ...(obj as any) };
  let cur = clone;
  for (let i = 0; i < keys.length - 1; i++) {
    cur[keys[i]] = { ...(cur[keys[i]] ?? {}) };
    cur = cur[keys[i]];
  }
  cur[keys[keys.length - 1]] = value;
  return clone;
}

// Overlay any text overrides for `type` onto a single item at `slot`.
export function applyContentTo<T>(
  type: ContentType,
  item: T,
  slot: string,
  map: Record<string, string>,
): T {
  let out = item;
  for (const spec of contentFields[type]) {
    const v = map[contentKey(slot, spec.field)];
    if (v !== undefined && v !== "") out = setPath(out, spec.field, v);
  }
  return out;
}

// Read the effective value (override or default) for an editor field.
export function effectiveValue(
  item: any,
  slot: string,
  field: string,
  map: Record<string, string>,
) {
  const o = map[contentKey(slot, field)];
  if (o !== undefined) return o;
  const d = getPath(item, field);
  return d == null ? "" : String(d);
}

// ---- Admin catalogue of editable items -------------------------------
import { programs } from "@/data/programs";
import { events } from "@/data/events";
import { chapters } from "@/data/chapters";
import { stories } from "@/data/stories";
import { leadership } from "@/data/leadership";

export interface ContentItemRef {
  type: ContentType;
  id: string; // slug, or index for leaders
  slot: string;
  group: string;
  label: string;
  item: any;
}

export const contentGroups: { type: ContentType; group: string }[] = [
  { type: "hero", group: "Homepage" },
  { type: "program", group: "Programs" },
  { type: "event", group: "Events" },
  { type: "chapter", group: "Chapters" },
  { type: "story", group: "Stories" },
  { type: "leader", group: "Leadership" },
];

export function slotFor(type: ContentType, id: string) {
  return type === "leader" ? `leader:${id}` : `${type}:${id}`;
}

export function contentCatalogue(): ContentItemRef[] {
  const out: ContentItemRef[] = [];
  out.push({
    type: "hero",
    id: "background",
    slot: "hero:background",
    group: "Homepage",
    label: "Hero background photo",
    item: { image: HERO_BG_DEFAULT_URL },
  });
  programs.forEach((p) =>
    out.push({ type: "program", id: p.slug, slot: slotFor("program", p.slug), group: "Programs", label: p.title, item: p }),
  );
  events.forEach((e) =>
    out.push({ type: "event", id: e.slug, slot: slotFor("event", e.slug), group: "Events", label: e.title, item: e }),
  );
  chapters.forEach((c) =>
    out.push({ type: "chapter", id: c.slug, slot: slotFor("chapter", c.slug), group: "Chapters", label: c.name, item: c }),
  );
  stories.forEach((s) =>
    out.push({ type: "story", id: s.slug, slot: slotFor("story", s.slug), group: "Stories", label: `${s.name} — ${s.role}`, item: s }),
  );
  leadership.forEach((l, i) =>
    out.push({ type: "leader", id: String(i), slot: slotFor("leader", String(i)), group: "Leadership", label: `${l.name} (${l.role})`, item: l }),
  );
  // Team members are managed in their own section (/admin/team), not in Edit content.
  return out;
}

export function findContentItem(type: string, id: string): ContentItemRef | null {
  if (!contentFields[type as ContentType]) return null;
  return contentCatalogue().find((c) => c.type === type && c.id === id) ?? null;
}
