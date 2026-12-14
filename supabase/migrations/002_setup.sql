-- ============================================================
-- PANDIT DHANANJAY PORTFOLIO — COMPLETE SETUP SQL
-- Paste this entire file into Supabase SQL Editor and click Run
-- URL: https://supabase.com/dashboard/project/crjtovwkqttpycnbuxvs/sql
-- ============================================================

-- Step 1: Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Step 2: Admin allowlist (security gate — only you can access admin)
CREATE TABLE IF NOT EXISTS admin_allowlist (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT NOT NULL,
  is_active  BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE admin_allowlist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read allowlist" ON admin_allowlist FOR SELECT
  USING (auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true));

-- Step 3: Add yourself as admin (your user ID from signup)
INSERT INTO admin_allowlist (user_id, email, is_active)
VALUES ('aec659db-a0b5-4a06-bb2e-28738127c8d7', 'panditdhananjay933@gmail.com', true)
ON CONFLICT (user_id) DO NOTHING;

-- Step 4: Profile table
CREATE TABLE IF NOT EXISTS profile (
  id           INTEGER PRIMARY KEY DEFAULT 1,
  full_name    TEXT DEFAULT 'Pandit Dhananjay',
  headline     TEXT DEFAULT 'Junior Software Developer | Computer Engineering',
  intro        TEXT DEFAULT 'I build practical software and explore how artificial intelligence can solve real-world problems.',
  location     TEXT DEFAULT 'Nepal',
  email        TEXT DEFAULT 'panditdhananjay933@gmail.com',
  phone        TEXT DEFAULT '+977 9824835094',
  linkedin_url TEXT DEFAULT 'https://linkedin.com/in/dhananjay-pandit-040294386/',
  github_url   TEXT DEFAULT 'https://github.com/panditdhananjay933-a11y',
  photo_url    TEXT,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);
ALTER TABLE profile ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read profile" ON profile FOR SELECT USING (true);
CREATE POLICY "Admin write profile" ON profile FOR ALL
  USING (auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true));
INSERT INTO profile (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- Step 5: Projects table
CREATE TABLE IF NOT EXISTS projects (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        TEXT NOT NULL,
  status       TEXT DEFAULT 'personal',
  problem      TEXT,
  description  TEXT,
  technologies TEXT,
  github_url   TEXT,
  demo_url     TEXT,
  image_url    TEXT,
  sort_order   INTEGER DEFAULT 99,
  is_published BOOLEAN DEFAULT true,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  updated_at   TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read projects" ON projects FOR SELECT USING (is_published = true);
CREATE POLICY "Admin write projects" ON projects FOR ALL
  USING (auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true));

-- Step 6: Research table
CREATE TABLE IF NOT EXISTS research (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  authors     TEXT,
  affiliation TEXT,
  venue       TEXT,
  summary     TEXT,
  status      TEXT DEFAULT 'Prepared manuscript — not yet published',
  pdf_url     TEXT,
  doi_url     TEXT,
  sort_order  INTEGER DEFAULT 99,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE research ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read research" ON research FOR SELECT USING (true);
CREATE POLICY "Admin write research" ON research FOR ALL
  USING (auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true));

-- Seed research entries
INSERT INTO research (title, authors, affiliation, venue, summary, status, sort_order) VALUES
(
  'AI-Generated Image Detection: A Deep Learning Framework for Visual Misinformation Analysis on Social Media',
  'Shyam Kishor Sah, Pandit Dhananjay, Nitika K. Yadav, Amit K. Shrivastava',
  'Department of Computer Engineering, Nepal College of Information Technology, Lalitpur, Nepal',
  NULL,
  'Comparative evaluation of ResNet-50, EfficientNet-B0, and MobileNetV3-Small on the CIFAKE benchmark for detecting AI-generated images. Includes robustness analysis and Grad-CAM explainability.',
  'Prepared manuscript — not yet published', 1
),
(
  'Comparative Analysis of Random Forest and XGBoost for Symptom-Based Disease Classification: A Large-Scale Experimental Study',
  'S. K. Sah, P. Dhananjay, N. K. Yadav, A. K. Shrivastava',
  'Department of Computer Engineering, Nepal College of Information Technology, Lalitpur, Nepal',
  'Target: ICOIICS 2026 — submission pending',
  'Large-scale comparison of Random Forest and XGBoost for symptom-based disease classification.',
  'Prepared manuscript — not yet published', 2
) ON CONFLICT DO NOTHING;

-- Step 7: Skills table
CREATE TABLE IF NOT EXISTS skills (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT NOT NULL,
  category   TEXT DEFAULT 'Other',
  sort_order INTEGER DEFAULT 99,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read skills" ON skills FOR SELECT USING (true);
CREATE POLICY "Admin write skills" ON skills FOR ALL
  USING (auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true));

INSERT INTO skills (name, category, sort_order) VALUES
  ('Python','Programming Languages',1),('Dart','Programming Languages',2),
  ('JavaScript','Programming Languages',3),('HTML5','Web Fundamentals',1),
  ('CSS3','Web Fundamentals',2),('FastAPI','Frameworks & Libraries',1),
  ('Django','Frameworks & Libraries',2),('Flutter','Frameworks & Libraries',3),
  ('TensorFlow / Keras','Frameworks & Libraries',4),('PyTorch','Frameworks & Libraries',5),
  ('Machine Learning','AI / ML / CV',1),('Computer Vision','AI / ML / CV',2),
  ('FAISS','AI / ML / CV',3),('YOLOv11','AI / ML / CV',4),
  ('ByteTrack','AI / ML / CV',5),('PaddleOCR','AI / ML / CV',6),
  ('Git & GitHub','Development Tools',1),('Visual Studio Code','Development Tools',2),
  ('Android Studio','Development Tools',3),('Postman','Development Tools',4)
ON CONFLICT DO NOTHING;

-- Step 8: Education table
CREATE TABLE IF NOT EXISTS education (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  degree      TEXT NOT NULL,
  institution TEXT NOT NULL,
  location    TEXT,
  period      TEXT,
  sort_order  INTEGER DEFAULT 99,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE education ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read education" ON education FOR SELECT USING (true);
CREATE POLICY "Admin write education" ON education FOR ALL
  USING (auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true));

INSERT INTO education (degree, institution, location, period, sort_order) VALUES
  ('Bachelor of Computer Engineering (B.E.)','Pokhara University','Nepal','Expected 2027',1),
  ('Higher Secondary Education (+2)','Mithila Institute of Technology','Janakpur, Nepal',NULL,2),
  ('Secondary Education (SEE)','Shree Rajeshwor Nidhi Secondary School','Nagarain, Nepal',NULL,3)
ON CONFLICT DO NOTHING;

-- Step 9: Documents table
CREATE TABLE IF NOT EXISTS documents (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type       TEXT DEFAULT 'document',
  name       TEXT NOT NULL,
  file_url   TEXT NOT NULL,
  file_name  TEXT,
  is_public  BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read documents" ON documents FOR SELECT USING (is_public = true);
CREATE POLICY "Admin write documents" ON documents FOR ALL
  USING (auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true));

-- Step 10: Create storage buckets (run separately if these fail)
INSERT INTO storage.buckets (id, name, public) VALUES ('profile','profile',true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('documents','documents',true) ON CONFLICT (id) DO NOTHING;
INSERT INTO storage.buckets (id, name, public) VALUES ('images','images',true) ON CONFLICT (id) DO NOTHING;

-- Step 11: Storage policies
CREATE POLICY "Public read storage" ON storage.objects FOR SELECT USING (bucket_id IN ('profile','documents','images'));
CREATE POLICY "Admin upload storage" ON storage.objects FOR INSERT
  WITH CHECK (auth.uid() IN (SELECT user_id FROM public.admin_allowlist WHERE is_active = true) AND bucket_id IN ('profile','documents','images'));
CREATE POLICY "Admin update storage" ON storage.objects FOR UPDATE
  USING (auth.uid() IN (SELECT user_id FROM public.admin_allowlist WHERE is_active = true));
CREATE POLICY "Admin delete storage" ON storage.objects FOR DELETE
  USING (auth.uid() IN (SELECT user_id FROM public.admin_allowlist WHERE is_active = true));

-- Done! All tables and policies created.
SELECT 'Setup complete! You can now log in to the admin dashboard.' as message;
