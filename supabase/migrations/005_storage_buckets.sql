-- ============================================================
-- CREATE STORAGE BUCKETS
-- Run this in Supabase SQL Editor:
-- https://supabase.com/dashboard/project/crjtovwkqttpycnbuxvs/sql/new
-- ============================================================

-- Create the three buckets needed by the portfolio admin
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('profile',   'profile',   true, 5242880,  ARRAY['image/jpeg','image/png','image/webp']),
  ('documents', 'documents', true, 20971520, ARRAY['application/pdf']),
  ('images',    'images',    true, 5242880,  ARRAY['image/jpeg','image/png','image/webp'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit;

-- Public read for all three buckets
CREATE POLICY "Public read all buckets" ON storage.objects
  FOR SELECT USING (bucket_id IN ('profile', 'documents', 'images'));

-- Admin upload/update/delete for all three buckets
CREATE POLICY "Admin upload all buckets" ON storage.objects
  FOR INSERT WITH CHECK (
    is_admin(auth.uid()) AND bucket_id IN ('profile', 'documents', 'images')
  );

CREATE POLICY "Admin update all buckets" ON storage.objects
  FOR UPDATE USING (is_admin(auth.uid()));

CREATE POLICY "Admin delete all buckets" ON storage.objects
  FOR DELETE USING (is_admin(auth.uid()));

-- Verify
SELECT id, name, public FROM storage.buckets ORDER BY id;
