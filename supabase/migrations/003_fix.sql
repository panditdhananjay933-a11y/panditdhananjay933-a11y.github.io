-- ============================================================
-- FIX SCRIPT — Run this instead of 002_setup.sql
-- Skips anything already created, only adds missing pieces
-- ============================================================

-- Make sure your user is in the admin allowlist
INSERT INTO admin_allowlist (user_id, email, is_active)
VALUES ('aec659db-a0b5-4a06-bb2e-28738127c8d7', 'panditdhananjay933@gmail.com', true)
ON CONFLICT (user_id) DO UPDATE SET is_active = true;

-- Make sure profile row exists
INSERT INTO profile (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Verify everything is set up
SELECT 'admin_allowlist' as table_name, count(*) as rows FROM admin_allowlist
UNION ALL
SELECT 'profile', count(*) FROM profile
UNION ALL
SELECT 'projects', count(*) FROM projects
UNION ALL
SELECT 'research', count(*) FROM research
UNION ALL
SELECT 'skills', count(*) FROM skills
UNION ALL
SELECT 'education', count(*) FROM education;
