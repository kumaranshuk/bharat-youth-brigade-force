"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdminAuthed } from "@/lib/admin";
import { isR2Configured, uploadToR2 } from "@/lib/storage/r2";
import { addTeamMember, updateTeamMember, deleteTeamMember } from "@/lib/storage/team-store";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};
const MAX_BYTES = 8 * 1024 * 1024;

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
  revalidatePath("/team");
  revalidatePath("/");
  back("Member added.", true);
}

export async function updateMemberAction(formData: FormData) {
  if (!isAdminAuthed()) redirect("/admin");
  const id = Number(formData.get("id"));
  if (!id) back("Unknown member.");
  const name = String(formData.get("name") || "").trim();
  const designation = String(formData.get("designation") || "").trim();
  const location = String(formData.get("location") || "").trim();

  try {
    const imageUrl = await resolveImage(formData);
    await updateTeamMember(id, { name, designation, location, imageUrl: imageUrl ?? "" });
  } catch (e) {
    back(e instanceof Error ? e.message : "Could not update member.");
  }
  revalidatePath("/team");
  revalidatePath("/");
  back("Member updated.", true);
}

export async function deleteMemberAction(formData: FormData) {
  if (!isAdminAuthed()) redirect("/admin");
  const id = Number(formData.get("id"));
  if (id) {
    await deleteTeamMember(id);
    revalidatePath("/team");
    revalidatePath("/");
  }
  back("Member removed.", true);
}
