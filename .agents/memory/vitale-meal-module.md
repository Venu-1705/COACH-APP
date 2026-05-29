---
name: Vitalé Meal Module
description: Architecture, key decisions, and quirks for the Meal logging, Weekly Report, and Home Screen redesign.
---

# Vitalé Meal Module

## What was built
- `context/MealContext.tsx` — async-storage-backed context for today's log, XP, streak, water, badges, weekly history
- `components/ConfettiBurst.tsx` — 24-particle confetti burst using plain React Native `Animated` API
- `components/XpToast.tsx` — floating "+N XP" toast using `Animated.spring` + `Animated.timing` sequence
- `app/(tabs)/index.tsx` — complete Home Screen redesign (greeting, streak banner with SVG ring, Today's Plan, Quick Stats, Community preview)
- `app/meal/[id].tsx` — Meal detail view + inline alternative logger + confetti/XP/Perfect Day celebration
- `app/weekly-report.tsx` — weekly report with adherence chart, nutrition averages, insights, streak sparkline, vs-last-week
- `app/(tabs)/profile.tsx` — Profile tab with stats, badge grid, progress link, settings

## Critical quirks

### SVG rotation on web — use `transform` attribute, not `rotation`+`origin` props
When using react-native-svg `Circle` with rotation for a progress ring, use:
```tsx
transform={`rotate(-90 ${size / 2} ${size / 2})`}
```
NOT `rotation={-90}` + `origin={...}` — the latter generates a `transform-origin` DOM property warning on web.

**Why:** React DOM normalizes CSS props and warns when a non-camelCase prop name is passed.

### Babel: cannot mix `??` and `||` without parens
Metro/Babel in this project throws a SyntaxError if you write:
```ts
const val = a ?? b || 0;
```
Must wrap the `||` operand: `a ?? (b || 0)`.
**Why:** Metro uses `@babel/parser` which enforces this rule even in TypeScript-transpiled files.

### Confetti/XpToast: use ConfettiParticle child component pattern
Do NOT create `Animated.Value[]` in a loop or use `useAnimatedStyle` in `.map()`. Instead, define particle config at module level, then create a `ConfettiParticle` component that owns its own `Animated.Value` refs. Each rendered particle is a component instance with proper hook lifecycle.
**Why:** Rules of Hooks forbid calling hooks inside loops/conditionals — the component-per-particle pattern keeps hooks at the top level of each particle's own render.

### Weekly history data
`weeklyHistory` is generated once at module level in `MealContext` using hardcoded meal-count tables (`WEEK_DATA`, `WEEK_AVG`, `STREAK_ENDS`). Dates are dynamically computed relative to today's Monday.
**Why:** Avoids `Math.random()` in render (non-deterministic), avoids complex seed math, and keeps the data realistic without a backend.

## Navigation additions
- `app/meal/[id].tsx` — registered as `meal/[id]` in root Stack (no modal, standard push)
- `app/weekly-report.tsx` — registered as `weekly-report` in root Stack
- `app/(tabs)/profile.tsx` — 4th tab (Profile) in both NativeTabs and ClassicTabs layouts

## XP flow
- Followed plan: +10 XP; if 3rd main meal completes the day: +15 bonus (total +25 shown in toast)
- Logged alternative: +5 XP; if completes day: +15 bonus (total +20 shown in toast)
- Perfect Day triggers both confetti AND the full-screen overlay before navigating back
