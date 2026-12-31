import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Upload, Link2, Trash2, CheckCircle2, AlertCircle, ImageIcon } from "lucide-react";
import { isAdminAuthed } from "@/lib/admin";
import { imageCatalogue, imageGroups, getOverrides, type ImageSlot } from "@/lib/images";
import { isR2Configured } from "@/lib/storage/r2";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Photos", robots: { index: false, follow: false } };

export default async function AdminPhotosPage({
  searchParams,
}: {
  searchParams: { ok?: string; err?: string };
}) {
  if (!isAdminAuthed()) redirect("/admin");

  const catalogue = imageCatalogue();
  const overrides = await getOverrides();
  const r2 = isR2Configured();

  return (
    <div className="container min-h-screen pt-28 pb-20 sm:pt-32">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to submissions
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Photos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Replace any image on the site. Changes appear within a minute — no redeploy needed.
          </p>
        </div>
        {r2 ? (
          <Badge variant="green">R2 uploads enabled</Badge>
        ) : (
          <Badge variant="outline" className="border-dashed">
            R2 not configured — use “Paste URL”
          </Badge>
        )}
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

      {imageGroups.map((group) => {
        const items = catalogue.filter((c) => c.group === group);
        if (!items.length) return null;
        return (
          <section key={group} className="mt-10">
            <h2 className="mb-4 font-display text-xl font-semibold">
              {group} <span className="text-muted-foreground">({items.length})</span>
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <PhotoCard key={item.key} item={item} current={overrides[item.key]} r2={r2} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function PhotoCard({
  item,
  current,
  r2,
}: {
  item: ImageSlot;
  current?: string;
  r2: boolean;
}) {
  const effective = current || item.defaultUrl;
  const overridden = Boolean(current);

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="relative aspect-[16/10] bg-ink-soft">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={effective} alt={item.label} className="h-full w-full object-cover" />
        {overridden && (
          <span className="absolute left-2 top-2 rounded-full bg-bharat-green px-2 py-0.5 text-[11px] font-semibold text-ink">
            Updated
          </span>
        )}
      </div>
      <div className="p-4">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
          <ImageIcon className="h-4 w-4 text-saffron" />
          <span className="truncate">{item.label}</span>
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">{item.key}</p>

        {/* Upload file (R2) */}
        <form action="/admin/photos/upload" method="post" encType="multipart/form-data" className="mt-3 space-y-2">
          <input type="hidden" name="slot" value={item.key} />
          <input type="hidden" name="action" value="upload" />
          <input
            type="file"
            name="file"
            accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
            required
            disabled={!r2}
            className="block w-full text-xs text-muted-foreground file:mr-3 file:rounded-full file:border-0 file:bg-muted file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-foreground hover:file:bg-muted/70 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!r2}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-full gradient-saffron px-3 py-2 text-xs font-semibold text-ink disabled:opacity-40"
          >
            <Upload className="h-3.5 w-3.5" /> Upload new photo
          </button>
        </form>

        {/* Paste URL (edit) + Delete (reset to default) */}
        <div className="mt-2 flex gap-2">
          <form action="/admin/photos/upload" method="post" className="flex min-w-0 flex-1 gap-2">
            <input type="hidden" name="slot" value={item.key} />
            <input type="hidden" name="action" value="url" />
            <input
              type="url"
              name="url"
              placeholder="or paste image URL…"
              required
              className="min-w-0 flex-1 rounded-lg border border-input bg-ink-soft px-2.5 py-1.5 text-xs text-foreground placeholder:text-muted-foreground/70 focus:border-saffron/60 focus:outline-none"
            />
            <button type="submit" className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs text-muted-foreground hover:text-foreground" title="Use this URL">
              <Link2 className="h-3.5 w-3.5" /> Set
            </button>
          </form>
          {overridden && (
            <form action="/admin/photos/upload" method="post">
              <input type="hidden" name="slot" value={item.key} />
              <input type="hidden" name="action" value="reset" />
              <button
                type="submit"
                title="Delete this photo (reset to default)"
                className="inline-flex h-full items-center gap-1 rounded-lg border border-destructive/40 px-2.5 py-1.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
