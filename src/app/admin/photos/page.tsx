import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

// Photos are now edited together with text under "Content & photos".
export default function AdminPhotosRedirect() {
  redirect("/admin/content");
}
