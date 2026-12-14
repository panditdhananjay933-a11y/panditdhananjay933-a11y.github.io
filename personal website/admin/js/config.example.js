/**
 * SUPABASE CONFIG — EXAMPLE FILE
 *
 * Copy this file to admin/js/config.js (note: no ".example")
 * and fill in your Supabase project values.
 *
 * IMPORTANT:
 *   - Use ONLY the anon (public) key here, never the service-role key.
 *   - Row Level Security (RLS) in Supabase protects your data.
 *   - Add admin/js/config.js to .gitignore — do not commit it.
 *   - For GitHub Pages, the config.js file will be publicly readable.
 *     The anon key is safe to expose; the service-role key is NOT.
 *
 * Find these values in your Supabase project:
 *   Project Settings → API → Project URL and anon (public) key
 */

window.SUPABASE_CONFIG = {
  url:     'https://YOUR_PROJECT_REF.supabase.co',
  anonKey: 'YOUR_ANON_KEY_HERE',
};
