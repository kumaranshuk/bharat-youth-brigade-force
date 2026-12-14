"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { verifyPassword, setAdminCookie, clearAdminCookie } from "@/lib/admin";
import { rateLimit } from "@/lib/rate-limit";

export async function adminLogin(formData: FormData) {
  const h = headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const gate = rateLimit(`admin-login:${ip}`, { limit: 6, windowMs: 5 * 60_000 });
  if (!gate.ok) {
    redirect("/admin?error=rate");
  }

  const password = String(formData.get("password") || "");
  const token = verifyPassword(password);
  if (!token) {
    redirect("/admin?error=1");
  }
  setAdminCookie(token);
  redirect("/admin");
}

export async function adminLogout() {
  clearAdminCookie();
  redirect("/admin");
}
