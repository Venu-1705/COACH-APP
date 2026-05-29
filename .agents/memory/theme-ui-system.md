---
name: Theme & UI polish system
description: How the light/dark theme, skeleton loading, and empty state components are wired in the Vitalé mobile app.
---

## Theme system

- `constants/colors.ts` — exports `{ light: {...}, dark: {...}, radius: 12 }`. Both palettes share the same keys (background, card, foreground, primary, muted, mutedForeground, border, etc.).
- `context/ThemeContext.tsx` — exports `ThemeProvider`, `useTheme()`, and `ThemePreference` type. Persists preference ("light" | "dark" | "system") to AsyncStorage under key `vitale_theme_v1`. Returns `null` while loading (prevents flash).
- `hooks/useColors.ts` — calls `useTheme()` to get `resolvedTheme`, returns the matching palette merged with `radius`.
- `app/_layout.tsx` — `<ThemeProvider>` wraps everything right inside `<SafeAreaProvider>`, before ErrorBoundary and all other providers. This is mandatory because all providers and screens call `useColors()`.

**Why:** `useColors()` depends on `useTheme()` which requires `ThemeProvider` as an ancestor. If ThemeProvider is placed below any component that calls `useColors()`, those components crash with the default context value.

**How to apply:** Any new screen just calls `const colors = useColors()` — no other setup needed. Settings wires the toggle via `const { preference, setPreference } = useTheme()`.

## Skeleton components

- `components/Skeleton.tsx` — exports `SkeletonRect`, `SkeletonCircle`, `PostCardSkeleton`, `RecipeCardSkeleton`, `ProgramCardSkeleton`, `ProfileSkeleton`, `LeaderboardRowSkeleton`, `HomeSkeleton`.
- Uses `Animated.loop` with opacity 0.4 → 1 → 0.4 pulse. `useNativeDriver: true` is used (falls back to JS on web — expected console warning, harmless).
- `SkeletonRect` width type is `number | \`${number}%\`` (template literal), NOT plain `string`. This avoids TS2322 with RN's `DimensionValue`.

## EmptyState component

- `components/EmptyState.tsx` — accepts `icon` (Feather name), `title`, `subtitle?`, `actionLabel?`, `onAction?`, `secondaryLabel?`, `onSecondary?`, `mode?: "empty" | "error"`.
- Error mode uses red icon/button; empty mode uses primary green.

## Loading states pattern

- Screens that need a loading skeleton use a local `const [booting, setBooting] = useState(true)` + `useEffect(() => { const t = setTimeout(() => setBooting(false), 400); return () => clearTimeout(t); }, [])`.
- Home (420ms) and Profile (380ms) screens use this pattern.
- Community already had a real `isLoading` from `useCommunity()` context.

## PostCard like animation

- Already existed before this feature: `scaleAnim` Animated.Value, `Animated.sequence([timing(1.3, 80ms), timing(1.0, 80ms)])` on like button press.
