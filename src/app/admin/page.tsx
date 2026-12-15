import type { Metadata } from "next";
import { Lock, LogOut, Download, Users, Mail, Inbox, ShieldAlert, Image as ImageIcon, FileText } from "lucide-react";
import { isAdminAuthed, adminConfigured } from "@/lib/admin";
import { submissionCounts } from "@/lib/storage/queries";
import { adminLogin, adminLogout } from "./actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import { isDatabaseConfigured } from "@/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  if (!adminConfigured()) {
    return (
      <Shell>
        <div className="mx-auto max-w-lg rounded-2xl border border-border bg-card p-8 text-center">
          <ShieldAlert className="mx-auto h-8 w-8 text-saffron" />
          <h1 className="mt-4 font-display text-2xl font-semibold">Admin not configured</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Set an <code className="rounded bg-muted px-1.5 py-0.5">ADMIN_PASSWORD</code>{" "}
            environment variable (locally in <code className="rounded bg-muted px-1.5 py-0.5">.env.local</code>,
            and in Vercel → Settings → Environment Variables) to enable the admin dashboard,
            then redeploy.
          </p>
        </div>
      </Shell>
    );
  }

  if (!isAdminAuthed()) {
    return (
      <Shell>
        <div className="mx-auto max-w-sm rounded-2xl border border-border bg-card p-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-muted text-saffron">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="text-center font-display text-2xl font-semibold">Admin sign-in</h1>
          <p className="mt-1 text-center text-sm text-muted-foreground">
            Enter the admin password to view submissions.
          </p>
          <form action={adminLogin} className="mt-6 space-y-3">
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                autoFocus
                autoComplete="current-password"
                placeholder="••••••••"
              />
            </div>
            {searchParams.error === "1" && (
              <p className="text-xs font-medium text-destructive">Incorrect password.</p>
            )}
            {searchParams.error === "rate" && (
              <p className="text-xs font-medium text-destructive">
                Too many attempts. Please wait a few minutes.
              </p>
            )}
            <Button type="submit" className="w-full">
              Sign in
            </Button>
          </form>
        </div>
      </Shell>
    );
  }

  const { joins, contacts, newsletter, data } = await submissionCounts();

  return (
    <Shell>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold">Submissions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {isDatabaseConfigured() ? (
              <Badge variant="green">Connected to Neon database</Badge>
            ) : (
              <Badge variant="outline" className="border-dashed">
                Local storage (no database configured)
              </Badge>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/admin/content"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-saffron/50 hover:text-saffron"
          >
            <FileText className="h-4 w-4" /> Edit content
          </a>
          <a
            href="/admin/team"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-saffron/50 hover:text-saffron"
          >
            <Users className="h-4 w-4" /> Manage team
          </a>
          <a
            href="/admin/photos"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-saffron/50 hover:text-saffron"
          >
            <ImageIcon className="h-4 w-4" /> Manage photos
          </a>
          <form action={adminLogout}>
            <Button type="submit" variant="outline" size="sm">
              <LogOut className="h-4 w-4" /> Sign out
            </Button>
          </form>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        <Stat icon={Users} label="Join registrations" value={joins} />
        <Stat icon={Inbox} label="Contact messages" value={contacts} />
        <Stat icon={Mail} label="Newsletter signups" value={newsletter} />
      </div>

      {/* JOIN */}
      <Section
        title="Join registrations"
        count={joins}
        exportHref="/admin/export/joins"
        empty="No join registrations yet."
      >
        {data.joins.length > 0 && (
          <Table
            head={["Name", "Mobile", "Email", "Location", "Age", "Profession", "Interests", "Participation", "When"]}
            rows={data.joins.map((r) => [
              r.fullName,
              r.mobile,
              r.email,
              `${r.city}, ${r.state}`,
              r.ageGroup,
              r.profession,
              r.interests.join(", "),
              r.participation,
              formatDate(r.createdAt, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
            ])}
          />
        )}
      </Section>

      {/* CONTACT */}
      <Section
        title="Contact messages"
        count={contacts}
        exportHref="/admin/export/contacts"
        empty="No contact messages yet."
      >
        {data.contacts.length > 0 && (
          <Table
            head={["Name", "Email", "Mobile", "Subject", "Message", "When"]}
            rows={data.contacts.map((r) => [
              r.name,
              r.email,
              r.mobile || "—",
              r.subject,
              r.message,
              formatDate(r.createdAt, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
            ])}
            wrapLast
          />
        )}
      </Section>

      {/* NEWSLETTER */}
      <Section
        title="Newsletter signups"
        count={newsletter}
        exportHref="/admin/export/newsletter"
        empty="No newsletter signups yet."
      >
        {data.news.length > 0 && (
          <Table
            head={["Email", "When"]}
            rows={data.news.map((r) => [
              r.email,
              formatDate(r.createdAt, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
            ])}
          />
        )}
      </Section>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="container min-h-screen pt-28 pb-20 sm:pt-32">{children}</div>;
}

function Stat({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <Icon className="h-5 w-5 text-saffron" />
      <p className="mt-3 font-display text-3xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function Section({
  title,
  count,
  exportHref,
  empty,
  children,
}: {
  title: string;
  count: number;
  exportHref: string;
  empty: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="mt-10">
      <div className="mb-3 flex items-center justify-between gap-4">
        <h2 className="font-display text-xl font-semibold">
          {title} <span className="text-muted-foreground">({count})</span>
        </h2>
        {count > 0 && (
          <a
            href={exportHref}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:border-saffron/50 hover:text-saffron"
          >
            <Download className="h-4 w-4" /> CSV
          </a>
        )}
      </div>
      {count > 0 ? (
        children
      ) : (
        <div className="rounded-2xl border border-dashed border-border bg-card/50 p-8 text-center text-sm text-muted-foreground">
          {empty}
        </div>
      )}
    </section>
  );
}

function Table({
  head,
  rows,
  wrapLast,
}: {
  head: string[];
  rows: (string | number)[][];
  wrapLast?: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-border">
      <table className="w-full min-w-[720px] border-collapse text-sm">
        <thead>
          <tr className="bg-muted/40 text-left">
            {head.map((h) => (
              <th key={h} className="whitespace-nowrap px-4 py-3 font-semibold text-muted-foreground">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-border align-top">
              {row.map((cell, j) => (
                <td
                  key={j}
                  className={
                    wrapLast && j === row.length - 2
                      ? "max-w-xs px-4 py-3 text-foreground"
                      : "whitespace-nowrap px-4 py-3 text-foreground"
                  }
                >
                  {String(cell)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
