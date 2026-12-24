# AlleStudia Firestore Security Specification

## 1. Data Invariants
1. **Identity Ownership**: Every `users/{userId}`, `enrollments/{enrollmentId}`, `lessonProgress/{progressId}`, and `studyNotes/{noteId}` document belongs strictly to a single verified Firebase Auth user (`request.auth.uid`, `email_verified == true`). No cross-user reads or writes are permitted.
2. **PII Isolation**: User emails and display names live exclusively in `users/{userId}` with `allow list: if false` and `allow get: if isOwner(userId)`.
3. **Immutable Ownership & Timestamps**: `uid` / `userId` and `createdAt` are immutable after creation; `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
4. **Terminal State Locking**: Once an `enrollments` document transitions to `status == 'completed'`, no further updates are permitted.
5. **Strict Schema & Bounds**: Every write validates required + allowed keys via `hasAll` / `hasOnly`, enforces regex patterns on all IDs (`^[a-zA-Z0-9_\-]+$`), and enforces explicit `.size()` bounds on every string.

## 2. Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading `users/u1` or creating `enrollments/e1` with `auth == null`.
2. **Unverified Email Spoof**: Creating `users/u1` with `auth.uid == 'u1'` and `auth.token.email_verified == false`.
3. **Cross-User Profile Read**: User `u2` attempting `getDoc` on `users/u1`.
4. **Blanket User List Scraping**: Any authenticated user attempting `getDocs(collection(db, 'users'))`.
5. **Identity Spoofing on Enrollment Create**: User `u2` creating `enrollments/e1` with `userId: 'u1'`.
6. **Shadow Field Injection ("Ghost Field")**: Creating `enrollments/e1` with an extra undeclared field `isVerified: true` or `role: 'admin'`.
7. **Path Variable ID Poisoning**: Creating `studyNotes/../../../badId` or a 200-character document ID.
8. **Type / Value Poisoning on Update**: Updating `lessonProgress` with `masteryScore: "100"` (string instead of number) or `masteryScore: 999`.
9. **Terminal State Bypass**: Updating an `enrollments` doc whose existing `status` is `'completed'` back to `'active'`.
10. **Immutable Field Tampering**: Updating `studyNotes` while changing `createdAt` or `userId`.
11. **Client Timestamp Forgery**: Creating `studyNotes` with a backdated client `Date` instead of `serverTimestamp()`.
12. **Unfiltered Collection List Query**: Running `getDocs(collection(db, 'enrollments'))` without `where('userId', '==', uid)` so another user's docs could match.
