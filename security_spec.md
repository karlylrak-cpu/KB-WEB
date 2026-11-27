# KB Taller Creativo — Firestore Security Specification (Phase 0)

## 1. Data Invariants
1. **Master Deny**: Any collection not explicitly matched is denied for both read and write.
2. **RBAC Enforcement**: Only the bootstrapped Super Admin (`karlylrak@gmail.com` with `email_verified == true`) or active documents in `/team_members/{uid}` can access staff/admin collections or mutate published catalog/portfolio/settings/guide content. Users can never self-assign roles or write to `/team_members`.
3. **PII Isolation**: Public collections (`site_settings`, `catalog_products`, `portfolio_entries`, `experience_reviews`, `learning_guides`) never contain email addresses, private financial costs, or phone numbers of clients. `support_tickets` and `team_members` are strictly protected from public reads.
4. **Review Authenticity**: Clients submitting to `/experience_reviews/{reviewId}` must be authenticated with verified email, `authorUid == request.auth.uid`, initial `status == 'pending'`, and `verificationType == 'identity_confirmed'` (only staff can upgrade to `verified_client` / `google_official`, publish, or add `kbReply`).
5. **Terminal State & Immutability**: `createdAt`, `authorUid`, and `reference` are immutable after creation; timestamps must equal `request.time`.
6. **Client Library Isolation**: `/users/{userId}/library/{entryId}` is strictly readable only by `userId == request.auth.uid` or staff, and writable only by staff.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Review**: `{ ..., "isAdmin": true, "email": "leak@test.com" }` -> `PERMISSION_DENIED` (blocked by `hasOnly`).
2. **Self-Promoted Verified Review**: Client creates review with `status: "published"` or `verificationType: "verified_client"` -> `PERMISSION_DENIED`.
3. **Identity Spoofing on Review**: User A submits `authorUid: "user-B-uid"` -> `PERMISSION_DENIED`.
4. **Unverified Email Admin Spoof**: Token with `email: "karlylrak@gmail.com"` and `email_verified: false` -> `PERMISSION_DENIED`.
5. **Public Ticket Scraping (`list` on `support_tickets`)**: Non-staff authenticated user queries all tickets without matching `ownerUid` -> `PERMISSION_DENIED`.
6. **Cross-User Ticket Read**: User A reads User B's ticket in `/support_tickets/{ticketId}` -> `PERMISSION_DENIED`.
7. **Self-Registration as Team Member**: Regular user attempts `create` on `/team_members/{ownUid}` -> `PERMISSION_DENIED`.
8. **Invalid Document ID Poisoning**: Creating `/experience_reviews/../../evil` or 200-char ID -> `PERMISSION_DENIED` (`isValidId`).
9. **Rating Out of Range**: Review with `rating: 99` or `rating: 0` -> `PERMISSION_DENIED`.
10. **Forged Timestamp**: Creating review with client timestamp instead of `request.time` -> `PERMISSION_DENIED`.
11. **Public Mutation of Campaign Settings**: Regular user updates `/site_settings/global` to toggle `christmasEnabled` -> `PERMISSION_DENIED`.
12. **Client Self-Granting Paid Guide**: Regular user writes directly to `/users/{ownUid}/library/guide-1` -> `PERMISSION_DENIED`.
