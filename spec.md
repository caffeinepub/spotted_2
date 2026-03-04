# Spotted — Car Spotting Game App

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add

**User System**
- Email + password authentication with unique username
- User profile: avatar, bio, city, total spots, rare spots, badges, level, XP, spot streak
- Public profile page viewable by others

**Car Database**
- Structured car entries: make, model, generation, year range, rarity tier (Common / Uncommon / Rare / Ultra Rare / Legendary)
- Seed data with 50+ real cars across all rarity tiers
- Rarity scoring based on production volume and exclusivity

**Spot a Car (Core Feature)**
- Camera capture via browser web API
- Photo upload via blob storage
- Make/Model/Generation selector (dropdown from car database)
- Approximate GPS capture (privacy-safe, rounded to ~1km grid)
- Timestamp auto-capture
- Duplicate prevention: block same car within 500m radius and 1-hour window per user
- Submission stores: photo, car ID, approx location, timestamp, XP awarded

**Gamification**
- XP awarded per spot (base XP by rarity tier)
- Bonus XP: rare car, first spot of the day, streak continuation, new model first-time spot
- Level system (1–50) based on cumulative XP, with level-up rewards
- Badges: milestone badges, rarity badges, streak badges, challenge completion
- Spot streak tracking (consecutive days with at least one spot)
- In-app currency (Gears) earned via spots and challenges

**Challenges**
- Daily and weekly challenge system
- Challenge types: spot N cars of a category, spot a specific rarity, spot by color/type
- Rewards: XP, Gears, limited badges
- Challenge progress tracked per user

**Map & Discovery**
- Interactive map showing recent public spots (blurred to ~1km)
- City heat zones visualization
- Filters: rarity, time range, make
- Spot detail popover on map pin click

**Leaderboards**
- Rankings by: city, state/region, global
- Time filters: daily, weekly, all-time
- Columns: rank, username, level, total spots, XP

**Social**
- Follow/unfollow users
- Like and comment on spots
- Shareable spot card (photo, car name, rarity badge, city, username)
- Activity feed showing spots from followed users

**Navigation**
- Bottom tab bar: Home/Feed, Spot (CTA), Map, Leaderboard, Profile

### Modify
- None (new project)

### Remove
- None (new project)

## Implementation Plan

**Backend (Motoko)**
1. User actor: register, login, profile CRUD, follow/unfollow, XP/level/streak management
2. Car actor: car database with make/model/generation/rarity, seed data
3. Spot actor: submit spot, fetch spots by user/location/filter, like/comment, duplicate check
4. Challenge actor: daily/weekly challenge generation, progress tracking, reward distribution
5. Leaderboard actor: aggregate XP scores by city/region/global with time filters
6. Blob storage integration for photo uploads

**Frontend (React + TypeScript)**
1. Auth screens: Sign Up, Log In
2. Home feed: activity from followed users, recent public spots
3. Spot flow: camera capture -> photo preview -> car selector -> GPS confirm -> submit
4. Map view: interactive spot map with filters and popovers
5. Leaderboard view: tabbed city/state/global with time filter
6. Profile view: stats, badges grid, spot history grid
7. Challenges panel: daily/weekly list with progress bars
8. Social: follow buttons, like/comment on spot detail modal
9. Shareable spot card generator
10. Bottom navigation with prominent Spot CTA button
