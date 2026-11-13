/*
# Extend listings into a reviewed marketplace inventory

1. Modified Table: listings
- `owner_id` may now be empty, only for demo inventory (`is_demo = true`). Every real listing still needs an owner.
- `status` gains `pending_review` (new default) and `rejected`. New listings are no longer public until an administrator approves them.
- New columns: `closet` (designer, community, creator, boutique), `gender`, `garment_type`, `brand`, `location_city`, `occasion`, `condition`, `deposit_amount`, `gallery_urls`, `is_demo`, `review_note`, `reviewed_by`, `reviewed_at`.
- Existing rows are preserved. The table had no rows when this migration was written.

2. New Function
- `review_listing(listing, decision, note)`: administrators only. Approves (status becomes active) or rejects a listing that is waiting for review. Records the reviewer and time.

3. Demo Inventory
- Eight clearly marked demo listings (`is_demo = true`, no owner) with fixed IDs, so the migration is safe to re-run.
- Demo items have no owner or garment record, so they cannot be booked until real inventory is onboarded.

4. Security
- Owners can insert listings only as pending community listings for themselves. They cannot set status, closet, review fields or demo flag.
- Owners can update only descriptive and pricing columns. Status, owner, review fields and demo flag are not writable by browser roles.
- Administrators can read all listings, including those waiting for review.
- Public visibility is unchanged: only active listings are visible to anonymous users.
- Anonymous users lose INSERT, UPDATE and DELETE on listings.

5. Important Notes
- An active listing must have been reviewed, unless it is demo inventory. This is enforced by a table constraint.
- Owners editing an approved listing does not send it back for review in this phase.
*/

ALTER TABLE public.listings ALTER COLUMN owner_id DROP NOT NULL;

ALTER TABLE public.listings
  ADD COLUMN IF NOT EXISTS closet text NOT NULL DEFAULT 'community' CHECK (closet IN ('designer', 'community', 'creator', 'boutique')),
  ADD COLUMN IF NOT EXISTS gender text NOT NULL DEFAULT 'unisex' CHECK (gender IN ('women', 'men', 'unisex')),
  ADD COLUMN IF NOT EXISTS garment_type text NOT NULL DEFAULT 'other' CHECK (garment_type IN ('dress', 'lehenga', 'saree', 'sherwani', 'suit', 'jacket', 'kurta', 'bag', 'footwear', 'jewellery', 'watch', 'accessory', 'other')),
  ADD COLUMN IF NOT EXISTS brand text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS location_city text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS occasion text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS condition text NOT NULL DEFAULT 'good' CHECK (condition IN ('new', 'excellent', 'good', 'fair')),
  ADD COLUMN IF NOT EXISTS deposit_amount numeric(10,2) NOT NULL DEFAULT 0 CHECK (deposit_amount >= 0),
  ADD COLUMN IF NOT EXISTS gallery_urls text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS is_demo boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS review_note text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS reviewed_at timestamptz;

ALTER TABLE public.listings DROP CONSTRAINT IF EXISTS listings_status_check;
ALTER TABLE public.listings ADD CONSTRAINT listings_status_check CHECK (status IN ('draft', 'pending_review', 'active', 'paused', 'rejected'));
ALTER TABLE public.listings ALTER COLUMN status SET DEFAULT 'pending_review';

ALTER TABLE public.listings DROP CONSTRAINT IF EXISTS listings_owner_or_demo_check;
ALTER TABLE public.listings ADD CONSTRAINT listings_owner_or_demo_check CHECK (is_demo OR owner_id IS NOT NULL);

ALTER TABLE public.listings DROP CONSTRAINT IF EXISTS listings_active_requires_review_check;
ALTER TABLE public.listings ADD CONSTRAINT listings_active_requires_review_check CHECK (status <> 'active' OR is_demo OR reviewed_at IS NOT NULL);

CREATE INDEX IF NOT EXISTS listings_marketplace_idx ON public.listings (status, closet, gender);
CREATE INDEX IF NOT EXISTS listings_owner_id_idx ON public.listings (owner_id);

REVOKE INSERT, UPDATE, DELETE ON public.listings FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.listings FROM authenticated;
GRANT INSERT, DELETE ON public.listings TO authenticated;
GRANT UPDATE (title, description, category, garment_type, gender, brand, location_city, occasion, size, condition, daily_price, deposit_amount, image_url, gallery_urls, available_from, available_to) ON public.listings TO authenticated;

DROP POLICY IF EXISTS "Users can create own listings" ON public.listings;
DROP POLICY IF EXISTS "Users can submit own listings for review" ON public.listings;
CREATE POLICY "Users can submit own listings for review" ON public.listings FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = owner_id
    AND status = 'pending_review'
    AND closet = 'community'
    AND is_demo = false
    AND reviewed_by IS NULL
    AND reviewed_at IS NULL
  );

DROP POLICY IF EXISTS "Administrators can read all listings" ON public.listings;
CREATE POLICY "Administrators can read all listings" ON public.listings FOR SELECT TO authenticated
  USING (public.has_platform_role(ARRAY['admin']));

CREATE OR REPLACE FUNCTION public.review_listing(p_listing_id uuid, p_decision text, p_note text DEFAULT '')
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_platform_role(ARRAY['admin']) THEN
    RAISE EXCEPTION 'Only administrators can review listings' USING ERRCODE = '42501';
  END IF;
  IF p_decision NOT IN ('approve', 'reject') THEN
    RAISE EXCEPTION 'Unknown review decision';
  END IF;
  UPDATE public.listings
  SET status = CASE WHEN p_decision = 'approve' THEN 'active' ELSE 'rejected' END,
      review_note = left(coalesce(p_note, ''), 500),
      reviewed_by = auth.uid(),
      reviewed_at = now()
  WHERE id = p_listing_id AND status = 'pending_review';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'That listing is not waiting for review';
  END IF;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.review_listing(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_listing(uuid, text, text) TO authenticated;

INSERT INTO public.listings (id, owner_id, title, category, garment_type, closet, gender, brand, location_city, occasion, size, condition, description, image_url, daily_price, deposit_amount, available_from, available_to, status, is_demo, review_note)
VALUES
  ('a1000000-0000-4000-8000-000000000001', NULL, 'Ivory Zari Bridal Lehenga', 'traditional', 'lehenga', 'designer', 'women', 'Atelier Noor (demo)', 'Mumbai', 'Wedding', 'M', 'excellent', 'Hand-finished zari embroidery on silk organza with a detachable dupatta. Demo item for layout and filter testing.', 'https://images.pexels.com/photos/12411105/pexels-photo-12411105.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 3500, 15000, '2026-11-01', '2027-06-30', 'active', true, 'Demo inventory - not a real listing'),
  ('a1000000-0000-4000-8000-000000000002', NULL, 'Midnight Banarasi Saree', 'traditional', 'saree', 'designer', 'women', 'House of Vani (demo)', 'Delhi', 'Festive', 'One size', 'excellent', 'Woven Banarasi silk with a deep indigo base. Demo item for layout and filter testing.', 'https://images.pexels.com/photos/32397666/pexels-photo-32397666.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 1800, 5000, '2026-11-01', '2027-06-30', 'active', true, 'Demo inventory - not a real listing'),
  ('a1000000-0000-4000-8000-000000000003', NULL, 'Blush Evening Gown', 'clothing', 'dress', 'community', 'women', '', 'Bengaluru', 'Cocktail', 'S', 'good', 'Floor-length gown with a soft drape. Demo item standing in for an owner listing.', 'https://images.pexels.com/photos/32628116/pexels-photo-32628116.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 1200, 3000, '2026-11-01', '2027-06-30', 'active', true, 'Demo inventory - not a real listing'),
  ('a1000000-0000-4000-8000-000000000004', NULL, 'Maroon Sherwani Set', 'traditional', 'sherwani', 'community', 'men', '', 'Pune', 'Wedding', 'L', 'good', 'Embroidered sherwani with churidar and stole. Demo item standing in for an owner listing.', 'https://images.pexels.com/photos/6687162/pexels-photo-6687162.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 2000, 6000, '2026-11-01', '2027-06-30', 'active', true, 'Demo inventory - not a real listing'),
  ('a1000000-0000-4000-8000-000000000005', NULL, 'Rose Pink Bridal Lehenga', 'traditional', 'lehenga', 'creator', 'women', 'Creator Edit (demo)', 'Jaipur', 'Sangeet', 'M', 'excellent', 'Creator-curated sangeet look with mirror work. Demo item for layout and filter testing.', 'https://images.pexels.com/photos/37628608/pexels-photo-37628608.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 2500, 8000, '2026-11-01', '2027-06-30', 'active', true, 'Demo inventory - not a real listing'),
  ('a1000000-0000-4000-8000-000000000006', NULL, 'Violet Archway Gown', 'clothing', 'dress', 'creator', 'women', 'Creator Edit (demo)', 'Goa', 'Reception', 'S', 'excellent', 'Fluid satin gown from a stylist capsule. Demo item for layout and filter testing.', 'https://images.pexels.com/photos/32443160/pexels-photo-32443160.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 1600, 4000, '2026-11-01', '2027-06-30', 'active', true, 'Demo inventory - not a real listing'),
  ('a1000000-0000-4000-8000-000000000007', NULL, 'Charcoal Bandhgala Suit', 'clothing', 'suit', 'boutique', 'men', 'Rang Boutique (demo)', 'Jaipur', 'Reception', 'M', 'excellent', 'Tailored bandhgala in wool blend. Demo item for layout and filter testing.', 'https://images.pexels.com/photos/28124796/pexels-photo-28124796.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 2200, 5000, '2026-11-01', '2027-06-30', 'active', true, 'Demo inventory - not a real listing'),
  ('a1000000-0000-4000-8000-000000000008', NULL, 'Embroidered Nehru Jacket', 'clothing', 'jacket', 'boutique', 'men', 'Rang Boutique (demo)', 'Jaipur', 'Festive', 'L', 'good', 'Lightweight embroidered jacket for festive dressing. Demo item for layout and filter testing.', 'https://images.pexels.com/photos/33023996/pexels-photo-33023996.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', 1400, 3500, '2026-11-01', '2027-06-30', 'active', true, 'Demo inventory - not a real listing')
ON CONFLICT (id) DO NOTHING;
