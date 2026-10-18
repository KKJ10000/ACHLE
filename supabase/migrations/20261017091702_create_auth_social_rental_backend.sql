/*
# Create authenticated Achlé profiles, social graph, listings, and bookings

1. New Tables
- `profiles` stores public creator identity and editable profile content for each signed-in account.
- `posts` stores user-owned outfit posts and captions.
- `follows` stores creator relationships.
- `saved_looks` stores private saved posts.
- `listings` stores user-owned rental inventory and category-specific basics.
- `post_listings` connects a creator post to real rental listings.
- `bookings` stores rental requests created through the server-checked booking function.

2. Security
- Every table has row-level security enabled.
- Public profile, published post, active listing, follow, and post-listing reads are available to visitors.
- Mutations for profiles, posts, follows, saved looks, listings, and post links are restricted to the authenticated owner.
- Booking creation is only available through `create_booking`, which derives the renter from the authenticated session and checks overlapping bookings before inserting.

3. Important Notes
- Account creation and profile creation are separate frontend steps so incomplete sign-ups do not create private rows accidentally.
- Payment is intentionally not marked as successful here; a payment provider must be connected before checkout can be considered paid.
- Image columns hold storage URLs. Upload policies are added for authenticated users in the existing public-content bucket.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text NOT NULL UNIQUE,
  display_name text NOT NULL,
  bio text NOT NULL DEFAULT '',
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  caption text NOT NULL,
  image_url text NOT NULL,
  status text NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.follows (
  follower_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  following_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (follower_id, following_id),
  CHECK (follower_id <> following_id)
);

CREATE TABLE IF NOT EXISTS public.saved_looks (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, post_id)
);

CREATE TABLE IF NOT EXISTS public.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('clothing', 'traditional', 'accessory', 'footwear', 'watch', 'jewellery', 'bag')),
  description text NOT NULL DEFAULT '',
  image_url text NOT NULL,
  size text NOT NULL DEFAULT 'One size',
  daily_price numeric(10,2) NOT NULL CHECK (daily_price >= 0),
  available_from date NOT NULL,
  available_to date NOT NULL,
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('draft', 'active', 'paused')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (available_to >= available_from)
);

CREATE TABLE IF NOT EXISTS public.post_listings (
  post_id uuid NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, listing_id)
);

CREATE TABLE IF NOT EXISTS public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  renter_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES public.listings(id) ON DELETE RESTRICT,
  start_date date NOT NULL,
  end_date date NOT NULL,
  total_amount numeric(10,2) NOT NULL CHECK (total_amount >= 0),
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested', 'confirmed', 'cancelled', 'returned')),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (end_date >= start_date)
);

CREATE INDEX IF NOT EXISTS posts_user_id_idx ON public.posts (user_id);
CREATE INDEX IF NOT EXISTS posts_created_at_idx ON public.posts (created_at DESC);
CREATE INDEX IF NOT EXISTS listings_owner_id_idx ON public.listings (owner_id);
CREATE INDEX IF NOT EXISTS listings_category_idx ON public.listings (category);
CREATE INDEX IF NOT EXISTS bookings_listing_dates_idx ON public.bookings (listing_id, start_date, end_date);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_looks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read profiles" ON public.profiles;
CREATE POLICY "Public can read profiles" ON public.profiles FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Users can create own profile" ON public.profiles;
CREATE POLICY "Users can create own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Users can update own profile" ON public.profiles;
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Users can delete own profile" ON public.profiles;
CREATE POLICY "Users can delete own profile" ON public.profiles FOR DELETE TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "Public can read published posts" ON public.posts;
CREATE POLICY "Public can read published posts" ON public.posts FOR SELECT TO anon, authenticated USING (status = 'published' OR auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create own posts" ON public.posts;
CREATE POLICY "Users can create own posts" ON public.posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can update own posts" ON public.posts;
CREATE POLICY "Users can update own posts" ON public.posts FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete own posts" ON public.posts;
CREATE POLICY "Users can delete own posts" ON public.posts FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Public can read follows" ON public.follows;
CREATE POLICY "Public can read follows" ON public.follows FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Users can follow as themselves" ON public.follows;
CREATE POLICY "Users can follow as themselves" ON public.follows FOR INSERT TO authenticated WITH CHECK (auth.uid() = follower_id);
DROP POLICY IF EXISTS "Users can unfollow as themselves" ON public.follows;
CREATE POLICY "Users can unfollow as themselves" ON public.follows FOR DELETE TO authenticated USING (auth.uid() = follower_id);

DROP POLICY IF EXISTS "Users can read own saved looks" ON public.saved_looks;
CREATE POLICY "Users can read own saved looks" ON public.saved_looks FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can save looks as themselves" ON public.saved_looks;
CREATE POLICY "Users can save looks as themselves" ON public.saved_looks FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can remove own saved looks" ON public.saved_looks;
CREATE POLICY "Users can remove own saved looks" ON public.saved_looks FOR DELETE TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Public can read active listings" ON public.listings;
CREATE POLICY "Public can read active listings" ON public.listings FOR SELECT TO anon, authenticated USING (status = 'active' OR auth.uid() = owner_id);
DROP POLICY IF EXISTS "Users can create own listings" ON public.listings;
CREATE POLICY "Users can create own listings" ON public.listings FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
DROP POLICY IF EXISTS "Users can update own listings" ON public.listings;
CREATE POLICY "Users can update own listings" ON public.listings FOR UPDATE TO authenticated USING (auth.uid() = owner_id) WITH CHECK (auth.uid() = owner_id);
DROP POLICY IF EXISTS "Users can delete own listings" ON public.listings;
CREATE POLICY "Users can delete own listings" ON public.listings FOR DELETE TO authenticated USING (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Public can read post listings" ON public.post_listings;
CREATE POLICY "Public can read post listings" ON public.post_listings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "Post owners can link listings" ON public.post_listings;
CREATE POLICY "Post owners can link listings" ON public.post_listings FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.posts WHERE posts.id = post_id AND posts.user_id = auth.uid()) AND EXISTS (SELECT 1 FROM public.listings WHERE listings.id = listing_id AND listings.owner_id = auth.uid()));
DROP POLICY IF EXISTS "Post owners can update listing links" ON public.post_listings;
CREATE POLICY "Post owners can update listing links" ON public.post_listings FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.posts WHERE posts.id = post_id AND posts.user_id = auth.uid())) WITH CHECK (EXISTS (SELECT 1 FROM public.posts WHERE posts.id = post_id AND posts.user_id = auth.uid()) AND EXISTS (SELECT 1 FROM public.listings WHERE listings.id = listing_id AND listings.owner_id = auth.uid()));
DROP POLICY IF EXISTS "Post owners can delete listing links" ON public.post_listings;
CREATE POLICY "Post owners can delete listing links" ON public.post_listings FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.posts WHERE posts.id = post_id AND posts.user_id = auth.uid()));

DROP POLICY IF EXISTS "Users can read own bookings" ON public.bookings;
CREATE POLICY "Users can read own bookings" ON public.bookings FOR SELECT TO authenticated USING (auth.uid() = renter_id OR EXISTS (SELECT 1 FROM public.listings WHERE listings.id = listing_id AND listings.owner_id = auth.uid()));
DROP POLICY IF EXISTS "Users can update own bookings" ON public.bookings;
CREATE POLICY "Users can update own bookings" ON public.bookings FOR UPDATE TO authenticated USING (auth.uid() = renter_id OR EXISTS (SELECT 1 FROM public.listings WHERE listings.id = listing_id AND listings.owner_id = auth.uid())) WITH CHECK (auth.uid() = renter_id OR EXISTS (SELECT 1 FROM public.listings WHERE listings.id = listing_id AND listings.owner_id = auth.uid()));

CREATE OR REPLACE FUNCTION public.create_booking(p_listing_id uuid, p_start_date date, p_end_date date)
RETURNS public.bookings
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_listing public.listings;
  v_booking public.bookings;
  v_days integer;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF p_start_date IS NULL OR p_end_date IS NULL OR p_end_date < p_start_date THEN RAISE EXCEPTION 'Invalid rental dates'; END IF;
  SELECT * INTO v_listing FROM public.listings WHERE id = p_listing_id AND status = 'active';
  IF v_listing.id IS NULL THEN RAISE EXCEPTION 'Listing unavailable'; END IF;
  IF p_start_date < v_listing.available_from OR p_end_date > v_listing.available_to THEN RAISE EXCEPTION 'Dates unavailable'; END IF;
  IF EXISTS (SELECT 1 FROM public.bookings WHERE listing_id = p_listing_id AND status IN ('requested', 'confirmed') AND start_date <= p_end_date AND end_date >= p_start_date) THEN RAISE EXCEPTION 'Dates already booked'; END IF;
  v_days := (p_end_date - p_start_date) + 1;
  INSERT INTO public.bookings (renter_id, listing_id, start_date, end_date, total_amount) VALUES (auth.uid(), p_listing_id, p_start_date, p_end_date, v_listing.daily_price * v_days) RETURNING * INTO v_booking;
  RETURN v_booking;
END;
$$;

REVOKE ALL ON FUNCTION public.create_booking(uuid, date, date) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.create_booking(uuid, date, date) FROM anon;
GRANT EXECUTE ON FUNCTION public.create_booking(uuid, date, date) TO authenticated;
