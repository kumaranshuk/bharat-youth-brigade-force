import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdminAuthed } from "@/lib/admin";
import { isR2Configured, uploadToR2 } from "@/lib/storage/r2";
import { setOverride, deleteOverride } from "@/lib/storage/overrides";

export const dynamic = "force-dynamic";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

function back(msg?: string, ok = false) {
  const u = new URL("/admin/photos", "http://local");
  if (msg) u.searchParams.set(ok ? "ok" : "err", msg);
  return NextResponse.redirect(new URL(u.pathname + u.search, process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"), 303);
}

function revalidateFor(slot: string) {
  revalidatePath("/");
  const [type, slug] = slot.split(":");
  const map: Record<string, string> = {
    program: "/programs",
    event: "/events",
    chapter: "/chapters",
    story: "/stories",
    leader: "/leadership",
  };
  if (map[type]) {
    revalidatePath(map[type]);
    if (type !== "leader" && slug) revalidatePath(`${map[type]}/${slug}`);
  }
}

export async function POST(req: Request) {
  if (!isAdminAuthed()) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return back("Invalid form submission.");
  }

  const slot = String(form.get("slot") || "").trim();
  const action = String(form.get("action") || "upload");
  if (!slot) return back("Missing image slot.");

  try {
    if (action === "reset") {
      await deleteOverride(slot);
      revalidateFor(slot);
      return back("Reset to default.", true);
    }

    if (action === "url") {
      const url = String(form.get("url") || "").trim();
      if (!/^https?:\/\/.+/i.test(url)) return back("Enter a valid image URL (https://…).");
      await setOverride(slot, url);
      revalidateFor(slot);
      return back("Image updated from URL.", true);
    }

    // default: file upload
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return back("Choose an image file to upload.");
    }
    const ext = ALLOWED[file.type];
    if (!ext) return back("Unsupported file type. Use JPG, PNG, WebP, AVIF or GIF.");
    if (file.size > MAX_BYTES) return back("Image is too large (max 8 MB).");

    if (!isR2Configured()) {
      return back("R2 is not configured yet — use the 'paste URL' option, or add R2 keys.");
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const safeSlot = slot.replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    const key = `uploads/${safeSlot}-${Date.now()}.${ext}`;
    const url = await uploadToR2(key, bytes, file.type);

    await setOverride(slot, url);
    revalidateFor(slot);
    return back("Photo uploaded.", true);
  } catch (err) {
    console.error("photo update failed", err);
    return back(err instanceof Error ? err.message : "Update failed.");
  }
}
