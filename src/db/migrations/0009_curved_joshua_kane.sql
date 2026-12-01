ALTER TABLE "routine" ADD COLUMN "last_run_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "routine" ADD COLUMN "last_chat_id" uuid;