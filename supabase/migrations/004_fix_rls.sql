-- Fix RLS recursion on admin_allowlist
-- The policy was checking admin_allowlist FROM admin_allowlist (infinite loop)
-- Replace with a simple security definer function

-- Drop the broken policy
DROP POLICY IF EXISTS "Admins read allowlist" ON admin_allowlist;

-- Create a security definer function that checks admin status without RLS recursion
CREATE OR REPLACE FUNCTION is_admin(uid UUID)
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM admin_allowlist
    WHERE user_id = uid AND is_active = true
  );
$$;

-- New policy using the function (breaks the recursion)
CREATE POLICY "Admins read allowlist" ON admin_allowlist
  FOR SELECT USING (is_admin(auth.uid()));

-- Fix all other table policies to use the function too
-- (prevents any future recursion issues)

DROP POLICY IF EXISTS "Admin write profile"    ON profile;
DROP POLICY IF EXISTS "Admin write projects"   ON projects;
DROP POLICY IF EXISTS "Admin write research"   ON research;
DROP POLICY IF EXISTS "Admin write skills"     ON skills;
DROP POLICY IF EXISTS "Admin write education"  ON education;
DROP POLICY IF EXISTS "Admin write documents"  ON documents;

CREATE POLICY "Admin write profile"   ON profile   FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Admin write projects"  ON projects  FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Admin write research"  ON research  FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Admin write skills"    ON skills    FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Admin write education" ON education FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Admin write documents" ON documents FOR ALL USING (is_admin(auth.uid()));

-- Fix storage policies too
DROP POLICY IF EXISTS "Admin upload storage" ON storage.objects;
DROP POLICY IF EXISTS "Admin update storage" ON storage.objects;
DROP POLICY IF EXISTS "Admin delete storage" ON storage.objects;

CREATE POLICY "Admin upload storage" ON storage.objects FOR INSERT
  WITH CHECK (is_admin(auth.uid()) AND bucket_id IN ('profile','documents','images'));
CREATE POLICY "Admin update storage" ON storage.objects FOR UPDATE
  USING (is_admin(auth.uid()));
CREATE POLICY "Admin delete storage" ON storage.objects FOR DELETE
  USING (is_admin(auth.uid()));

-- Verify fix
SELECT is_admin('aec659db-a0b5-4a06-bb2e-28738127c8d7'::uuid) AS you_are_admin;
