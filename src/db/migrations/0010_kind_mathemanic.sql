CREATE TABLE "card_comment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"card_id" uuid NOT NULL,
	"author" text NOT NULL,
	"body" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "creator_follow" (
	"workspace_id" uuid NOT NULL,
	"handle" text NOT NULL,
	CONSTRAINT "creator_follow_workspace_id_handle_pk" PRIMARY KEY("workspace_id","handle")
);
--> statement-breakpoint
CREATE TABLE "discover_list" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"workspace_id" uuid NOT NULL,
	"name" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "discover_list_item" (
	"list_id" uuid NOT NULL,
	"post_id" uuid NOT NULL,
	"workspace_id" uuid NOT NULL,
	CONSTRAINT "discover_list_item_list_id_post_id_pk" PRIMARY KEY("list_id","post_id")
);
--> statement-breakpoint
ALTER TABLE "workspace" ADD COLUMN "stripe_customer_id" text;--> statement-breakpoint
ALTER TABLE "card_comment" ADD CONSTRAINT "card_comment_workspace_id_workspace_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspace"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "card_comment" ADD CONSTRAINT "card_comment_card_id_card_id_fk" FOREIGN KEY ("card_id") REFERENCES "public"."card"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "creator_follow" ADD CONSTRAINT "creator_follow_workspace_id_workspace_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspace"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discover_list" ADD CONSTRAINT "discover_list_workspace_id_workspace_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspace"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discover_list_item" ADD CONSTRAINT "discover_list_item_list_id_discover_list_id_fk" FOREIGN KEY ("list_id") REFERENCES "public"."discover_list"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discover_list_item" ADD CONSTRAINT "discover_list_item_post_id_discover_post_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."discover_post"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "discover_list_item" ADD CONSTRAINT "discover_list_item_workspace_id_workspace_id_fk" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspace"("id") ON DELETE cascade ON UPDATE no action;