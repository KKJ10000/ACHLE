/*
# Secure community post ownership and likes

1. Changes
- Adds `author_id` to the existing `community_posts` table so new posts are owned by the signed-in author.
- Keeps existing sample rows readable without assigning them to a user.
- Adds `community_post_likes` to record one like per authenticated user and post.

2. Security
- Anonymous visitors can read community posts but cannot insert, update, or delete them.
- Authenticated authors can update or delete only their own community posts.
- Likes are created and removed through `toggle_community_like`, which derives the user from `auth.uid()` and prevents duplicate likes.
- The function updates the denormalized count only when a like state actually changes.

3. Important Notes
- Existing sample rows remain public and immutable to visitors.
- The frontend must send the authenticated user's post ownership through the database default, not a client-controlled user ID.
*/

ALTER TABLE public.community_posts ADD COLUMN IF NOT EXISTS author_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE TABLE IF NOT EXISTS public.community_post_likes (
  post_id uuid NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, user_id)
);

ALTER TABLE public.community_post_likes ENABLE ROW LEVEL SECURITY;

REVOKE INSERT, UPDATE, DELETE ON public.community_posts FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.community_posts FROM authenticated;
GRANT SELECT ON public.community_posts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.community_posts TO authenticated;

DROP POLICY IF EXISTS "Public can create community posts" ON public.community_posts;
CREATE POLICY "Authenticated users can create own community posts" ON public.community_posts FOR INSERT TO authenticated WITH CHECK (auth.uid() = author_id);
DROP POLICY IF EXISTS "Public can update community posts" ON public.community_posts;
CREATE POLICY "Authors can update own community posts" ON public.community_posts FOR UPDATE TO authenticated USING (auth.uid() = author_id) WITH CHECK (auth.uid() = author_id);
DROP POLICY IF EXISTS "Public can delete community posts" ON public.community_posts;
CREATE POLICY "Authors can delete own community posts" ON public.community_posts FOR DELETE TO authenticated USING (auth.uid() = author_id);

DROP POLICY IF EXISTS "Users can read own community likes" ON public.community_post_likes;
CREATE POLICY "Users can read own community likes" ON public.community_post_likes FOR SELECT TO authenticated USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can create own community likes" ON public.community_post_likes;
CREATE POLICY "Users can create own community likes" ON public.community_post_likes FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "Users can delete own community likes" ON public.community_post_likes;
CREATE POLICY "Users can delete own community likes" ON public.community_post_likes FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.toggle_community_like(p_post_id uuid, p_like boolean)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_changed boolean := false;
  v_count integer;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Authentication required'; END IF;
  IF p_like THEN
    INSERT INTO public.community_post_likes (post_id, user_id) VALUES (p_post_id, auth.uid()) ON CONFLICT DO NOTHING;
    GET DIAGNOSTICS v_changed = ROW_COUNT;
    IF v_changed THEN UPDATE public.community_posts SET likes = likes + 1 WHERE id = p_post_id; END IF;
  ELSE
    DELETE FROM public.community_post_likes WHERE post_id = p_post_id AND user_id = auth.uid();
    GET DIAGNOSTICS v_changed = ROW_COUNT;
    IF v_changed THEN UPDATE public.community_posts SET likes = GREATEST(0, likes - 1) WHERE id = p_post_id; END IF;
  END IF;
  SELECT likes INTO v_count FROM public.community_posts WHERE id = p_post_id;
  RETURN COALESCE(v_count, 0);
END;
$$;

REVOKE ALL ON FUNCTION public.toggle_community_like(uuid, boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.toggle_community_like(uuid, boolean) FROM anon;
GRANT EXECUTE ON FUNCTION public.toggle_community_like(uuid, boolean) TO authenticated;
