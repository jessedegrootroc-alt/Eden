import {
  pgTable, uuid, text, timestamp, jsonb, boolean, integer, primaryKey, pgEnum, index, uniqueIndex,
} from "drizzle-orm/pg-core";

export const planEnum = pgEnum("plan", ["free", "pro"]);
export const cardType = pgEnum("card_type", ["note", "doc", "table", "link", "image", "pdf"]);

const stamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
};

export const workspace = pgTable("workspace", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  handle: text("handle").unique(),
  plan: planEnum("plan").notNull().default("free"),
  referredBy: text("referred_by"),
  stripeCustomerId: text("stripe_customer_id"),
  settings: jsonb("settings").$type<{ notifyOrders?: boolean; notifyWeekly?: boolean; notifyNews?: boolean }>().notNull().default({}),
  ...stamps,
});

export const member = pgTable(
  "member",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    userId: uuid("user_id").notNull(), // auth.users.id
    role: text("role").notNull().default("owner"),
    ...stamps,
  },
  (t) => [uniqueIndex("member_user_idx").on(t.userId)], // one workspace per user for now
);

export const board = pgTable("board", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  note: text("note"),
  ...stamps,
});

export const boardColumn = pgTable("board_column", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  boardId: uuid("board_id").notNull().references(() => board.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  position: integer("position").notNull().default(0),
  ...stamps,
});

export const card = pgTable(
  "card",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    boardId: uuid("board_id").references(() => board.id, { onDelete: "cascade" }),
    columnId: uuid("column_id").references(() => boardColumn.id, { onDelete: "set null" }),
    type: cardType("type").notNull(),
    title: text("title").notNull(),
    body: jsonb("body").$type<Record<string, unknown>>().notNull().default({}),
    url: text("url"),
    source: text("source"), // web | x | linkedin | youtube | instagram | kindle ...
    imageUrl: text("image_url"),
    isHighlight: boolean("is_highlight").notNull().default(false),
    position: integer("position").notNull().default(0),
    ...stamps,
  },
  (t) => [index("card_workspace_idx").on(t.workspaceId, t.type)],
);

export const tag = pgTable("tag", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  ...stamps,
});

export const cardTag = pgTable(
  "card_tag",
  {
    cardId: uuid("card_id").notNull().references(() => card.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id").notNull().references(() => tag.id, { onDelete: "cascade" }),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.cardId, t.tagId] })],
);

export type Card = typeof card.$inferSelect;
export type NewCard = typeof card.$inferInsert;

export const discoverPost = pgTable(
  "discover_post",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    platform: text("platform").notNull(), // x | linkedin | instagram | tiktok | threads | youtube
    authorName: text("author_name").notNull(),
    handle: text("handle").notNull(),
    followers: integer("followers").notNull().default(0),
    text: text("text").notNull(),
    media: text("media").notNull().default("none"), // none | image | video
    videoSeconds: integer("video_seconds"),
    tone: text("tone").notNull().default("blue"),
    likes: integer("likes").notNull().default(0),
    comments: integer("comments").notNull().default(0),
    shares: integer("shares").notNull().default(0),
    views: integer("views").notNull().default(0),
    outlier: integer("outlier").notNull().default(1), // x-times the author's average
    topPercent: integer("top_percent"),
    topics: text("topics").array().notNull().default([]),
    postedAt: timestamp("posted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("discover_platform_idx").on(t.platform)],
);

export type DiscoverPost = typeof discoverPost.$inferSelect;

export const strategy = pgTable("strategy", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  answers: jsonb("answers").$type<Record<string, unknown>>().notNull().default({}),
  source: text("source").notNull().default("ai"), // ai | example | scratch
  ...stamps,
});

export const pillar = pgTable("pillar", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  strategyId: uuid("strategy_id").notNull().references(() => strategy.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  tone: text("tone").notNull().default("blue"),
  position: integer("position").notNull().default(0),
  ...stamps,
});

export const topic = pgTable("topic", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  pillarId: uuid("pillar_id").notNull().references(() => pillar.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  stat: text("stat"), // estimated, e.g. "Geschat bereik: hoog"
  rising: boolean("rising").notNull().default(false),
  position: integer("position").notNull().default(0),
  ...stamps,
});

export const customAi = pgTable("custom_ai", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  systemPrompt: text("system_prompt").notNull(),
  ...stamps,
});

export const chat = pgTable("chat", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  customAiId: uuid("custom_ai_id").references(() => customAi.id, { onDelete: "set null" }),
  ...stamps,
});

export const message = pgTable(
  "message",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    chatId: uuid("chat_id").notNull().references(() => chat.id, { onDelete: "cascade" }),
    role: text("role").notNull(), // user | assistant
    content: text("content").notNull(),
    citations: jsonb("citations").$type<{ id: string; title: string }[]>().notNull().default([]),
    ...stamps,
  },
  (t) => [index("message_chat_idx").on(t.chatId, t.createdAt)],
);

export const memory = pgTable("memory", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  fact: text("fact").notNull(),
  source: text("source").notNull().default("manual"), // manual | chat
  ...stamps,
});

export const routine = pgTable("routine", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  prompt: text("prompt").notNull(),
  frequency: text("frequency").notNull().default("weekly"), // daily | weekly | monthly
  timeOfDay: text("time_of_day").notNull().default("09:00"),
  enabled: boolean("enabled").notNull().default(true),
  lastRunAt: timestamp("last_run_at", { withTimezone: true }),
  lastChatId: uuid("last_chat_id"),
  ...stamps,
});

export const scheduledPost = pgTable(
  "scheduled_post",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    platforms: text("platforms").array().notNull().default([]),
    scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
    status: text("status").notNull().default("draft"), // draft | scheduled | published
    publishedAt: timestamp("published_at", { withTimezone: true }),
    ...stamps,
  },
  (t) => [index("scheduled_post_ws_idx").on(t.workspaceId, t.scheduledAt)],
);

export const product = pgTable(
  "product",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull().default(""),
    priceCents: integer("price_cents").notNull().default(0),
    currency: text("currency").notNull().default("eur"),
    status: text("status").notNull().default("draft"), // draft | published
    deliveryUrl: text("delivery_url"),
    tone: text("tone").notNull().default("blue"),
    ...stamps,
  },
  (t) => [index("product_ws_idx").on(t.workspaceId)],
);

export const customer = pgTable(
  "customer",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    email: text("email").notNull(),
    name: text("name"),
    ...stamps,
  },
  (t) => [uniqueIndex("customer_ws_email_idx").on(t.workspaceId, t.email)],
);

export const order = pgTable(
  "order",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    productId: uuid("product_id").references(() => product.id, { onDelete: "set null" }),
    customerId: uuid("customer_id").references(() => customer.id, { onDelete: "set null" }),
    email: text("email").notNull(),
    productTitle: text("product_title").notNull(),
    amountCents: integer("amount_cents").notNull(),
    status: text("status").notNull().default("pending"), // pending | paid | failed
    provider: text("provider").notNull().default("stripe"), // stripe | demo | free
    stripeSessionId: text("stripe_session_id").unique(),
    ...stamps,
  },
  (t) => [index("order_ws_idx").on(t.workspaceId, t.createdAt)],
);

export const cardComment = pgTable("card_comment", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  cardId: uuid("card_id").notNull().references(() => card.id, { onDelete: "cascade" }),
  author: text("author").notNull(),
  body: text("body").notNull(),
  ...stamps,
});

export const discoverList = pgTable("discover_list", {
  id: uuid("id").primaryKey().defaultRandom(),
  workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  ...stamps,
});

export const discoverListItem = pgTable(
  "discover_list_item",
  {
    listId: uuid("list_id").notNull().references(() => discoverList.id, { onDelete: "cascade" }),
    postId: uuid("post_id").notNull().references(() => discoverPost.id, { onDelete: "cascade" }),
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.listId, t.postId] })],
);

export const creatorFollow = pgTable(
  "creator_follow",
  {
    workspaceId: uuid("workspace_id").notNull().references(() => workspace.id, { onDelete: "cascade" }),
    handle: text("handle").notNull(),
  },
  (t) => [primaryKey({ columns: [t.workspaceId, t.handle] })],
);
