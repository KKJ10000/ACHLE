/*
# Create shared community outfit posts

1. New Tables
- `community_posts` stores public outfit and rental-gratitude posts shown in the Achlé community feed.
- `id` is the generated post identifier.
- `creator_name` is the display name shown on the post.
- `creator_handle` is the public handle shown on the post.
- `image_url` stores the post image location.
- `caption` stores the creator's description or gratitude note.
- `post_type` identifies outfit inspiration versus rental gratitude.
- `likes` stores the public engagement count.
- `created_at` stores publication time.

2. Security
- Row-level security is enabled.
- This starter has no sign-in screen, so posts are intentionally shared public content and support anon and authenticated access.
- Separate policies allow reading, creating, updating, and deleting shared community posts.

3. Important Notes
- Images remain URL-based until a signed-in upload flow and private storage rules are added.
- The public update policy supports this no-auth demonstration and should be replaced with owner checks when accounts are introduced.
*/

CREATE TABLE IF NOT EXISTS public.community_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_name text NOT NULL,
  creator_handle text NOT NULL,
  image_url text NOT NULL,
  caption text NOT NULL,
  post_type text NOT NULL DEFAULT 'look' CHECK (post_type IN ('look', 'gratitude')),
  likes integer NOT NULL DEFAULT 0 CHECK (likes >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read community posts" ON public.community_posts;
CREATE POLICY "Public can read community posts" ON public.community_posts FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Public can create community posts" ON public.community_posts;
CREATE POLICY "Public can create community posts" ON public.community_posts FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Public can update community posts" ON public.community_posts;
CREATE POLICY "Public can update community posts" ON public.community_posts FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Public can delete community posts" ON public.community_posts;
CREATE POLICY "Public can delete community posts" ON public.community_posts FOR DELETE TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS community_posts_created_at_idx ON public.community_posts (created_at DESC);
CREATE INDEX IF NOT EXISTS community_posts_post_type_idx ON public.community_posts (post_type);
