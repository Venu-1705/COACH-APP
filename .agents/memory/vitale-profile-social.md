---
name: Vitalé Profile & Social Module
description: Architecture, screen inventory, and key decisions for the profile redesign, settings, onboarding, notifications, and coach messaging features.
---

# Vitalé Profile & Social Module

## Screens added
- `app/(tabs)/profile.tsx` — full redesign (avatar, 4-stat row, badges section with progress bar, sections list, privacy note)
- `app/settings.tsx` — 5 sections (Account, Notifications, Privacy, Preferences, About) with toggles/segment controls
- `app/notifications.tsx` — grouped notification list (Today / This Week / Earlier), mark-all-read, dismiss
- `app/messages.tsx` — coach chat list, unread badge, Active/Archived grouping
- `app/chat/[coachId].tsx` — bubble chat UI, date separators, read receipts, input bar
- `app/onboarding.tsx` — 5-step flow (Welcome → Profile → Goals → Metrics → Connect), DPDP consent, coach code input
- `app/badges.tsx` — full grid badge collection with Earned/Locked sections
- `app/edit-profile.tsx` — name, bio, email, phone form

## Contexts added
- `context/NotificationContext.tsx` — `vitale_notifications_v1` storage key, 9 seeded notifications, markAsRead / markAllAsRead / dismiss
- `context/MessagingContext.tsx` — `vitale_messages_v1` storage key, 1 seeded chat (Dr. Meera Shah / beginner-wellness, 5 messages), sendMessage / markChatRead / getChat

## Provider tree
NotificationProvider wraps MessagingProvider wraps RootLayoutNav (added inside HealthProvider in _layout.tsx).

## New Stack.Screen routes in _layout.tsx
settings, notifications, messages, chat/[coachId], onboarding (gestureEnabled: false), badges, edit-profile

## Icon pitfall
Feather icon library does NOT have "flame". Use "zap" for streak icons. "award", "star", "shield", "zap", "grid", "book-open", "activity", "calendar", "message-circle", "bell", "settings", "help-circle", "log-out" are all valid Feather names.

## Onboarding flow
5 steps rendered conditionally (no FlatList pagination — step counter state). Steps: 0 Welcome, 1 BasicProfile, 2 HealthGoals (8 cards), 3 BodyMetrics (height/weight/conditions/dietary), 4 Connect (two paths + DPDP consent + coach code). Completion calls AsyncStorage.setItem("vitale_onboarded_v1", "true") then router.replace("/"). Accessible via Settings "Preview Onboarding Flow" button (not auto-shown on launch).

## Notification grouping
Today = past 24h. This Week = 24h–7d. Earlier = older than 7d. Blue dot = unread. X button = dismiss (removes from list).

## Chat UI pattern
FlatList (not inverted) with ref.scrollToEnd() on mount and new messages. Date separator shown when day changes between consecutive messages. Coach bubbles: gray/border left-aligned. User bubbles: green (#22C55E) right-aligned. If chat.isActive === false, input bar is replaced by archived notice.

## Profile screen stats
4-item row: Streak (zap/amber), Total XP (star/green), League (shield/silver/slate), Completed (award/orange). Programs completed = enrollments.filter(e => e.progress >= 100).length.

## Sections grouping in profile
Three groups wrapped in separate card-style views:
1. My Programs / My Recipes / Health Profile / My Sessions
2. Friends / Messages / Notifications / Settings
3. Help & Support / Log Out (red)
