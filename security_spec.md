# SkillQuest Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. A `/users/{userId}` document can only be read, created, updated, or deleted by its verified owner (`request.auth.uid == userId` and `request.auth.token.email_verified == true`), and `uid` is immutable after creation.
2. Sub-collections `/users/{userId}/checkins/{checkinId}`, `/users/{userId}/payments/{paymentId}`, and `/users/{userId}/notifications/{notifId}` require the parent `/users/{userId}` document to exist (Master Gate) and enforce `userId == userId == request.auth.uid`.
3. `createdAt` and `updatedAt` timestamps must match `request.time` on create/update; `createdAt` is immutable on update.
4. `PiPaymentRecord` reaches terminal lock once `status` becomes `'completed'` or `'cancelled'`; client updates cannot reopen completed payments.
5. No unbounded lists or ghost fields are permitted: strict `hasAll` + `hasOnly` on create and `affectedKeys().hasOnly(...)` on action-scoped updates.

## 2. Dirty Dozen Payloads (Must All Return PERMISSION_DENIED)
1. Cross-user read on `/users/victim_uid` by `attacker_uid`.
2. Shadow/ghost field injection (`{ ..., "isAdmin": true }`) on `/users/{uid}` create.
3. Unverified email write (`email_verified == false`) on `/users/{uid}`.
4. UID spoofing (`{ uid: "other_uid" }`) on `/users/{uid}` create.
5. Immutable field mutation (`createdAt` or `uid`) on `/users/{uid}` update.
6. Client-forged timestamp (`updatedAt: "2020-01-01T00:00:00Z"`) instead of `request.time`.
7. Oversized `displayName` (> 100 chars) or `bio` (> 600 chars) poisoning write.
8. Oversized ID path poisoning (> 128 chars or invalid characters) on `/users/{id}`.
9. Orphan subcollection write `/users/{uid}/checkins/log1` when `/users/{uid}` does not exist.
10. Modifying `status` on a `completed` `PiPaymentRecord`.
11. Unscoped `list` query by non-owner on `/users` or `/users/{uid}/payments`.
12. Unauthenticated write to `/users/{uid}/notifications/n1`.
