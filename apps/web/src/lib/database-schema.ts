import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const authUser = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
});

export const adminAccess = pgTable("admin_access", {
  userId: text("user_id").primaryKey(),
  createdById: text("created_by_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
