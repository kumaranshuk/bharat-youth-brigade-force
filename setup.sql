-- ============================================================
-- Bhartiya Yuva Shakti Sangathan — database setup
-- Paste this whole file into Neon → SQL Editor → Run.
-- Safe to run more than once (uses IF NOT EXISTS).
-- NOTE: the admin password is NOT stored here — it is the
-- ADMIN_PASSWORD environment variable you set in .env.local
-- and in Vercel. There is nothing to seed for it.
-- ============================================================

CREATE TABLE IF NOT EXISTS "join_submissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"full_name" varchar(80) NOT NULL,
	"mobile" varchar(20) NOT NULL,
	"email" varchar(120) NOT NULL,
	"state" varchar(60) NOT NULL,
	"district" varchar(60) NOT NULL,
	"city" varchar(60) NOT NULL,
	"age_group" varchar(16) NOT NULL,
	"profession" varchar(80) NOT NULL,
	"skills" text,
	"interests" jsonb NOT NULL,
	"participation" varchar(40) NOT NULL,
	"message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "contact_submissions" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" varchar(80) NOT NULL,
	"email" varchar(120) NOT NULL,
	"mobile" varchar(20),
	"subject" varchar(120) NOT NULL,
	"message" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "newsletter_subscriptions" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" varchar(120) NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "newsletter_subscriptions_email_unique" UNIQUE("email")
);

CREATE TABLE IF NOT EXISTS "media" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" varchar(255) NOT NULL,
	"url" text NOT NULL,
	"content_type" varchar(120),
	"bytes" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_key_unique" UNIQUE("key")
);

CREATE TABLE IF NOT EXISTS "image_overrides" (
	"slot" varchar(120) PRIMARY KEY NOT NULL,
	"url" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "content_overrides" (
	"key" varchar(200) PRIMARY KEY NOT NULL,
	"value" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "join_state_idx" ON "join_submissions" USING btree ("state");
CREATE INDEX IF NOT EXISTS "join_created_idx" ON "join_submissions" USING btree ("created_at");

-- Verify:
-- SELECT table_name FROM information_schema.tables WHERE table_schema='public' ORDER BY 1;
