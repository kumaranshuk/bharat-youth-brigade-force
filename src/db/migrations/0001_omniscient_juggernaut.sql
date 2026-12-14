CREATE TABLE "image_overrides" (
	"slot" varchar(120) PRIMARY KEY NOT NULL,
	"url" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
