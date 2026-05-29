---
name: Vitalé Community Module
description: Architecture and key decisions for the Community section of the Vitalé mobile app
---

# Vitalé Community Module

## What was built
Community section for a health/nutrition Expo app. Features: Feed with channel pills, Post creation (FAB → modal), Post detail with threaded comments, Leaderboard with Magnetic Caps UX, Friends board, Recipe browsing/detail with cook-along.

## Key decisions

### State layer
- `context/CommunityContext.tsx` — single context with AsyncStorage persistence for all community data (posts, comments, friends, leaderboard, recipes). Seeded on first load.
- No backend used. All persistence is local AsyncStorage (`vitale_community_v2` key).
- Current user hardcoded as `CURRENT_USER_ID = "current_user"`, `CURRENT_USER_NAME = "You"`.

### Navigation
- Root `_layout.tsx` Stack: `(tabs)` + `create-post` (modal) + `post/[id]` (push) + `recipe/[id]` (push) + `search-friends` (modal).
- Tab bar: Home, Community, Recipes — using NativeTabs/ClassicTabs pattern with liquid glass support.

### Packages (all pre-installed in scaffold)
- `@react-native-async-storage/async-storage` — already in devDependencies at 2.2.0
- `expo-image-picker` — already in devDependencies at ~17.0.9
- No extra installs needed.

**Why:** These were already in the scaffold's package.json, so no install step was required.

### Magnetic Caps Leaderboard
- Shows: entry above current user (with gap indicator), current user (highlighted green), entry below (with gap indicator).
- Full list is collapsible via "View Full Leaderboard" button.
- Program dropdown + week label in header.

### Real-time comments
- `setInterval(10s)` in `post/[id].tsx` to re-fetch comments from context state.
- Using inverted-style comment list (top-level + nested replies pattern, not inverted FlatList since it's a social app not chat).

### Recipe detail cook-along
- Servings adjuster scales ingredient quantities (`scaleQty` function using ratio).
- Ingredient checklist with check/strikethrough for cook-along mode.
- "Add to Meal Log" CTA at bottom.
