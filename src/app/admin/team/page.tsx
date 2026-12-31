import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, UserPlus, Trash2, Save, CheckCircle2, AlertCircle } from "lucide-react";
import { isAdminAuthed } from "@/lib/admin";
import { isR2Configured } from "@/lib/storage/r2";
import { listTeamMembers } from "@/lib/storage/team-store";
import { addMemberAction, updateMemberAction, deleteMemberAction } from "./actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Manage team", robots: { index: false, follow: false } };

export default async function AdminTeamPage({
  searchParams,
}: {
  searchParams: { ok?: string; err?: string };
}) {
  if (!isAdminAuthed()) redirect("/admin");
  const members = await listTeamMembers();
  const r2 = isR2Configured();

  const fileInput = (
    <input
      type="file"
      name="file"
      accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
      disabled={!r2}
      className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-foreground disabled:opacity-50"
    />
  );

  return (
    <div className="container min-h-screen pt-28 pb-20 sm:pt-32">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to submissions
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Manage team</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Add new team members here. The built-in roster is edited under Edit content &amp; Manage photos.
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
      <section className="mt-8 rounded-2xl border border-border bg-card p-6">
        <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
          <UserPlus className="h-5 w-5 text-saffron" /> Add a member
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
            {fileInput}
            <Input name="url" placeholder="…or paste image URL" className="mt-2" />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit">
              <UserPlus className="h-4 w-4" /> Add member
            </Button>
          </div>
        </form>
      </section>

      {/* EXISTING ADDED MEMBERS */}
      <section className="mt-10">
        <h2 className="mb-4 font-display text-xl font-semibold">
          Added members <span className="text-muted-foreground">({members.length})</span>
        </h2>
        {members.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-card/50 p-6 text-center text-sm text-muted-foreground">
            No members added yet. Use the form above — they appear on the Team page instantly.
          </p>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {members.map((m) => (
              <div key={m.id} className="rounded-2xl border border-border bg-card p-5">
                <div className="flex items-start gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.imageUrl || ""}
                    alt=""
                    className="h-16 w-16 shrink-0 rounded-lg bg-ink-soft object-cover"
                  />
                  <form id={`member-${m.id}`} action={updateMemberAction} className="flex-1 space-y-2" encType="multipart/form-data">
                    <input type="hidden" name="id" value={m.id} />
                    <Input name="name" defaultValue={m.name} className="h-9 py-1.5" />
                    <Input name="designation" defaultValue={m.designation} className="h-9 py-1.5" />
                    <Input name="location" defaultValue={m.location ?? ""} placeholder="Location" className="h-9 py-1.5" />
                    <div className="flex items-center gap-2">
                      {fileInput}
                    </div>
                    <Input name="url" placeholder="…or new image URL" className="h-9 py-1.5" />
                  </form>
                </div>
                <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
                  <Button type="submit" form={`member-${m.id}`} size="sm" variant="outline">
                    <Save className="h-3.5 w-3.5" /> Save
                  </Button>
                  <form action={deleteMemberAction}>
                    <input type="hidden" name="id" value={m.id} />
                    <button
                      type="submit"
                      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-destructive/40 px-4 text-sm font-semibold text-destructive transition-colors hover:bg-destructive/10"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Delete
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
