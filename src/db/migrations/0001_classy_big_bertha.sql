CREATE TABLE "discover_post" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"platform" text NOT NULL,
	"author_name" text NOT NULL,
	"handle" text NOT NULL,
	"followers" integer DEFAULT 0 NOT NULL,
	"text" text NOT NULL,
	"media" text DEFAULT 'none' NOT NULL,
	"video_seconds" integer,
	"tone" text DEFAULT 'blue' NOT NULL,
	"likes" integer DEFAULT 0 NOT NULL,
	"comments" integer DEFAULT 0 NOT NULL,
	"shares" integer DEFAULT 0 NOT NULL,
	"views" integer DEFAULT 0 NOT NULL,
	"outlier" integer DEFAULT 1 NOT NULL,
	"top_percent" integer,
	"topics" text[] DEFAULT '{}' NOT NULL,
	"posted_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "discover_platform_idx" ON "discover_post" USING btree ("platform");