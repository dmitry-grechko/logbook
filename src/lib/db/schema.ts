import {
  boolean,
  date,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"),
  displayName: text("display_name"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  units: text("units").default("mi").notNull(),
  theme: text("theme").default("editorial").notNull(),
  mapDefault: text("map_default").default("globe").notNull(),
  density: text("density").default("regular").notNull(),
  gmailHistoryId: text("gmail_history_id"),
});

export const userIdentities = pgTable("user_identities", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(),
  providerUserId: text("provider_user_id").notNull(),
  accessTokenEnc: text("access_token_enc"),
  refreshTokenEnc: text("refresh_token_enc"),
  scope: text("scope"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
});

export const airports = pgTable("airports", {
  iata: text("iata").primaryKey(),
  name: text("name").notNull(),
  city: text("city").notNull(),
  country: text("country").notNull(),
  region: text("region").notNull(),
  lat: numeric("lat", { precision: 9, scale: 6 }).notNull(),
  lng: numeric("lng", { precision: 9, scale: 6 }).notNull(),
});

export const airlines = pgTable("airlines", {
  iata: text("iata").primaryKey(),
  name: text("name").notNull(),
  brandColor: text("brand_color").notNull(),
});

export const flights = pgTable(
  "flights",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    date: date("date").notNull(),
    departIata: text("depart_iata")
      .notNull()
      .references(() => airports.iata),
    arriveIata: text("arrive_iata")
      .notNull()
      .references(() => airports.iata),
    airlineIata: text("airline_iata")
      .notNull()
      .references(() => airlines.iata),
    flightNumber: text("flight_number").notNull(),
    cabin: text("cabin").default("Economy").notNull(),
    miles: integer("miles").notNull(),
    minutes: integer("minutes").notNull(),
    sourceMessageId: text("source_message_id"),
    importedAt: timestamp("imported_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    unique().on(t.userId, t.date, t.departIata, t.arriveIata, t.flightNumber),
  ],
);

export const pendingImports = pgTable("pending_imports", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  messageId: text("message_id").notNull(),
  subject: text("subject").notNull(),
  fromAddr: text("from_addr").notNull(),
  snippet: text("snippet"),
  detected: jsonb("detected"),
  confidence: numeric("confidence", { precision: 4, scale: 3 }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  status: text("status").default("pending").notNull(),
});

export const mcpTokens = pgTable("mcp_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  label: text("label"),
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  revoked: boolean("revoked").default(false).notNull(),
});
