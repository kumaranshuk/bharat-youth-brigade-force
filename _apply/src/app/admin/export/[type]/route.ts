import { NextResponse } from "next/server";
import { isAdminAuthed } from "@/lib/admin";
import { listJoins, listContacts, listNewsletter } from "@/lib/storage/queries";

export const dynamic = "force-dynamic";

function toCsv(headers: string[], rows: (string | number | null | undefined)[][]) {
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [headers.map(esc).join(",")];
  for (const row of rows) lines.push(row.map(esc).join(","));
  return lines.join("\r\n");
}

export async function GET(_req: Request, { params }: { params: { type: string } }) {
  if (!isAdminAuthed()) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const type = params.type;
  let csv = "";
  let filename = "export.csv";

  if (type === "joins") {
    const rows = await listJoins();
    csv = toCsv(
      ["id", "full_name", "mobile", "email", "state", "district", "city", "age_group", "profession", "skills", "interests", "participation", "message", "created_at"],
      rows.map((r) => [r.id, r.fullName, r.mobile, r.email, r.state, r.district, r.city, r.ageGroup, r.profession, r.skills ?? "", (r.interests || []).join("; "), r.participation, r.message ?? "", r.createdAt]),
    );
    filename = "join_registrations.csv";
  } else if (type === "contacts") {
    const rows = await listContacts();
    csv = toCsv(
      ["id", "name", "email", "mobile", "subject", "message", "created_at"],
      rows.map((r) => [r.id, r.name, r.email, r.mobile ?? "", r.subject, r.message, r.createdAt]),
    );
    filename = "contact_messages.csv";
  } else if (type === "newsletter") {
    const rows = await listNewsletter();
    csv = toCsv(["id", "email", "created_at"], rows.map((r) => [r.id, r.email, r.createdAt]));
    filename = "newsletter_signups.csv";
  } else {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
