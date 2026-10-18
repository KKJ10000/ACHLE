/*
# Tighten direct table privileges for bookings and likes

1. Changes
- Removes direct anonymous writes to bookings and community post likes.
- Removes direct authenticated booking inserts, deletes, and updates so booking state can only be created by the validated booking function.
- Removes direct anonymous writes to community post likes; authenticated users continue using the validated like function.

2. Security
- Row-level policies remain enabled and are supplemented by least-privilege table grants.
- Prices, renter ownership, booking dates, and status cannot be changed through a direct browser table update.

3. Important Notes
- The frontend already calls the server-side booking and like functions, so this change does not remove a supported user flow.
*/

REVOKE INSERT, UPDATE, DELETE ON public.bookings FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.bookings FROM authenticated;
GRANT SELECT ON public.bookings TO authenticated;

REVOKE INSERT, UPDATE, DELETE ON public.community_post_likes FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.community_post_likes FROM authenticated;
GRANT SELECT ON public.community_post_likes TO authenticated;
