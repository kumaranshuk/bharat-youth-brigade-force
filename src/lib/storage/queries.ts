import "server-only";
import { desc } from "drizzle-orm";
import { getDb } from "@/db";
import {
  joinSubmissions,
  contactSubmissions,
  newsletterSubscriptions,
} from "@/db/schema";
import { readRecords } from "./local-store";

export interface JoinRecord {
  id: number;
  fullName: string;
  mobile: string;
  email: string;
  state: string;
  district: string;
  city: string;
  ageGroup: string;
  profession: string;
  skills?: string | null;
  interests: string[];
  participation: string;
  message?: string | null;
  createdAt: string;
}

export interface ContactRecord {
  id: number;
  name: string;
  email: string;
  mobile?: string | null;
  subject: string;
  message: string;
  createdAt: string;
}

export interface NewsletterRecord {
  id: number;
  email: string;
  createdAt: string;
}

const iso = (v: unknown) =>
  v instanceof Date ? v.toISOString() : typeof v === "string" ? v : "";

export async function listJoins(): Promise<JoinRecord[]> {
  const db = getDb();
  if (db) {
    const rows = await db.select().from(joinSubmissions).orderBy(desc(joinSubmissions.createdAt));
    return rows.map((r) => ({
      id: r.id,
      fullName: r.fullName,
      mobile: r.mobile,
      email: r.email,
      state: r.state,
      district: r.district,
      city: r.city,
      ageGroup: r.ageGroup,
      profession: r.profession,
      skills: r.skills,
      interests: (r.interests as string[]) ?? [],
      participation: r.participation,
      message: r.message,
      createdAt: iso(r.createdAt),
    }));
  }
  const local = await readRecords<JoinRecord>("join_submissions");
  return local.slice().reverse();
}

export async function listContacts(): Promise<ContactRecord[]> {
  const db = getDb();
  if (db) {
    const rows = await db
      .select()
      .from(contactSubmissions)
      .orderBy(desc(contactSubmissions.createdAt));
    return rows.map((r) => ({
      id: r.id,
      name: r.name,
      email: r.email,
      mobile: r.mobile,
      subject: r.subject,
      message: r.message,
      createdAt: iso(r.createdAt),
    }));
  }
  const local = await readRecords<ContactRecord>("contact_submissions");
  return local.slice().reverse();
}

export async function listNewsletter(): Promise<NewsletterRecord[]> {
  const db = getDb();
  if (db) {
    const rows = await db
      .select()
      .from(newsletterSubscriptions)
      .orderBy(desc(newsletterSubscriptions.createdAt));
    return rows.map((r) => ({ id: r.id, email: r.email, createdAt: iso(r.createdAt) }));
  }
  const local = await readRecords<NewsletterRecord>("newsletter_subscriptions");
  return local.slice().reverse();
}

export async function submissionCounts() {
  const [joins, contacts, news] = await Promise.all([
    listJoins(),
    listContacts(),
    listNewsletter(),
  ]);
  return {
    joins: joins.length,
    contacts: contacts.length,
    newsletter: news.length,
    data: { joins, contacts, news },
  };
}
