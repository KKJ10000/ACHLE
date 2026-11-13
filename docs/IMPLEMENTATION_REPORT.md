# Achle Marketplace - Implementation Report (Phase 0 Audit)

Status date: 2026-11-13

## 1. Current architecture

- Frontend: React + Vite + Tailwind. No router library. Page switching is state-based in `src/App.tsx` (`home`, `tracking`, `dashboard`).
- Backend: Supabase (Postgres, Auth, Storage, RPCs). No edge functions yet.
- Dashboards by role: `admin`, `care`, `collection`/`delivery` (operator), `owner`. Role comes from the `account_roles` table.

## 2. Database inventory (from migrations)

| Table | Migration | Purpose |
|---|---|---|
| profiles | auth_social_rental_backend | Public identity per auth user; username unique |
| posts | auth_social_rental_backend | Creator/community posts |
| community_posts | create_community_posts | Community feed items |
| community_post_likes | secure_community_posts_and_likes | Likes (via `toggle_community_like` RPC) |
| follows | auth_social_rental_backend | Follow graph |
| saved_looks | auth_social_rental_backend | Saved items |
| listings | auth_social_rental_backend | Rentable listings |
| post_listings | auth_social_rental_backend | Links posts to listings |
| bookings | auth_social_rental_backend | Rental bookings |
| account_roles | create_garment_care_workflow | Platform roles per account |
| garments | create_garment_care_workflow | Physical garment records, QR token |
| booking_workflow_events | create_garment_care_workflow | Booking status history |
| garment_custody_events | create_garment_care_workflow | Custody/location history |
| garment_inspections | create_garment_care_workflow | Inspection records |
| care_cycles | create_garment_care_workflow | Cleaning cycles |
| delivery_assignments | create_garment_care_workflow | Delivery assignments |
| booking_exceptions | create_garment_care_workflow | Booking exceptions |

RPCs: `create_booking`, `toggle_community_like`, `has_platform_role`, `advance_booking_workflow`.

Observations to resolve in Phase 4:
- `create_booking` is defined in two migrations. The later definition is the live one. Overlap and buffer rules must be verified against it before relying on them.
- No payment tables exist. No payments, commissions, payouts or deposits are recorded.
- No designer/boutique partner tables, no creator-specific tables, no reviews or disputes.
- Listing approval has no confirmed workflow; `listings.status` defaults must be checked.

## 3. Feature status

**Working in code (live data):**
- Email/password sign-up and login, session persistence, profile loading, profile completion, bio editing.
- Listing creation with image upload to storage; active listings shown on the homepage.
- Community posts: publish, like (RPC), save, follow.
- Booking request via `create_booking` RPC; booking list with tracking page.
- Operator QR-token scan and workflow advance (`advance_booking_workflow`).
- Care dashboard cycle updates; owner dashboard booking workflow advance.

**Demo / placeholder:**
- Homepage looks grid, creator feature, local map, featured look: hard-coded.
- Header search filters only the demo looks, not real listings.
- Several buttons are no-ops (bookmark, share, comment, location, "Explore all looks").
- Booking dates are shared across all listings; "Payment is not included yet" is shown.
- Missing image on upload falls back to a stock image.

**Known risks:**
- Listing and post creation are multi-step writes with no transaction; partial failures leave orphan rows.
- Some inserts do not check errors.
- Role gating in the UI is client-side; server-side enforcement must be verified per table/RPC.
- Client-supplied creator names on community posts.

## 4. Phase 0 test status

| Test | Result |
|---|---|
| Production build | See Section 6 |
| Live sign-up with fresh email | NOT RUN - sandbox cannot reach the auth settings or send email |
| Email confirmation behaviour | NOT RUN - depends on dashboard setting, which must be checked by the owner |
| Profile row created for new user | NOT RUN |
| Profile loads after login | NOT RUN |
| Duplicate username via live flow | NOT RUN |
| Weak/breached password via live flow | NOT RUN |

Earlier database checks used directly created test accounts, not the real sign-up flow, and were cleaned up.

## 5. Phased plan

- Phase 0: Audit (this report) and live auth tests. Blocked on live testing.
- Phase 1: Marketplace inventory and product pages (categories, filters, detail pages, one shared inventory source).
- Phase 2: Community wardrobe listings, approval workflow, owner dashboard.
- Phase 3: Designer, boutique and creator onboarding, admin approval.
- Phase 4: Date-based booking engine (overlap prevention, buffers, status model).
- Phase 5: Payments and commissions (test mode only; server-side calculations).
- Phase 6: Garment lifecycle, QR workflows, inspections, cleaning gate before availability.
- Phase 7: Admin dashboard, role-based access, analytics.

Each phase is completed and tested before the next starts. Phase 5 requires choosing a payment provider; no provider is configured yet.

## 6. Verification

- Build: `npm run build` passes (2026-11-13).
