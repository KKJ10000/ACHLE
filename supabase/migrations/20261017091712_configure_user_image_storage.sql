/*
# Configure authenticated outfit image storage

1. Storage
- Creates the public `user-images` bucket for published profile, listing, and outfit images.
- Public reads are intentional because published fashion content is public.

2. Security
- Authenticated users may upload only inside a folder named with their own user ID.
- Authenticated users may update or delete only objects inside their own folder.
- Anonymous visitors cannot upload, replace, or delete images.

3. Important Notes
- The bucket is limited to image MIME types and a 5 MB object size.
- The frontend must use the authenticated user's ID as the first object-path segment.
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('user-images', 'user-images', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE SET public = true, file_size_limit = 5242880, allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "Public can view user images" ON storage.objects;
CREATE POLICY "Public can view user images" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'user-images');

DROP POLICY IF EXISTS "Users can upload own images" ON storage.objects;
CREATE POLICY "Users can upload own images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'user-images' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users can update own images" ON storage.objects;
CREATE POLICY "Users can update own images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'user-images' AND (storage.foldername(name))[1] = auth.uid()::text) WITH CHECK (bucket_id = 'user-images' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "Users can delete own images" ON storage.objects;
CREATE POLICY "Users can delete own images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'user-images' AND (storage.foldername(name))[1] = auth.uid()::text);
