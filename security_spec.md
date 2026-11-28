# Dewdrop Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Strict Ownership & Verified Email**: Every document under `/users/{userId}` and its subcollections (`habits`, `dailyLogs`, `reminders`) can ONLY be read, created, updated, or deleted by an authenticated user with `request.auth.uid == userId` and `request.auth.token.email_verified == true`.
2. **PII Isolation**: `/users/{userId}` stores `email`, `displayName`, and `photoURL`. `allow list` is explicitly denied (`false`) on `/users`, and `allow get` is strictly restricted to the verified owner (`request.auth.uid == userId`).
3. **Master Gate**: Subcollection documents (`habits`, `dailyLogs`, `reminders`) require that the parent `/users/{userId}` document exists (`exists(...)`) for single-document operations (`get`, `create`, `update`, `delete`), and `allow list` validates `resource.data.ownerId == request.auth.uid` without `get()`/`exists()` lookups.
4. **Strict Keys & No Shadow Fields**: Every create checks `keys().hasAll(...) && keys().hasOnly(...)`; every update validates via `isValid[Entity](incoming())` AND named action branches using `incoming().diff(existing()).affectedKeys().hasOnly(...)`.
5. **Immutable Identity & Timestamps**: `uid` / `ownerId` / `createdAt` / `dateKey` cannot change after creation; `createdAt == request.time` on create and `updatedAt == request.time` on create and update.
6. **Bounded Strings, Maps, and Arrays**: Every string has an explicit `.size()` bound matching `firebase-blueprint.json`; `hydrationEntries.size() <= 40`; `daysOfWeek.size() >= 1 && <= 7`; `habitCounts.keys().size() <= 100`; every document ID matches `^[a-zA-Z0-9_\-]+$` and `<= 128` chars.

## 2. The "Dirty Dozen" Attack Payloads (All MUST Return PERMISSION_DENIED)
1. **Shadow Field Injection (UserProfile create)**: Adding `isAdmin: true` or `role: "admin"` to `/users/{uid}`.
2. **Cross-User PII Read**: Authenticated User B attempting `get` on `/users/{userA}` or `list` on `/users`.
3. **Unverified Email Write**: User with `email_verified: false` attempting to create `/users/{uid}` or a habit.
4. **Identity Spoofing (Habit create)**: User A creating `/users/{userA}/habits/h1` with `ownerId: "userB"`.
5. **ID Poisoning**: Attempting to create `/users/{uid}/habits/bad$id..123` or an ID > 128 characters.
6. **Oversized String Resource Poisoning**: Creating a habit with `name` of 500 characters (`> 60`).
7. **Timestamp Forgery**: Creating a habit with client-forged `createdAt` not equal to `request.time`.
8. **Immutable Field Mutation**: Updating a habit to change `createdAt` or `ownerId`.
9. **Value Poisoning on Update**: Updating `hydrationGoalMl` to `"unlimited"` (string instead of number) or `999999`.
10. **Array Bombing**: Updating `/users/{uid}/dailyLogs/2026-11-28` with 41 `hydrationEntries` (`> 40`) or invalid `daysOfWeek` array `[99]`.
11. **Orphan Subcollection Write**: Creating `/users/{uid}/habits/h1` when parent `/users/{uid}` does not exist.
12. **Date Key Mismatch**: Creating `/users/{uid}/dailyLogs/2026-11-28` with `dateKey: "2026-11-29"` or invalid date format `"not-a-date"`.
