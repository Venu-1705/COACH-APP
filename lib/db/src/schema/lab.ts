import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  real,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const labPackages = pgTable("lab_packages", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description"),
  testsCount: integer("tests_count").notNull().default(0),
  pricePaise: integer("price_paise").notNull(),
  mrpPaise: integer("mrp_paise").notNull(),
  turnaroundDays: integer("turnaround_days").notNull().default(2),
  isActive: boolean("is_active").notNull().default(true),
  imageUrl: text("image_url"),
  popular: boolean("popular").notNull().default(false),
  sampleType: text("sample_type").notNull().default("Blood"),
  fastingRequired: boolean("fasting_required").notNull().default(false),
  whyThisTest: text("why_this_test"),
  recommendedFor: jsonb("recommended_for").$type<string[]>().notNull().default([]),
  niche: text("niche"),
  color: text("color").notNull().default("#2563EB"),
  thyrocareCode: text("thyrocare_code"),
  testNames: jsonb("test_names").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const labTests = pgTable(
  "lab_tests",
  {
    id: text("id").primaryKey(),
    packageId: text("package_id").references(() => labPackages.id),
    name: text("name").notNull(),
    code: text("code").notNull(),
    unit: text("unit"),
    referenceRangeLow: real("reference_range_low"),
    referenceRangeHigh: real("reference_range_high"),
    description: text("description"),
    section: text("section"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("lab_tests_package_idx").on(t.packageId)],
);

export const labBookings = pgTable(
  "lab_bookings",
  {
    id: text("id").primaryKey(),
    userId: text("user_id").notNull(),
    packageId: text("package_id")
      .notNull()
      .references(() => labPackages.id),
    addressId: text("address_id"),
    status: text("status").notNull().default("pending"),
    slotDate: text("slot_date").notNull(),
    slotTime: text("slot_time").notNull(),
    collectionType: text("collection_type").notNull().default("home"),
    patientName: text("patient_name"),
    patientAge: integer("patient_age"),
    patientGender: text("patient_gender"),
    patientPhone: text("patient_phone"),
    razorpayOrderId: text("razorpay_order_id"),
    razorpayPaymentId: text("razorpay_payment_id"),
    paymentStatus: text("payment_status").notNull().default("pending"),
    amountPaise: integer("amount_paise").notNull().default(0),
    thyrocareOrderId: text("thyrocare_order_id"),
    notes: text("notes"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("lab_bookings_user_idx").on(t.userId)],
);

export const labReports = pgTable(
  "lab_reports",
  {
    id: text("id").primaryKey(),
    bookingId: text("booking_id").references(() => labBookings.id),
    userId: text("user_id").notNull(),
    title: text("title").notNull(),
    reportDate: timestamp("report_date").notNull(),
    status: text("status").notNull().default("ready"),
    abnormalCount: integer("abnormal_count").notNull().default(0),
    packageName: text("package_name"),
    thyrocareReportId: text("thyrocare_report_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("lab_reports_user_idx").on(t.userId)],
);

export const labReportResults = pgTable(
  "lab_report_results",
  {
    id: text("id").primaryKey(),
    reportId: text("report_id")
      .notNull()
      .references(() => labReports.id, { onDelete: "cascade" }),
    testId: text("test_id").references(() => labTests.id),
    testName: text("test_name").notNull(),
    value: real("value").notNull(),
    unit: text("unit"),
    referenceRangeLow: real("reference_range_low"),
    referenceRangeHigh: real("reference_range_high"),
    isAbnormal: boolean("is_abnormal").notNull().default(false),
    flag: text("flag").notNull().default("normal"),
    section: text("section").notNull().default("General"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("lab_results_report_idx").on(t.reportId)],
);

export const coachLabRecommendations = pgTable(
  "coach_lab_recommendations",
  {
    id: text("id").primaryKey(),
    coachId: text("coach_id").notNull(),
    userId: text("user_id").notNull(),
    packageId: text("package_id")
      .notNull()
      .references(() => labPackages.id),
    note: text("note"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("coach_lab_rec_user_idx").on(t.userId)],
);
