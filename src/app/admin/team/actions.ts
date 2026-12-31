"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdminAuthed } from "@/lib/admin";
import { isR2Configured, uploadToR2 } from "@/lib/storage/r2";
import { addTeamMember, updateTeamMember, deleteTeamMember } from "@/lib/storage/team-store";
import { setOverride, deleteOverride } from "@/lib/storage/overrides";
import { setContent, deleteContent } from "@/lib/storage/content-store";
import { slot } from "@/lib/images";
import { contentKey } from "@/lib/content";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};
const MAX_BYTES = 8 * 1024 * 1024;
const TEXT_FIELDS = ["name", "designation", "location"] as const;

function back(msg: string, ok = false) {
  redirect(`/admin/team?${ok ? "ok" : "err"}=${encodeURIComponent(msg)}`);
}

async function resolveImage(form: FormData): Promise<string | undefined> {
  const url = String(form.get("url") || "").trim();
  const file = form.get("file");
  if (file instanceof File && file.size > 0) {
    const ext = ALLOWED[file.type];
    if (!ext) throw new Error("Unsupported image type (use JPG, PNG, WebP, AVIF, GIF).");
    if (file.size > MAX_BYTES) throw new Error("Image too large (max 8 MB).");
    if (!isR2Configured()) throw new Error("R2 not configured — paste an image URL instead.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const key = `uploads/team-${Date.now()}.${ext}`;
    return uploadToR2(key, bytes, file.type);
  }
  if (url && /^https?:\/\/.+/i.test(url)) return url;
  if (url) throw new Error("Enter a valid image URL (https://…).");
  return undefined;
}

function revalidateTeam() {
  revalidatePath("/team");
  revalidatePath("/");
}

/** Add a brand-new member (stored in the database). */
export async function addMemberAction(formData: FormData) {
  if (!isAdminAuthed()) redirect("/admin");
  const name = String(formData.get("name") || "").trim();
  const designation = String(formData.get("designation") || "").trim();
  const location = String(formData.get("location") || "").trim();
  if (!name || !designation) back("Name and designation are required.");
  try {
    const imageUrl = await resolveImage(formData);
    await addTeamMember({ name, designation, location, imageUrl });
  } catch (e) {
    back(e instanceof Error ? e.message : "Could not add member.");
  }
  revalidateTeam();
  back("Member added.", true);
}

/** Save edits (text + photo) for ANY member — built-in or added. */
export async function saveMemberAction(formData: FormData) {
  if (!isAdminAuthed()) redirect("/admin");
  const kind = String(formData.get("__kind") || "");
  const ref = String(formData.get("__ref") || "");
  if (!ref) back("Unknown member.");

  const values: Record<string, string> = {
    name: String(formData.get("name") || "").trim(),
    designation: String(formData.get("designation") || "").trim(),
    location: String(formData.get("location") || "").trim(),
  };

  try {
    const imageUrl = await resolveImage(formData);

    if (kind === "added") {
      await updateTeamMember(Number(ref), { ...values, imageUrl: imageUrl ?? "" });
    } else {
      // built-in: store as overrides so defaults stay intact
      const s = slot.member(ref);
      if (imageUrl) await setOverride(s, imageUrl);
      for (const f of TEXT_FIELDS) {
        const key = contentKey(s, f);
        if (values[f]) await setContent(key, values[f]);
        else await deleteContent(key);
      }
    }
  } catch (e) {
    back(e instanceof Error ? e.message : "Could not save member.");
  }
  revalidateTeam();
  back("Saved.", true);
}

/** Delete an added member, or reset a built-in member to its defaults. */
export async function resetMemberAction(formData: FormData) {
  if (!isAdminAuthed()) redirect("/admin");
  const kind = String(formData.get("__kind") || "");
  const ref = String(formData.get("__ref") || "");
  if (!ref) back("Unknown member.");

  if (kind === "added") {
    await deleteTeamMember(Number(ref));
    revalidateTeam();
    back("Member removed.", true);
  } else {
    const s = slot.member(ref);
    await deleteOverride(s);
    for (const f of TEXT_FIELDS) await deleteContent(contentKey(s, f));
    revalidateTeam();
    back("Reset to default.", true);
  }
}
