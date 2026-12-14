/**
 * Supabase Client — Portfolio Admin
 *
 * Loads Supabase credentials from window.SUPABASE_CONFIG,
 * which is set by admin/config.js (see config.example.js).
 *
 * NEVER commit real credentials to source control.
 */

'use strict';

// Wait for the Supabase CDN library to load
function getSupabaseClient() {
  if (!window.supabase) {
    throw new Error('Supabase library not loaded. Check CDN script tag in HTML.');
  }

  const cfg = window.SUPABASE_CONFIG;
  if (!cfg || !cfg.url || !cfg.anonKey) {
    throw new Error(
      'SUPABASE_CONFIG not found. Copy admin/config.example.js → admin/config.js ' +
      'and fill in your project URL and anon key.'
    );
  }

  return window.supabase.createClient(cfg.url, cfg.anonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });
}

let _client = null;

function db() {
  if (!_client) _client = getSupabaseClient();
  return _client;
}

window.db = db;
