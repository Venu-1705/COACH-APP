import { boolean, index, pgTable, text, timestamp } from "drizzle-orm/pg-core";

// data_categories_granted allowed values:
// 'health_data' | 'meals' | 'programs' | 'lab_results' | 'community' | 'orders'
export const accessGrants = pgTable("access_grants", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  coachId: text("coach_id").notNull(),
  dataCategoriesGranted: text("data_categories_granted")
    .array()
    .notNull()
    .default([]),
  grantedAt: timestamp("granted_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at"),
});

export const coachDataAccessAudit = pgTable(
  "coach_data_access_audit",
  {
    id: text("id").primaryKey(),
    coachId: text("coach_id").notNull(),
    userId: text("user_id").notNull(),
    reportId: text("report_id").notNull(),
    accessedAt: timestamp("accessed_at").notNull().defaultNow(),
    calendarDay: text("calendar_day").notNull(),
    revoked: boolean("revoked").notNull().default(false),
  },
  (t) => [index("audit_coach_report_day_idx").on(t.coachId, t.reportId, t.calendarDay)],
);
