import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Pencil, FileText } from "lucide-react";
import { isAdminAuthed } from "@/lib/admin";
import { contentCatalogue, contentGroups, getContent, contentKey, contentFields, type ContentType } from "@/lib/content";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Content", robots: { index: false, follow: false } };

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: { err?: string };
}) {
  if (!isAdminAuthed()) redirect("/admin");

  const catalogue = contentCatalogue();
  const map = await getContent();

  const isEdited = (type: ContentType, slot: string) =>
    contentFields[type].some((f) => map[contentKey(slot, f.field)] !== undefined);

  return (
    <div className="container min-h-screen pt-28 pb-20 sm:pt-32">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to submissions
      </Link>
      <div className="mt-4">
        <h1 className="font-display text-3xl font-bold">Edit content</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Change titles, descriptions, quotes and other text. Updates appear within a minute — no redeploy.
        </p>
      </div>
      {searchParams.err && (
        <p className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          {searchParams.err}
        </p>
      )}

      {contentGroups.map(({ type, group }) => {
        const items = catalogue.filter((c) => c.type === type);
        if (!items.length) return null;
        return (
          <section key={type} className="mt-10">
            <h2 className="mb-3 font-display text-xl font-semibold">
              {group} <span className="text-muted-foreground">({items.length})</span>
            </h2>
            <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border">
              {items.map((c) => (
                <li key={`${c.type}:${c.id}`}>
                  <Link
                    href={`/admin/content/${c.type}/${c.id}`}
                    className="flex items-center justify-between gap-4 bg-card px-5 py-3.5 transition-colors hover:bg-muted/50"
                  >
                    <span className="flex items-center gap-2 text-sm text-foreground">
                      <FileText className="h-4 w-4 text-saffron" />
                      {c.label}
                      {isEdited(type, c.slot) && <Badge variant="green">Edited</Badge>}
                    </span>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-saffron">
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
