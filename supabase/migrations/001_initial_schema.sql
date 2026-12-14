-- ============================================================
-- PANDIT DHANANJAY PORTFOLIO — SUPABASE SCHEMA
-- Migration 001: Initial schema
--
-- Run this in your Supabase project:
--   Dashboard → SQL Editor → Paste and run
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- ============================================================
-- ADMIN ALLOWLIST
-- Controls who has administrative access.
-- Add your user_id here AFTER registering in Supabase Auth.
-- Never put admin access control in user-editable profile data.
-- ============================================================
CREATE TABLE IF NOT EXISTS admin_allowlist (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id    UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email      TEXT NOT NULL,
  is_active  BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Only existing admins can insert new admins (application-level enforcement)
-- RLS enforces read access
ALTER TABLE admin_allowlist ENABLE ROW LEVEL SECURITY;

-- Only authenticated users who are already admins can read the allowlist
CREATE POLICY "Admins can read allowlist" ON admin_allowlist
  FOR SELECT
  USING (
    auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true)
  );

-- No direct INSERT/UPDATE/DELETE via client — managed via Supabase Dashboard SQL Editor
-- or service-role migrations only.
-- This prevents privilege escalation through the frontend.


-- ============================================================
-- PROFILE
-- Singleton row (id = 1). Admin updates; public reads.
-- ============================================================
CREATE TABLE IF NOT EXISTS profile (
  id           INTEGER PRIMARY KEY DEFAULT 1,
  full_name    TEXT,
  headline     TEXT,
  intro        TEXT,
  location     TEXT,
  email        TEXT,
  phone        TEXT,
  linkedin_url TEXT,
  github_url   TEXT,
  photo_url    TEXT,
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT single_row CHECK (id = 1)
);

ALTER TABLE profile ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read profile" ON profile
  FOR SELECT USING (true);

CREATE POLICY "Admin update profile" ON profile
  FOR ALL
  USING (
    auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true)
  );

-- Seed default profile row
INSERT INTO profile (id, full_name, headline, intro, location, email, phone, linkedin_url, github_url)
VALUES (
  1,
  'Pandit Dhananjay',
  'Junior Software Developer | Computer Engineering',
  'I build practical software and explore how artificial intelligence can solve real-world problems. Currently studying Computer Engineering at Pokhara University and focused on Python backend development, machine learning, and computer vision.',
  'Nepal',
  'panditdhananjay933@gmail.com',
  '+977 9824835094',
  'https://linkedin.com/in/dhananjay-pandit-040294386/',
  'https://github.com/panditdhananjay933-a11y'
)
ON CONFLICT (id) DO NOTHING;


-- ============================================================
-- PROJECTS
-- ============================================================
CREATE TABLE IF NOT EXISTS projects (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title        TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'personal',  -- research | academic | personal
  problem      TEXT,
  description  TEXT,
  technologies TEXT,
  github_url   TEXT,
  demo_url     TEXT,
  image_url    TEXT,
  sort_order   INTEGER NOT NULL DEFAULT 99,
  is_published BOOLEAN NOT NULL DEFAULT false,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read published projects" ON projects
  FOR SELECT USING (is_published = true);

CREATE POLICY "Admin full access projects" ON projects
  FOR ALL
  USING (
    auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true)
  );


-- ============================================================
-- RESEARCH
-- ============================================================
CREATE TABLE IF NOT EXISTS research (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title       TEXT NOT NULL,
  authors     TEXT,
  affiliation TEXT,
  venue       TEXT,
  summary     TEXT,
  status      TEXT NOT NULL DEFAULT 'Prepared manuscript — not yet published',
  pdf_url     TEXT,
  doi_url     TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 99,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE research ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read research" ON research
  FOR SELECT USING (true);

CREATE POLICY "Admin full access research" ON research
  FOR ALL
  USING (
    auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true)
  );

-- Seed the two known manuscripts
INSERT INTO research (title, authors, affiliation, venue, summary, status, sort_order)
VALUES
(
  'AI-Generated Image Detection: A Deep Learning Framework for Visual Misinformation Analysis on Social Media',
  'Shyam Kishor Sah, Pandit Dhananjay, Nitika K. Yadav, Amit K. Shrivastava',
  'Department of Computer Engineering, Nepal College of Information Technology, Lalitpur, Nepal',
  NULL,
  'Comparative evaluation of pretrained CNN architectures — ResNet-50, EfficientNet-B0, and MobileNetV3-Small — for distinguishing authentic images from AI-generated ones on the CIFAKE benchmark dataset. Includes robustness analysis under image degradation conditions and Grad-CAM explainability.',
  'Prepared manuscript — not yet published',
  1
),
(
  'Comparative Analysis of Random Forest and XGBoost for Symptom-Based Disease Classification: A Large-Scale Experimental Study',
  'S. K. Sah, P. Dhananjay, N. K. Yadav, A. K. Shrivastava',
  'Department of Computer Engineering, Nepal College of Information Technology, Lalitpur, Nepal',
  'Target: International Conference on Innovations in Intelligent Computing Systems (ICOIICS), 2026 — submission pending',
  'Large-scale experimental study comparing Random Forest and XGBoost classifiers for symptom-based disease classification across multiple disease categories.',
  'Prepared manuscript — not yet published',
  2
)
ON CONFLICT DO NOTHING;


-- ============================================================
-- SKILLS
-- ============================================================
CREATE TABLE IF NOT EXISTS skills (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name       TEXT NOT NULL,
  category   TEXT NOT NULL DEFAULT 'Other',
  sort_order INTEGER NOT NULL DEFAULT 99,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read skills" ON skills
  FOR SELECT USING (true);

CREATE POLICY "Admin full access skills" ON skills
  FOR ALL
  USING (
    auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true)
  );

-- Seed verified skills
INSERT INTO skills (name, category, sort_order) VALUES
  ('Python',              'Programming Languages', 1),
  ('Dart',                'Programming Languages', 2),
  ('JavaScript',          'Programming Languages', 3),
  ('HTML5',               'Web Fundamentals',      1),
  ('CSS3',                'Web Fundamentals',       2),
  ('FastAPI',             'Frameworks & Libraries', 1),
  ('Django',              'Frameworks & Libraries', 2),
  ('Flutter',             'Frameworks & Libraries', 3),
  ('TensorFlow / Keras',  'Frameworks & Libraries', 4),
  ('PyTorch',             'Frameworks & Libraries', 5),
  ('Machine Learning',    'AI / ML / CV',           1),
  ('Computer Vision',     'AI / ML / CV',           2),
  ('FAISS',               'AI / ML / CV',           3),
  ('YOLOv11',             'AI / ML / CV',           4),
  ('ByteTrack',           'AI / ML / CV',           5),
  ('PaddleOCR',           'AI / ML / CV',           6),
  ('Git & GitHub',        'Development Tools',      1),
  ('Visual Studio Code',  'Development Tools',      2),
  ('Android Studio',      'Development Tools',      3),
  ('Postman',             'Development Tools',      4)
ON CONFLICT DO NOTHING;


-- ============================================================
-- EDUCATION
-- ============================================================
CREATE TABLE IF NOT EXISTS education (
  id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  degree      TEXT NOT NULL,
  institution TEXT NOT NULL,
  location    TEXT,
  period      TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 99,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE education ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read education" ON education
  FOR SELECT USING (true);

CREATE POLICY "Admin full access education" ON education
  FOR ALL
  USING (
    auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true)
  );

INSERT INTO education (degree, institution, location, period, sort_order) VALUES
  ('Bachelor of Computer Engineering (B.E.)', 'Pokhara University', 'Nepal', 'Expected 2027', 1),
  ('Higher Secondary Education (+2)',          'Mithila Institute of Technology', 'Janakpur, Nepal', NULL, 2),
  ('Secondary Education (SEE)',                'Shree Rajeshwor Nidhi Secondary School', 'Nagarain, Nepal', NULL, 3)
ON CONFLICT DO NOTHING;


-- ============================================================
-- DOCUMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS documents (
  id         UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  type       TEXT NOT NULL DEFAULT 'document',  -- cv | certificate | research | document
  name       TEXT NOT NULL,
  file_url   TEXT NOT NULL,
  file_name  TEXT,
  is_public  BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read public documents" ON documents
  FOR SELECT USING (is_public = true);

CREATE POLICY "Admin full access documents" ON documents
  FOR ALL
  USING (
    auth.uid() IN (SELECT user_id FROM admin_allowlist WHERE is_active = true)
  );


-- ============================================================
-- STORAGE BUCKETS
-- Run these SQL statements or create buckets via Supabase Dashboard:
--   Storage → New Bucket
--
-- profile   — public — profile photo
-- documents — public — CV, research PDFs, certificates
-- images    — public — project screenshots
-- ============================================================

-- Storage policies are set through the Supabase dashboard or via:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('profile', 'profile', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('documents', 'documents', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('images', 'images', true);
--
-- Storage RLS policies (apply after creating buckets):

/*
-- Allow public read of all objects in public buckets
CREATE POLICY "Public read storage" ON storage.objects
  FOR SELECT USING (bucket_id IN ('profile', 'documents', 'images'));

-- Allow authenticated admins to upload/replace/delete
CREATE POLICY "Admin upload storage" ON storage.objects
  FOR INSERT
  WITH CHECK (
    auth.uid() IN (SELECT user_id FROM public.admin_allowlist WHERE is_active = true)
    AND bucket_id IN ('profile', 'documents', 'images')
  );

CREATE POLICY "Admin update storage" ON storage.objects
  FOR UPDATE
  USING (
    auth.uid() IN (SELECT user_id FROM public.admin_allowlist WHERE is_active = true)
  );

CREATE POLICY "Admin delete storage" ON storage.objects
  FOR DELETE
  USING (
    auth.uid() IN (SELECT user_id FROM public.admin_allowlist WHERE is_active = true)
  );
*/
