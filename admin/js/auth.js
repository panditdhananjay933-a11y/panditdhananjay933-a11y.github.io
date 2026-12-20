/**
 * Admin Authentication — Supabase-backed
 *
 * Verifies the signed-in user against the admin_allowlist table.
 * Never uses hardcoded credentials or localStorage as a trust store.
 */

'use strict';

const Auth = {
  /**
   * Returns the current Supabase session, or null if not signed in.
   */
  async getSession() {
    const { data, error } = await db().auth.getSession();
    if (error) return null;
    return data.session;
  },

  /**
   * Returns the current user object, or null.
   */
  async getUser() {
    const session = await this.getSession();
    return session ? session.user : null;
  },

  /**
   * Checks whether the signed-in user is listed in admin_allowlist.
   * This is the security gate — not user-editable profile metadata.
   */
  async isAdmin() {
    const user = await this.getUser();
    if (!user) return false;

    const { data, error } = await db()
      .from('admin_allowlist')
      .select('id')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle();

    if (error) {
      console.warn('Admin check error:', error.message);
      return false;
    }
    return !!data;
  },

  /**
   * Sign in with email and password.
   * Returns { user, error }.
   */
  async signIn(email, password) {
    const { data, error } = await db().auth.signInWithPassword({ email, password });
    if (error) return { user: null, error: error.message };

    // Check allowlist immediately after sign in
    const allowed = await this.isAdmin();
    if (!allowed) {
      await this.signOut();
      return {
        user: null,
        error: 'Your account does not have administrator access to this portfolio.',
      };
    }

    return { user: data.user, error: null };
  },

  /**
   * Sign out and redirect to login page.
   */
  async signOut() {
    await db().auth.signOut();
    window.location.href = 'index.html';
  },

  /**
   * Guards a dashboard page — redirects to login if not an admin.
   * Call at the top of every dashboard page script.
   */
  async requireAdmin() {
    const admin = await this.isAdmin();
    if (!admin) {
      window.location.href = 'index.html';
    }
    return admin;
  },
};

window.Auth = Auth;
