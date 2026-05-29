import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import {
  labPackages,
  labTests,
  labBookings,
  labReports,
  labReportResults,
  coachLabRecommendations,
  accessGrants,
  coachDataAccessAudit,
} from "@workspace/db/schema";
import { eq, and, desc, inArray } from "drizzle-orm";
import * as Thyrocare from "../providers/thyrocare.js";

const router: IRouter = Router();

function userId(req: any) {
  return (req.headers["x-user-id"] as string) || "demo-user-1";
}

function nanoid() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function calendarDay(d: Date = new Date()) {
  return d.toISOString().slice(0, 10);
}

// ── GET /labs/home ──────────────────────────────────────────────────────────
router.get("/home", async (req, res) => {
  try {
    const uid = userId(req);

    const [packages, recs, bookings, reports] = await Promise.all([
      db
        .select()
        .from(labPackages)
        .where(eq(labPackages.isActive, true))
        .orderBy(labPackages.popular),
      db
        .select()
        .from(coachLabRecommendations)
        .where(eq(coachLabRecommendations.userId, uid))
        .limit(3),
      db
        .select()
        .from(labBookings)
        .where(and(eq(labBookings.userId, uid), inArray(labBookings.status, ["booked", "sample_collected", "processing"])))
        .orderBy(desc(labBookings.createdAt))
        .limit(5),
      db
        .select()
        .from(labReports)
        .where(eq(labReports.userId, uid))
        .orderBy(desc(labReports.reportDate))
        .limit(3),
    ]);

    const packageMap = new Map(packages.map((p) => [p.id, p]));
    const recsWithPackage = recs
      .map((r) => ({ ...r, package: packageMap.get(r.packageId) ?? null }))
      .filter((r) => r.package !== null);

    const bookingsWithPackage = bookings.map((b) => ({
      ...b,
      package: packageMap.get(b.packageId) ?? null,
    }));

    res.json({
      popular: packages.filter((p) => p.popular),
      all: packages,
      coachRecommended: recsWithPackage,
      upcomingBookings: bookingsWithPackage,
      recentReports: reports,
    });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── GET /labs/packages/:slug ────────────────────────────────────────────────
router.get("/packages/:slug", async (req, res) => {
  try {
    const { slug } = req.params;
    const pkgs = await db
      .select()
      .from(labPackages)
      .where(eq(labPackages.slug, slug));

    if (!pkgs[0]) {
      res.status(404).json({ message: "Package not found" });
      return;
    }

    const pkg = pkgs[0];
    const tests = await db
      .select()
      .from(labTests)
      .where(eq(labTests.packageId, pkg.id));

    res.json({ ...pkg, tests });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── GET /labs/coach-recommended ────────────────────────────────────────────
router.get("/coach-recommended", async (req, res) => {
  try {
    const uid = userId(req);
    const recs = await db
      .select()
      .from(coachLabRecommendations)
      .where(eq(coachLabRecommendations.userId, uid));

    const packageIds = recs.map((r) => r.packageId);
    const packages = packageIds.length
      ? await db
          .select()
          .from(labPackages)
          .where(inArray(labPackages.id, packageIds))
      : [];

    const packageMap = new Map(packages.map((p) => [p.id, p]));
    const result = recs
      .map((r) => ({ ...r, package: packageMap.get(r.packageId) ?? null }))
      .filter((r) => r.package !== null);

    res.json(result);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── POST /labs/bookings ─────────────────────────────────────────────────────
router.post("/bookings", async (req, res) => {
  try {
    const uid = userId(req);
    const {
      packageId,
      collectionType = "home",
      slotDate,
      slotTime,
      patientName,
      patientAge,
      patientGender,
      patientPhone,
      razorpayPaymentId,
      notes,
    } = req.body as {
      packageId: string;
      collectionType?: string;
      slotDate: string;
      slotTime: string;
      patientName: string;
      patientAge: number;
      patientGender: string;
      patientPhone: string;
      razorpayPaymentId?: string;
      notes?: string;
    };

    if (!packageId || !slotDate || !slotTime || !patientName || !patientPhone) {
      res.status(400).json({ message: "Missing required fields" });
      return;
    }

    const pkgs = await db
      .select()
      .from(labPackages)
      .where(eq(labPackages.id, packageId));
    if (!pkgs[0]) {
      res.status(404).json({ message: "Package not found" });
      return;
    }

    const pkg = pkgs[0];

    // Create Thyrocare order (mocked)
    const thyroOrder = await Thyrocare.createOrder({
      packageCode: pkg.thyrocareCode ?? pkg.slug,
      patientName,
      patientAge: patientAge ?? 30,
      patientGender: patientGender ?? "M",
      patientPhone,
      slotDate,
      slotTime,
      collectionType: collectionType as "home" | "centre",
    });

    const bookingId = `lab-bk-${nanoid()}`;

    await db.insert(labBookings).values({
      id: bookingId,
      userId: uid,
      packageId,
      collectionType,
      slotDate,
      slotTime,
      patientName,
      patientAge,
      patientGender,
      patientPhone,
      razorpayPaymentId: razorpayPaymentId ?? null,
      paymentStatus: razorpayPaymentId ? "paid" : "pending",
      amountPaise: pkg.pricePaise,
      thyrocareOrderId: thyroOrder.orderId,
      status: "booked",
      notes: notes ?? null,
    });

    // Simulate async report delivery for mock mode
    if (process.env.THYROCARE_MOCK !== "false") {
      simulateReport(bookingId, uid, pkg.name, pkg.id);
    }

    const booking = await db
      .select()
      .from(labBookings)
      .where(eq(labBookings.id, bookingId));

    res.status(201).json(booking[0]);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

async function simulateReport(bookingId: string, userId: string, packageName: string, packageId: string) {
  await new Promise((r) => setTimeout(r, 5000));
  try {
    const report = await Thyrocare.fetchReport(`THYRO-${bookingId}`);
    const reportId = `lab-rpt-${nanoid()}`;
    const abnormalCount = report.parameters.filter(
      (p) => p.refLow !== null && p.refHigh !== null && (p.value < p.refLow || p.value > p.refHigh),
    ).length;

    await db.insert(labReports).values({
      id: reportId,
      bookingId,
      userId,
      title: packageName,
      reportDate: new Date(),
      status: "ready",
      abnormalCount,
      packageName,
      thyrocareReportId: `THYRO-RPT-${Date.now()}`,
    });

    await db.insert(labReportResults).values(
      report.parameters.map((p) => {
        const flag =
          p.refLow !== null && p.value < p.refLow
            ? "low"
            : p.refHigh !== null && p.value > p.refHigh
              ? "high"
              : "normal";
        return {
          id: `rr-${nanoid()}`,
          reportId,
          testName: p.name,
          value: p.value,
          unit: p.unit,
          referenceRangeLow: p.refLow,
          referenceRangeHigh: p.refHigh,
          isAbnormal: flag !== "normal",
          flag,
          section: p.section,
        };
      }),
    );

    await db
      .update(labBookings)
      .set({ status: "reported", updatedAt: new Date() })
      .where(eq(labBookings.id, bookingId));
  } catch (_) {}
}

// ── GET /labs/bookings ──────────────────────────────────────────────────────
router.get("/bookings", async (req, res) => {
  try {
    const uid = userId(req);
    const bookings = await db
      .select()
      .from(labBookings)
      .where(eq(labBookings.userId, uid))
      .orderBy(desc(labBookings.createdAt));

    const packageIds = [...new Set(bookings.map((b) => b.packageId))];
    const packages = packageIds.length
      ? await db
          .select()
          .from(labPackages)
          .where(inArray(labPackages.id, packageIds))
      : [];
    const pkgMap = new Map(packages.map((p) => [p.id, p]));

    res.json(bookings.map((b) => ({ ...b, package: pkgMap.get(b.packageId) ?? null })));
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── GET /labs/bookings/:id ──────────────────────────────────────────────────
router.get("/bookings/:id", async (req, res) => {
  try {
    const uid = userId(req);
    const { id } = req.params;
    const rows = await db
      .select()
      .from(labBookings)
      .where(and(eq(labBookings.id, id), eq(labBookings.userId, uid)));
    if (!rows[0]) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }
    const pkg = await db.select().from(labPackages).where(eq(labPackages.id, rows[0].packageId));
    res.json({ ...rows[0], package: pkg[0] ?? null });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── POST /labs/bookings/:id/cancel ──────────────────────────────────────────
router.post("/bookings/:id/cancel", async (req, res) => {
  try {
    const uid = userId(req);
    const { id } = req.params;
    const rows = await db
      .select()
      .from(labBookings)
      .where(and(eq(labBookings.id, id), eq(labBookings.userId, uid)));
    if (!rows[0]) {
      res.status(404).json({ message: "Booking not found" });
      return;
    }
    if (!["booked", "pending"].includes(rows[0].status)) {
      res.status(400).json({ message: "Cannot cancel booking in current status" });
      return;
    }
    await db
      .update(labBookings)
      .set({ status: "cancelled", updatedAt: new Date() })
      .where(eq(labBookings.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── POST /webhooks/thyrocare ─────────────────────────────────────────────────
router.post("/webhooks/thyrocare", async (req, res) => {
  try {
    res.json({ received: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── GET /labs/reports ───────────────────────────────────────────────────────
router.get("/reports", async (req, res) => {
  try {
    const uid = userId(req);
    const reports = await db
      .select()
      .from(labReports)
      .where(eq(labReports.userId, uid))
      .orderBy(desc(labReports.reportDate));
    res.json(reports);
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── GET /labs/reports/:id ───────────────────────────────────────────────────
router.get("/reports/:id", async (req, res) => {
  try {
    const uid = userId(req);
    const { id } = req.params;
    const coachId = req.headers["x-coach-id"] as string | undefined;

    const reports = await db
      .select()
      .from(labReports)
      .where(eq(labReports.id, id));
    if (!reports[0]) {
      res.status(404).json({ message: "Report not found" });
      return;
    }
    const report = reports[0];

    // Coach access check
    if (coachId && report.userId !== uid) {
      const grant = await db
        .select()
        .from(accessGrants)
        .where(
          and(
            eq(accessGrants.userId, report.userId),
            eq(accessGrants.coachId, coachId),
          ),
        );
      const hasGrant =
        grant.length > 0 &&
        grant[0].dataCategoriesGranted.includes("lab_results");
      if (!hasGrant) {
        res.status(403).json({ message: "Access denied — patient has not shared this report" });
        return;
      }

      // Write audit row (dedupe per coach-report-day)
      const day = calendarDay();
      const existing = await db
        .select()
        .from(coachDataAccessAudit)
        .where(
          and(
            eq(coachDataAccessAudit.coachId, coachId),
            eq(coachDataAccessAudit.reportId, id),
            eq(coachDataAccessAudit.calendarDay, day),
          ),
        );
      if (!existing.length) {
        await db.insert(coachDataAccessAudit).values({
          id: `audit-${nanoid()}`,
          coachId,
          userId: report.userId,
          reportId: id,
          calendarDay: day,
        });
      }
    }

    const results = await db
      .select()
      .from(labReportResults)
      .where(eq(labReportResults.reportId, id));

    // Group by section
    const sections: Record<string, typeof results> = {};
    for (const r of results) {
      const sec = r.section ?? "General";
      if (!sections[sec]) sections[sec] = [];
      sections[sec].push(r);
    }

    res.json({ ...report, results, sections });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── GET /labs/reports/:id/pdf ────────────────────────────────────────────────
router.get("/reports/:id/pdf", async (req, res) => {
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `attachment; filename="lab-report-${req.params.id}.pdf"`);
  res.end(Buffer.from("%PDF-1.4 (stub PDF)"));
});

// ── POST /labs/reports/:id/share ─────────────────────────────────────────────
router.post("/reports/:id/share", async (req, res) => {
  try {
    const uid = userId(req);
    const { id } = req.params;
    const { coachId, programId } = req.body as { coachId: string; programId?: string };

    if (!coachId) {
      res.status(400).json({ message: "coachId required" });
      return;
    }

    const reports = await db.select().from(labReports).where(eq(labReports.id, id));
    if (!reports[0] || reports[0].userId !== uid) {
      res.status(404).json({ message: "Report not found" });
      return;
    }

    const existing = await db
      .select()
      .from(accessGrants)
      .where(and(eq(accessGrants.userId, uid), eq(accessGrants.coachId, coachId)));

    if (existing.length) {
      const current = existing[0].dataCategoriesGranted;
      if (!current.includes("lab_results")) {
        await db
          .update(accessGrants)
          .set({ dataCategoriesGranted: [...current, "lab_results"] })
          .where(eq(accessGrants.id, existing[0].id));
      }
    } else {
      await db.insert(accessGrants).values({
        id: `ag-${nanoid()}`,
        userId: uid,
        coachId,
        dataCategoriesGranted: ["lab_results"],
      });
    }

    await db.insert(coachDataAccessAudit).values({
      id: `audit-${nanoid()}`,
      coachId,
      userId: uid,
      reportId: id,
      calendarDay: calendarDay(),
    });

    res.json({ shared: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

// ── DELETE /labs/reports/:id/share ──────────────────────────────────────────
router.delete("/reports/:id/share", async (req, res) => {
  try {
    const uid = userId(req);
    const { coachId } = req.body as { coachId: string };

    if (!coachId) {
      res.status(400).json({ message: "coachId required" });
      return;
    }

    const existing = await db
      .select()
      .from(accessGrants)
      .where(and(eq(accessGrants.userId, uid), eq(accessGrants.coachId, coachId)));

    if (existing.length) {
      const filtered = existing[0].dataCategoriesGranted.filter((c) => c !== "lab_results");
      await db
        .update(accessGrants)
        .set({ dataCategoriesGranted: filtered })
        .where(eq(accessGrants.id, existing[0].id));
    }

    res.json({ revoked: true });
  } catch (err) {
    req.log.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
