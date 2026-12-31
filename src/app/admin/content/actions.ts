"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdminAuthed } from "@/lib/admin";
import { contentFields, findContentItem, contentKey, type ContentType } from "@/lib/content";
import { setContent, deleteContent } from "@/lib/storage/content-store";
import { setOverride, deleteOverride } from "@/lib/storage/overrides";
import { isR2Configured, uploadToR2 } from "@/lib/storage/r2";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};
const MAX_BYTES = 8 * 1024 * 1024;

async function resolveImage(form: FormData, slot: string): Promise<string | undefined> {
  const url = String(form.get("__imageUrl") || "").trim();
  const file = form.get("__imageFile");
  if (file instanceof File && file.size > 0) {
    const ext = ALLOWED[file.type];
    if (!ext) throw new Error("Unsupported image type (use JPG, PNG, WebP, AVIF, GIF).");
    if (file.size > MAX_BYTES) throw new Error("Image too large (max 8 MB).");
    if (!isR2Configured()) throw new Error("R2 not configured — paste an image URL instead.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const key = `uploads/${slot.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-${Date.now()}.${ext}`;
    return uploadToR2(key, bytes, file.type);
  }
  if (url && /^https?:\/\/.+/i.test(url)) return url;
  if (url) throw new Error("Enter a valid image URL (https://…).");
  return undefined;
}

function revalidateFor(type: string, id: string) {
  revalidatePath("/");
  const base: Record<string, string> = {
    program: "/programs",
    event: "/events",
    chapter: "/chapters",
    story: "/stories",
    leader: "/leadership",
    hero: "/",
  };
  if (base[type]) {
    revalidatePath(base[type]);
    if (type !== "leader" && type !== "hero") revalidatePath(`${base[type]}/${id}`);
  }
}

export async function saveContentAction(formData: FormData) {
  if (!isAdminAuthed()) redirect("/admin");

  const type = String(formData.get("__type") || "");
  const id = String(formData.get("__id") || "");
  const ref = findContentItem(type, id);
  if (!ref) redirect("/admin/content?err=Unknown%20item");

  try {
    // text fields
    for (const spec of contentFields[type as ContentType]) {
      const raw = formData.get(spec.field);
      const val = typeof raw === "string" ? raw.trim() : "";
      const key = contentKey(ref!.slot, spec.field);
      if (val === "") await deleteContent(key);
      else await setContent(key, val);
    }
    // photo (optional)
    const imageUrl = await resolveImage(formData, ref!.slot);
    if (imageUrl) await setOverride(ref!.slot, imageUrl);
  } catch (e) {
    redirect(`/admin/content/${type}/${id}?err=${encodeURIComponent(e instanceof Error ? e.message : "Save failed")}`);
  }

  revalidateFor(type, id);
  redirect(`/admin/content/${type}/${id}?ok=Saved`);
}

export async function resetPhotoAction(formData: FormData) {
  if (!isAdminAuthed()) redirect("/admin");
  const type = String(formData.get("__type") || "");
  const id = String(formData.get("__id") || "");
  const ref = findContentItem(type, id);
  if (!ref) redirect("/admin/content?err=Unknown%20item");
  await deleteOverride(ref!.slot);
  revalidateFor(type, id);
  redirect(`/admin/content/${type}/${id}?ok=Photo%20reset%20to%20default`);
}
