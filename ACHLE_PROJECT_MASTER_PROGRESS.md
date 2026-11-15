# ACHLÉ Project Master Progress

Status key: VERIFIED = checked with evidence in this session. IMPLEMENTED = code exists, not yet tested live. PENDING = not started.

## 1. Authentication and signup

| Item | Status | Evidence |
|---|---|---|
| Profile saved after signup (insert, not upsert; duplicate handling) | IMPLEMENTED | Code in src/App.tsx submitAuth and completeProfile |
| Profile re-read after signup so name and username appear | IMPLEMENTED | src/App.tsx, re-read after profile insert |
| "Welcome to Achlé." fallback for signed-in users without profile | IMPLEMENTED | src/App.tsx account panel |
| Breach (weak_password) and network error messages | IMPLEMENTED | src/App.tsx submitAuth |
| Email confirmation setting in Supabase | NOT VERIFIED | Needs dashboard check (reported as disabled) |
| Site URL and redirect URLs | PENDING | Needs production URL from owner |
| Live signup on deployed site | NOT VERIFIED | Sandbox cannot send email or reach live site |

## 2. Database

| Item | Status | Evidence |
|---|---|---|
| Applied to live: 20261017091253 to 20261113001722 (7 migrations) | VERIFIED | list_migrations |
| Listings columns for marketplace (closet, gender, garment_type, brand, location_city, occasion, condition, deposit_amount, gallery_urls, is_demo, status, review_note, reviewed_by, reviewed_at) | VERIFIED | information_schema query |
| Listings default status pending_review; owners can only insert pending community listings | VERIFIED | get_security_posture |
| review_listing is admin-only and only changes pending listings | VERIFIED | pg_get_functiondef on live database |
| 20261113013000_harden_booking_engine.sql (garment locking, 2-day buffer, ordered Care Cycle, return inspection, admin-only exception clearing, deposit on bookings) | NOT APPLIED TO LIVE | Not in live migration list. Reviewed: additive only (new bookings.deposit_amount column, index, replaced create_booking with restricted grants). Awaiting owner approval |
| Booking engine test against all migrations (in-memory Postgres) | VERIFIED | 28 passed, 0 failed |

## 3. Security findings (live advisor and posture)

- Five SECURITY DEFINER functions are executable by authenticated users (advance_booking_workflow, create_booking, has_platform_role, review_listing, toggle_community_like). Most are guarded internally; to be reviewed.
- Several tables (booking_exceptions, garments, care_cycles, garment_custody_events, etc.) grant full write privileges to anon and authenticated. RLS blocks anon, but grants should be narrowed.
- booking_exceptions: authenticated users hold UPDATE and DELETE grants. The browser currently resolves exceptions directly; the hardened migration restricts this to administrators on the database side once applied.
- Owners can still edit price and description of approved listings without re-review.
- createListing does not check the result of the garment insert.

## 4. Marketplace (Phase 1)

| Item | Status |
|---|---|
| Listing types and closet/gender/garment labels (src/types.ts) | IMPLEMENTED, typecheck passes |
| Marketplace data layer with filters (src/lib/marketplace.ts) | IMPLEMENTED, not yet used by any screen |
| Admin review queue (approve/reject with note) (src/components/ListingReviewQueue.tsx) | IMPLEMENTED, build passes, not tested live |
| Owner listing form with new fields, status view for own listings | PENDING |
| Closet pages, cards, filters, search, detail page | PENDING |
| Demo inventory labelled as demo | PENDING (no demo rows have been seeded in this session) |

## 5. Build

- npm run typecheck: passes.
- npm run build: passes.

## 6. Next steps

1. Owner approval to apply 20261113013000_harden_booking_engine.sql to the live database.
2. Owner decision on production Site URL and email confirmation setting.
3. Owner listing form and status view.
4. Closet pages and public browsing of approved listings.
5. Narrow table grants and review SECURITY DEFINER exposure.
