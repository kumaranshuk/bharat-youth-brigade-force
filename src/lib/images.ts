import "server-only";
import { cache } from "react";
import { getOverridesMap } from "@/lib/storage/overrides";
import { getContent, applyContentTo } from "@/lib/content";
import type { Program, OrgEvent, Chapter, Story } from "@/types";
import type { Leader } from "@/data/leadership";
import type { Member } from "@/data/team";

// Per-request cached fetch of the image-override map (one query per render).
export const getOverrides = cache(async () => {
  try {
    return await getOverridesMap();
  } catch {
    return {} as Record<string, string>;
  }
});

// Stable slot keys — these identify each editable image / content item.
export const slot = {
  program: (slug: string) => `program:${slug}`,
  event: (slug: string) => `event:${slug}`,
  chapter: (slug: string) => `chapter:${slug}`,
  story: (slug: string) => `story:${slug}`,
  leader: (i: number) => `leader:${i}`,
  member: (slug: string) => `member:${slug}`,
  heroBackground: () => "hero:background",
};

// Default hero background (replace via /admin/photos → Site → Hero background).
export const HERO_BG_DEFAULT =
  "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=1920&q=70";

export async function getHeroBackground(): Promise<string> {
  const o = await getOverrides();
  return o[slot.heroBackground()] || HERO_BG_DEFAULT;
}

function pick(map: Record<string, string>, key: string, fallback: string) {
  return map[key] || fallback;
}

// Each resolver applies BOTH the image override and any text overrides so
// pages get fully-resolved content from a single call.

export async function withProgramImages(items: Program[]): Promise<Program[]> {
  const [o, c] = await Promise.all([getOverrides(), getContent()]);
  return items.map((p) => {
    const s = slot.program(p.slug);
    return applyContentTo("program", { ...p, image: pick(o, s, p.image) }, s, c);
  });
}
export async function withProgramImage(p?: Program): Promise<Program | undefined> {
  if (!p) return p;
  return (await withProgramImages([p]))[0];
}

export async function withEventImages(items: OrgEvent[]): Promise<OrgEvent[]> {
  const [o, c] = await Promise.all([getOverrides(), getContent()]);
  return items.map((e) => {
    const s = slot.event(e.slug);
    return applyContentTo("event", { ...e, image: pick(o, s, e.image) }, s, c);
  });
}
export async function withEventImage(e?: OrgEvent): Promise<OrgEvent | undefined> {
  if (!e) return e;
  return (await withEventImages([e]))[0];
}

export async function withChapterImages(items: Chapter[]): Promise<Chapter[]> {
  const [o, c] = await Promise.all([getOverrides(), getContent()]);
  return items.map((ch) => {
    const s = slot.chapter(ch.slug);
    return applyContentTo("chapter", { ...ch, image: pick(o, s, ch.image) }, s, c);
  });
}
export async function withChapterImage(ch?: Chapter): Promise<Chapter | undefined> {
  if (!ch) return ch;
  return (await withChapterImages([ch]))[0];
}

export async function withStoryImages(items: Story[]): Promise<Story[]> {
  const [o, c] = await Promise.all([getOverrides(), getContent()]);
  return items.map((st) => {
    const s = slot.story(st.slug);
    return applyContentTo("story", { ...st, image: pick(o, s, st.image) }, s, c);
  });
}
export async function withStoryImage(st?: Story): Promise<Story | undefined> {
  if (!st) return st;
  return (await withStoryImages([st]))[0];
}

export async function withLeaderImages(items: Leader[]): Promise<Leader[]> {
  const [o, c] = await Promise.all([getOverrides(), getContent()]);
  return items.map((l, i) => {
    const s = slot.leader(i);
    return applyContentTo("leader", { ...l, image: pick(o, s, l.image) }, s, c);
  });
}

export async function withMemberImages(items: Member[]): Promise<Member[]> {
  const [o, c] = await Promise.all([getOverrides(), getContent()]);
  return items.map((m) => {
    const s = slot.member(m.slug);
    return applyContentTo("member", { ...m, image: pick(o, s, m.image) }, s, c);
  });
}

// Flat catalogue of every editable image slot, for the admin photo manager.
export interface ImageSlot {
  key: string;
  group: string;
  label: string;
  defaultUrl: string;
}

import { programs } from "@/data/programs";
import { events } from "@/data/events";
import { chapters } from "@/data/chapters";
import { stories } from "@/data/stories";
import { leadership } from "@/data/leadership";
import { team } from "@/data/team";

export function imageCatalogue(): ImageSlot[] {
  return [
    { key: slot.heroBackground(), group: "Site", label: "Homepage hero background", defaultUrl: HERO_BG_DEFAULT },
    ...programs.map((p) => ({ key: slot.program(p.slug), group: "Programs", label: p.title, defaultUrl: p.image })),
    ...events.map((e) => ({ key: slot.event(e.slug), group: "Events", label: e.title, defaultUrl: e.image })),
    ...chapters.map((c) => ({ key: slot.chapter(c.slug), group: "Chapters", label: c.name, defaultUrl: c.image })),
    ...stories.map((s) => ({ key: slot.story(s.slug), group: "Stories", label: `${s.name} — ${s.role}`, defaultUrl: s.image })),
    ...leadership.map((l, i) => ({ key: slot.leader(i), group: "Leadership", label: `${l.name} (${l.role})`, defaultUrl: l.image })),
    ...team.map((m) => ({ key: slot.member(m.slug), group: "Team", label: `${m.name} — ${m.designation}`, defaultUrl: m.image })),
  ];
}

export const imageGroups = ["Site", "Programs", "Events", "Chapters", "Stories", "Leadership", "Team"] as const;
