# Spotted

## Current State
A car-spotting game app where users photograph real cars, earn XP, and compete on leaderboards. The app has a full backend with user profiles, car database, spots, leaderboards, and challenges. The frontend is complete with auth, feed, map, leaderboard, challenges, and profile pages.

**Critical Bug:** The authorization system traps for new users. `getUserRole` in `access-control.mo` calls `Runtime.trap("User is not registered")` when a principal is not in the roles map. This means every permission check (`hasPermission`) throws for brand new users who log in for the first time, making `createProfile` impossible to call. The app is completely broken for first-time users.

## Requested Changes (Diff)

### Add
- Nothing new to add

### Modify
- `getUserRole` in access-control.mo: return `#guest` instead of trapping when user is not in the map (already done in previous session but needs regeneration)
- `createProfile`: allow any authenticated non-anonymous principal to create a profile by auto-assigning `#user` role during profile creation if the user doesn't have a role yet
- `getMyProfile`: should not require `#user` role -- any authenticated user should be able to call it (return null if no profile)
- `getCallerUserProfile`: already returns `?UserProfile` -- keep that behavior

### Remove
- Nothing

## Implementation Plan
1. Fix `getUserRole` to return `#guest` for unknown principals instead of trapping
2. Modify `createProfile` to auto-assign `#user` role to the caller if they don't have one yet (making it callable by new users)
3. Keep all existing data types and APIs exactly the same
4. Keep all other business logic unchanged
