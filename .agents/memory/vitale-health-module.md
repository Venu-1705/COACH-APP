---
name: Vitalé Health Module
description: Architecture, seeded data, and key decisions for the Quick Health Logging feature and Health Profile screen.
---

# Vitalé Health Module

## Files
- `context/HealthContext.tsx` — `HealthLog[]`, `HealthProfile`, `healthXp`, `addLog` (+3 XP auto), `updateProfile`, `weightLogs`, AsyncStorage key `vitale_health_v1`, 20 seeded entries
- `components/QuickLogSheet.tsx` — Modal bottom sheet with 8 log types (weight/water/sleep/energy/mood/symptoms/period/note), per-type inputs, success state with +3 XP pill, auto-closes after 1.8s
- `app/health-profile.tsx` — Personal Metrics card (editable, inline edit mode), Weight Trend SVG line chart, Active Coach Access card (pulls from ProgramContext), Health Timeline with 8 filter chips, Data Export/Delete with DPDP note

## Wiring
- `HealthProvider` wraps inside `ProgramProvider` (→ `HealthProvider` → `RootLayoutNav`) in `app/_layout.tsx`
- `health-profile` registered as `Stack.Screen` with `headerShown: false`
- Home screen FAB: `position: absolute, right: 20, bottom: 80 + insets.bottom` — triggers `QuickLogSheet` via local `showLogSheet` state
- Profile tab: Blue "Health Profile" button below "View Weekly Report" button → navigates to `/health-profile`

## Log Types and Colors
- weight: #3B82F6 (blue), water: #06B6D4 (cyan), sleep: #8B5CF6 (purple), energy: #F59E0B (amber)
- mood: #EC4899 (pink), symptoms: #EF4444 (red), period: #F97316 (orange), note: #10B981 (green)

## Water logging
When water is logged in QuickLogSheet, both `addLog()` (HealthContext) AND `addWater()` (MealContext) are called. This keeps the home screen daily water counter accurate while also creating a timeline entry.

## Mood emojis
Spec explicitly required emoji for mood selector. Used: 😢 😕 😐 🙂 😄 (levels 1–5). This is the only place in the UI that uses emoji characters directly.

## Weight Trend Chart
SVG Polyline chart (react-native-svg). Seeded 10 weekly weight points March–May 2026 showing 68.5→62.1 kg (-6.4 kg). `WeightChart` component takes `{ts, weight}[]`, computes normalized X/Y from timestamps and values, draws grid lines, polyline, and dots.

## Seeded data
`NOW` is a constant `new Date("2026-05-22T12:00:00.000Z").getTime()`. Seeded entries are offsets from NOW via `DAY = 86400000`. If app is cloned and used much later, timeline will show old dates — that's expected behavior for demo seeds.

## DPDP compliance
Health Profile screen has: Download My Health Data button + Delete My Health Data (red link) with confirmation dialog. Both surfaced in a "Your Data" section at the bottom. Compliance note shown below buttons.
