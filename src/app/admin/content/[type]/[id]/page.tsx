import type { Metadata } from "next";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, AlertCircle, Save, Upload, RotateCcw, ImageIcon } from "lucide-react";
import { isAdminAuthed } from "@/lib/admin";
import {
  findContentItem,
  contentFields,
  getContent,
  effectiveValue,
  type ContentType,
} from "@/lib/content";
import { getOverrides } from "@/lib/images";
import { isR2Configured } from "@/lib/storage/r2";
import { saveContentAction, resetPhotoAction } from "../../actions";
import { Button } from "@/components/ui/button";
import { Input, Textarea, Label } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Edit", robots: { index: false, follow: false } };

export default async function ContentEditorPage({
  params,
  searchParams,
}: {
  params: { type: string; id: string };
  searchParams: { ok?: string; err?: string };
}) {
  if (!isAdminAuthed()) redirect("/admin");

  const ref = findContentItem(params.type, params.id);
  if (!ref) notFound();

  const [map, overrides] = await Promise.all([getContent(), getOverrides()]);
  const fields = contentFields[params.type as ContentType];
  const r2 = isR2Configured();

  const photoOverridden = overrides[ref.slot] !== undefined;
  const currentImage = overrides[ref.slot] || ref.item?.image || "";

  return (
    <div className="container min-h-screen pt-28 pb-20 sm:pt-32">
      <Link href="/admin/content" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to list
      </Link>

      <div className="mt-4 max-w-2xl">
        <p className="text-xs uppercase tracking-wide text-muted-foreground/70">{ref.group}</p>
        <h1 className="mt-1 font-display text-2xl font-bold">{ref.label}</h1>

        {searchParams.ok && (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-bharat-green/40 bg-bharat-green/10 p-3 text-sm text-bharat-green">
            <CheckCircle2 className="h-4 w-4" /> Saved. Changes go live within a minute.
          </p>
        )}
        {searchParams.err && (
          <p className="mt-4 flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" /> {searchParams.err}
          </p>
        )}

        <form action={saveContentAction} className="mt-6 space-y-5" encType="multipart/form-data">
          <input type="hidden" name="__type" value={ref.type} />
          <input type="hidden" name="__id" value={ref.id} />

          {/* PHOTO */}
          {currentImage ? (
            <div className="rounded-2xl border border-border bg-card p-5">
              <div className="flex items-center justify-between">
                <Label className="mb-0 flex items-center gap-1.5">
                  <ImageIcon className="h-4 w-4 text-saffron" /> Photo
                </Label>
                {photoOverridden && <Badge variant="green">Custom</Badge>}
              </div>
              <div className="mt-3 flex items-start gap-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={currentImage} alt="" className="h-24 w-32 shrink-0 rounded-lg bg-ink-soft object-cover" />
                <div className="min-w-0 flex-1 space-y-2">
                  <input
                    type="file"
                    name="__imageFile"
                    accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                    disabled={!r2}
                    className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-foreground disabled:opacity-50"
                  />
                  <Input name="__imageUrl" placeholder="…or paste image URL" className="h-9 py-1.5 text-xs" />
                  <p className="text-[11px] text-muted-foreground">
                    {r2 ? "Upload a file or paste a URL. " : "R2 off — paste a URL. "}
                    Saved together with the text below.
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {/* TEXT */}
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

          {fields.length > 0 && (
            <p className="text-xs text-muted-foreground">
              Tip: clear a text field and save to reset it to the original.
            </p>
          )}

          <div className="flex items-center gap-3 border-t border-border pt-5">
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

        {/* Reset photo (separate action) */}
        {photoOverridden && (
          <form action={resetPhotoAction} className="mt-3">
            <input type="hidden" name="__type" value={ref.type} />
            <input type="hidden" name="__id" value={ref.id} />
            <button type="submit" className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive">
              <RotateCcw className="h-3.5 w-3.5" /> Reset photo to default
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
