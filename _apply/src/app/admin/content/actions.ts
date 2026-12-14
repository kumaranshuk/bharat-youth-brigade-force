"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { isAdminAuthed } from "@/lib/admin";
import { contentFields, findContentItem, contentKey, type ContentType } from "@/lib/content";
import { setContent, deleteContent } from "@/lib/storage/content-store";

export async function saveContentAction(formData: FormData) {
  if (!isAdminAuthed()) redirect("/admin");

  const type = String(formData.get("__type") || "");
  const id = String(formData.get("__id") || "");
  const ref = findContentItem(type, id);
  if (!ref) redirect("/admin/content?err=Unknown%20item");

  for (const spec of contentFields[type as ContentType]) {
    const raw = formData.get(spec.field);
    const val = typeof raw === "string" ? raw.trim() : "";
    const key = contentKey(ref.slot, spec.field);
    if (val === "") await deleteContent(key);
    else await setContent(key, val);
  }

  revalidatePath("/");
  const base: Record<string, string> = {
    program: "/programs",
    event: "/events",
    chapter: "/chapters",
    story: "/stories",
    leader: "/leadership",
  };
  if (base[type]) {
    revalidatePath(base[type]);
    if (type !== "leader") revalidatePath(`${base[type]}/${id}`);
  }

  redirect(`/admin/content/${type}/${id}?ok=Saved`);
}
