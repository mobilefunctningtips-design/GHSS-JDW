# Security Specification — GHBS Smart School Portal

## 1. Data Invariants
1. **Default-Deny Baseline**: Every Firestore path is denied unless explicitly matched by a verified rule.
2. **RBAC Trust Source**: Roles (`admin`, `teacher`, `student`, `parent`, `staff`, `pending`) live in `/users/{uid}` and cannot be self-elevated. Only an Admin (`email_verified == true && email == 'mobilefunctningtips@gmail.com'` or doc in `/admins/{uid}`) may assign or change roles.
3. **Parent Data Isolation**: Parents can ONLY read/list student records, attendance, marks, meetings, fees, and homework submissions where `resource.data.parentUid == request.auth.uid` (or via parent doc match on `students/{studentId}`).
4. **PII Split Isolation**: Emails, phone numbers, and addresses live strictly inside `/users/{uid}/private/*`, `/students/{id}/private/*`, and `/staff/{id}/private/*`.
5. **Immutable Identity & Server Timestamps**: `createdAt`, `createdBy`, `parentUid`, and `ownerId`/`userId` cannot be spoofed or overwritten on update by non-admins; `createdAt`/`updatedAt` must equal `request.time`.
6. **Terminal State Locking**: Once a meeting reaches `status: 'completed'` or `'cancelled'`, non-admins cannot reopen or alter it.
7. **Assistant Chat Isolation**: `/assistantChats/{chatId}` and its messages are readable/writable strictly by `resource.data.userId == request.auth.uid`.
8. **AI Server Proxy**: `GEMINI_API_KEY` stays strictly in `server.ts` (`process.env.GEMINI_API_KEY`); never sent to the browser.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Self-Privilege Escalation on Signup**: `POST /users/u1` with `{ role: "admin", ... }` by non-admin.
2. **Email Spoofing Admin**: `POST /holidays/h1` with `request.auth.token.email = "mobilefunctningtips@gmail.com"` and `email_verified = false`.
3. **Parent Cross-Student Read**: Parent `p1` executes `LIST /students` without `parentUid == p1` or reads `students/s2` belonging to `p2`.
4. **Parent Cross-Student Marks Query**: Parent `p1` executes `LIST /marks` returning marks where `parentUid == p2`.
5. **Shadow Update Ghost Field**: User updates `/users/u1` with `{ displayName: "Ali", isAdmin: true }`.
6. **PII Blanket Read**: User `t2` or parent `p1` reads `/users/p2/private/info`.
7. **ID Poisoning**: Creating `/students/` with a 200-char ID or invalid characters `../admin`.
8. **Value Poisoning**: Teacher updates `/marks/m1` with `obtainedMarks: "A+"` or `teacherRemarks` of 5,000 characters.
9. **Meeting Terminal State Reopen**: Parent updates a `completed` meeting back to `scheduled`.
10. **Client-Forged Timestamp**: Creating an announcement with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
11. **Cross-User Assistant Chat Snooping**: User `u2` reads `/assistantChats/c1/messages/m1` where chat `c1.userId == u1`.
12. **Unauthenticated Write**: Anonymous request creates `/attendance/a1`.
