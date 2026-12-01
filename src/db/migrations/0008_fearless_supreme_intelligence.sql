ALTER TABLE "member" ALTER COLUMN "user_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "workspace" ADD COLUMN "referred_by" text;--> statement-breakpoint
CREATE UNIQUE INDEX "member_user_idx" ON "member" USING btree ("user_id");