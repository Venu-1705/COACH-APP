---
name: Vitalé Programs Module
description: Architecture and key decisions for the Programs tab, program detail, enrollment flow, and sessions experience.
---

# Vitalé Programs Module

## Files
- `context/ProgramContext.tsx` — programs list (9), sessions (6 — 3 upcoming, 3 past), enrollments with AsyncStorage persistence, `isEnrolled`, `enrollProgram`, `upcomingSessions`, `pastSessions`
- `app/(tabs)/programs.tsx` — 3-way toggle (Explore / My Programs / Sessions), search + category + difficulty filters, ProgramCard, MyProgramCard, SessionCard components
- `app/program/[id].tsx` — detail view with gradient hero, 4 section tabs (About/Curriculum/Coach/Reviews), sticky Enroll button, DPDP consent modal, payment modal (Razorpay simulation), confetti success overlay
- `app/session/[id].tsx` — session info, materials download, join/calendar buttons, past session recording + notes + rate-this-session

## Navigation
- Tab order: Home | Programs | Community | Recipes | Profile (5 tabs)
- New stack routes: `program/[id]`, `session/[id]` registered in root `_layout.tsx`
- `ProgramProvider` wraps the root layout (inside MealProvider, outside RootLayoutNav)

## Enrollment flow
1. Tap "Enroll Now" → DPDP consent modal (lists data accessed, program dates)
2. If free: skip to step 4
3. If paid: Razorpay-style payment modal (card form, Pay button, 1.8s processing simulation)
4. `enrollProgram(id)` called → AsyncStorage saved → confetti burst + success overlay (2.8s)

**Why consent before payment:** DPDP (India's Digital Personal Data Protection Act) requires explicit consent for health data access before a transaction is completed.

## Session timestamps
Seeded relative to May 22, 2026 (today at build time). If app is used much later, "upcoming" sessions will appear in the past tab. To fix: shift the `BASE_TS` constant in ProgramContext to use `Date.now()` and compute offsets from the current week.

## AsyncStorage key
`"vitale_programs_v1"` — stores `{ enrollments: Enrollment[] }`. One program pre-seeded as enrolled (Beginner's Wellness, 72% progress) to demonstrate My Programs UI.

## Home screen upcoming session card
Added between Quick Stats row and Community card in `app/(tabs)/index.tsx`. Pulls from `upcomingSessions[0]`. Taps navigate to `/session/[id]`.

## Chip/filter styling
Category chips use `#F1F5F9` background (works on light theme). Dark mode compatible because active chips use `colors.primary` (green) or `colors.foreground` (for difficulty).
