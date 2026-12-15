import "server-only";
import { cache } from "react";
import type { Member } from "@/data/team";
import { team as codeTeam } from "@/data/team";
import { withMemberImages } from "@/lib/images";
import { listTeamMembers } from "@/lib/storage/team-store";

// Neutral placeholder for an added member with no photo yet.
export const DEFAULT_MEMBER_IMG =
  "https://images.unsplash.com/photo-1633332755192-727a05c4013d?auto=format&fit=crop&w=600&q=70";

export const getExtraMembers = cache(async (): Promise<Member[]> => {
  try {
    const rows = await listTeamMembers();
    return rows.map((r) => ({
      slug: `db-${r.id}`,
      name: r.name,
      designation: r.designation,
      location: r.location || "",
      image: r.imageUrl || DEFAULT_MEMBER_IMG,
    }));
  } catch {
    return [];
  }
});

/** Full team roster: built-in members (image/text overrides applied) + admin-added. */
export async function getFullTeam(): Promise<Member[]> {
  const [built, extra] = await Promise.all([withMemberImages(codeTeam), getExtraMembers()]);
  return [...built, ...extra];
}
