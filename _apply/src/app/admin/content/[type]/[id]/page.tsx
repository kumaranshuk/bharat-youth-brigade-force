import type { Metadata } from "next";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Save } from "lucide-react";
import { isAdminAuthed } from "@/lib/admin";
import {
  findContentItem,
  contentFields,
  getContent,
  effectiveValue,
  type ContentType,
} from "@/lib/content";
import { saveContentAction } from "../../actions";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/field";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit content", robots: { index: false, follow: false } };

export default async function ContentEditorPage({
  params,
  searchParams,
}: {
  params: { type: string; id: string };
  searchParams: { ok?: string };
}) {
  if (!isAdminAuthed()) redirect("/admin");

  const ref = findContentItem(params.type, params.id);
  if (!ref) notFound();

  const map = await getContent();
  const fields = contentFields[params.type as ContentType];

  return (
    <div className="container min-h-screen pt-28 pb-20 sm:pt-32">
      <Link href="/admin/content" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to content list
      </Link>

      <div className="mt-4 max-w-2xl">
        <p className="text-xs uppercase tracking-wide text-muted-foreground/70">{ref.group}</p>
        <h1 className="mt-1 font-display text-2xl font-bold">{ref.label}</h1>

        {searchParams.ok && (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-bharat-green/40 bg-bharat-green/10 p-3 text-sm text-bharat-green">
            <CheckCircle2 className="h-4 w-4" /> Saved. Changes go live within a minute.
          </p>
        )}

        <form action={saveContentAction} className="mt-6 space-y-5">
          <input type="hidden" name="__type" value={ref.type} />
          <input type="hidden" name="__id" value={ref.id} />

          {fields.map((f) => {
            const value = effectiveValue(ref.item, ref.slot, f.field, map);
            return (
              <div key={f.field}>
                <Label htmlFor={f.field}>{f.label}</Label>
                {f.type === "multiline" ? (
                  <Textarea id={f.field} name={f.field} defaultValue={value} rows={4} />
                ) : (
                  <Input id={f.field} name={f.field} defaultValue={value} />
                )}
              </div>
            );
          })}

          <p className="text-xs text-muted-foreground">
            Tip: clear a field and save to reset it back to the original text.
          </p>

          <div className="flex gap-3 border-t border-border pt-5">
            <Button type="submit">
              <Save className="h-4 w-4" /> Save changes
            </Button>
            <Link
              href="/admin/content"
              className="inline-flex items-center rounded-full px-4 text-sm font-semibold text-muted-foreground hover:text-foreground"
            >
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
