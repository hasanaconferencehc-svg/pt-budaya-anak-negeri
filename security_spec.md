# Security Specification & Payload TDD

## 1. Data Invariants
- Public visitors may read `/site_content/main`, `/services/*`, `/portfolio/*`, `/legal_records/*`, `/kbli_items/*`, `/documents/*`, `/map_pins/*`, and published `/news_articles/*` where `status == 'terbit'`.
- Draft articles (`status == 'draf'`) in `/news_articles` are hidden from public `get` and `list` queries and visible ONLY to `isAdmin()`.
- Public visitors may ONLY `create` into `/messages/{messageId}` with `status == 'baru'`, valid bounded fields, and `createdAt == request.time`. They CANNOT `get`, `list`, `update`, or `delete` `/messages` (strict PII isolation).
- Only a verified Owner/Admin (`isAdmin()`, verified email `hasanaconference.hc@gmail.com` or registered in `/admins/{uid}`) may mutate CMS collections (`/site_content`, `/services`, `/portfolio`, `/legal_records`, `/kbli_items`, `/documents`, `/map_pins`, `/news_articles`) and read/update/delete `/messages`.
- Every `string` field enforces `.size()` limits, every array enforces `.size() <= MAX` and type check, and every document ID enforces `isValidId()` (`^[a-zA-Z0-9_-]+$`, <= 128 chars).
- Dynamic URLs (`image`, `url`, `coverImage`) must disallow `javascript:` and `data:` schemes (starting only with `https://`, `http://`, or `/`).

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated write to `/site_content/main` -> PERMISSION_DENIED.
2. Unauthenticated `list` or `get` on `/messages` -> PERMISSION_DENIED.
3. Authenticated non-admin user attempting to write `/services/x` or `/news_articles/n1` -> PERMISSION_DENIED.
4. Spoofed admin token with `email_verified: false` -> PERMISSION_DENIED.
5. Client message create with `status: 'selesai'` instead of `'baru'` -> PERMISSION_DENIED.
6. Client message create with forged past `createdAt` (`!= request.time`) -> PERMISSION_DENIED.
7. Shadow field injection (`isAdmin: true`) in `/messages` or `/news_articles` -> PERMISSION_DENIED via `hasOnly`.
8. Oversized 10KB `notes` string in `/messages` (> 2000 chars) -> PERMISSION_DENIED.
9. Oversized document ID (> 128 chars or invalid chars) -> PERMISSION_DENIED via `isValidId`.
10. Invalid `javascript:alert(1)` URL inside `/documents`, `/portfolio`, or `/news_articles` -> PERMISSION_DENIED.
11. Public `get` or unfiltered `list` attempting to read `status == 'draf'` in `/news_articles` -> PERMISSION_DENIED.
12. Non-admin trying to register themselves in `/admins/{uid}` -> PERMISSION_DENIED.
