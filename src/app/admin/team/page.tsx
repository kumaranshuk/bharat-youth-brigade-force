import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, UserPlus, Trash2, Save, RotateCcw, CheckCircle2, AlertCircle } from "lucide-react";
import { isAdminAuthed } from "@/lib/admin";
import { isR2Configured } from "@/lib/storage/r2";
import { listTeamMembers } from "@/lib/storage/team-store";
import { team as codeTeam } from "@/data/team";
import { DEFAULT_MEMBER_IMG } from "@/lib/team-roster";
import { getOverrides, slot } from "@/lib/images";
import { getContent, contentKey } from "@/lib/content";
import { addMemberAction, saveMemberAction, resetMemberAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage team", robots: { index: false, follow: false } };

interface Row {
  kind: "builtin" | "added";
  ref: string;
  name: string;
  designation: string;
  location: string;
  image: string;
  customized: boolean;
}

export default async function AdminTeamPage({
  searchParams,
}: {
  searchParams: { ok?: string; err?: string };
}) {
  if (!isAdminAuthed()) redirect("/admin");

  const r2 = isR2Configured();
  const [added, overrides, content] = await Promise.all([
    listTeamMembers(),
    getOverrides(),
    getContent(),
  ]);

  const builtinRows: Row[] = codeTeam.map((m) => {
    const s = slot.member(m.slug);
    const nameK = contentKey(s, "name");
    const desK = contentKey(s, "designation");
    const locK = contentKey(s, "location");
    const customized =
      overrides[s] !== undefined ||
      content[nameK] !== undefined ||
      content[desK] !== undefined ||
      content[locK] !== undefined;
    return {
      kind: "builtin",
      ref: m.slug,
      name: content[nameK] ?? m.name,
      designation: content[desK] ?? m.designation,
      location: content[locK] ?? m.location,
      image: overrides[s] || m.image,
      customized,
    };
  });

  const addedRows: Row[] = added.map((r) => ({
    kind: "added",
    ref: String(r.id),
    name: r.name,
    designation: r.designation,
    location: r.location ?? "",
    image: r.imageUrl || DEFAULT_MEMBER_IMG,
    customized: true,
  }));

  const rows = [...addedRows, ...builtinRows];

  return (
    <div className="container min-h-screen pt-28 pb-20 sm:pt-32">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to submissions
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Team</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Add, edit (name, designation, photo) and delete team members — everything in one place.
          </p>
        </div>
        {r2 ? <Badge variant="green">Photo uploads on</Badge> : <Badge variant="outline" className="border-dashed">Paste URL only</Badge>}
      </div>

      {searchParams.ok && (
        <p className="mt-4 flex items-center gap-2 rounded-xl border border-bharat-green/40 bg-bharat-green/10 p-3 text-sm text-bharat-green">
          <CheckCircle2 className="h-4 w-4" /> {searchParams.ok}
        </p>
      )}
      {searchParams.err && (
        <p className="mt-4 flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertCircle className="h-4 w-4" /> {searchParams.err}
        </p>
      )}

      {/* ADD MEMBER */}
      <section className="mt-8 rounded-2xl border border-saffron/30 bg-gradient-to-b from-saffron/5 to-transparent p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
          <UserPlus className="h-5 w-5 text-saffron" /> Add a new member
        </h2>
        <form action={addMemberAction} className="mt-4 grid gap-4 sm:grid-cols-2" encType="multipart/form-data">
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input id="name" name="name" required placeholder="Full name" />
          </div>
          <div>
            <Label htmlFor="designation">Designation *</Label>
            <Input id="designation" name="designation" required placeholder="e.g. State Secretary — Bihar" />
          </div>
          <div>
            <Label htmlFor="location">Location</Label>
            <Input id="location" name="location" placeholder="City / State" />
          </div>
          <div>
            <Label>Photo (upload or paste URL)</Label>
            <FileInput r2={r2} />
            <Input name="url" placeholder="…or paste image URL" className="mt-2" />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit">
              <UserPlus className="h-4 w-4" /> Add member
            </Button>
          </div>
        </form>
      </section>

      {/* ALL MEMBERS */}
      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-semibold">
          All team members <span className="text-muted-foreground">({rows.length})</span>
        </h2>
        <div className="grid gap-4 lg:grid-cols-2">
          {rows.map((row) => (
            <MemberEditCard key={`${row.kind}:${row.ref}`} row={row} r2={r2} />
          ))}
        </div>
      </section>
    </div>
  );
}

function FileInput({ r2 }: { r2: boolean }) {
  return (
    <input
      type="file"
      name="file"
      accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
      disabled={!r2}
      className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-foreground disabled:opacity-50"
    />
  );
}

function MemberEditCard({ row, r2 }: { row: Row; r2: boolean }) {
  const formId = `m-${row.kind}-${row.ref}`;
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-start gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={row.image} alt="" className="h-20 w-16 shrink-0 rounded-lg bg-ink-soft object-cover" />
        <form id={formId} action={saveMemberAction} className="flex-1 space-y-2" encType="multipart/form-data">
          <input type="hidden" name="__kind" value={row.kind} />
          <input type="hidden" name="__ref" value={row.ref} />
          <Input name="name" defaultValue={row.name} placeholder="Name" className="h-9 py-1.5" />
          <Input name="designation" defaultValue={row.designation} placeholder="Designation" className="h-9 py-1.5" />
          <Input name="location" defaultValue={row.location} placeholder="Location" className="h-9 py-1.5" />
          <FileInput r2={r2} />
          <Input name="url" placeholder="…or new image URL" className="h-9 py-1.5" />
        </form>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-border pt-3">
        <Button type="submit" form={formId} size="sm" variant="outline">
          <Save className="h-3.5 w-3.5" /> Save
        </Button>
        <div className="flex items-center gap-2">
          {row.kind === "builtin" ? (
            <Badge variant="outline">{row.customized ? "Edited" : "Default"}</Badge>
          ) : (
            <Badge variant="green">Added</Badge>
          )}
          {(row.kind === "added" || row.customized) && (
            <form action={resetMemberAction}>
              <input type="hidden" name="__kind" value={row.kind} />
              <input type="hidden" name="__ref" value={row.ref} />
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-destructive/40 px-4 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10"
              >
                {row.kind === "added" ? (
                  <>
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
