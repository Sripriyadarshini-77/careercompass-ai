/* ==========================================================================
   CareerCompass AI — Supabase Authentication Service
   Handles registration, login, logout, forgot/reset password, session state,
   input validation, and safe error messaging.
   ========================================================================== */

(function (global) {
  "use strict";

  let inFlight = false;

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || "").trim());
  }

  function formatAuthError(error) {
    if (!error) return "An unexpected authentication error occurred.";
    var msg = String(error.message || error);
    if (/invalid login credentials/i.test(msg)) {
      return "Invalid email or password. Please check your credentials and try again.";
    }
    if (/email not confirmed/i.test(msg)) {
      return "Please confirm your email address using the link sent to your inbox before signing in.";
    }
    if (/user already registered/i.test(msg)) {
      return "An account with this email already exists. Try signing in instead.";
    }
    if (/password should be at least/i.test(msg)) {
      return "Password must be at least 6 characters long.";
    }
    if (/rate limit|too many requests/i.test(msg)) {
      return "Too many attempts right now. Please wait a moment and try again.";
    }
    if (/failed to fetch|network/i.test(msg)) {
      return "Network error. Please check your internet connection and try again.";
    }
    return msg;
  }

  function requireClient() {
    var client = global.SupabaseConfig ? global.SupabaseConfig.getClient() : null;
    if (!client) {
      throw new Error(
        "Supabase is not configured yet. Add your Project URL and anon key in js/supabase-config.js."
      );
    }
    return client;
  }

  async function withGuard(fn) {
    if (inFlight) {
      return { ok: false, error: "A request is already in progress. Please wait." };
    }
    inFlight = true;
    try {
      return await fn();
    } catch (err) {
      return { ok: false, error: formatAuthError(err) };
    } finally {
      inFlight = false;
    }
  }

  function signUp(fullName, email, password) {
    return withGuard(async function () {
      var cleanName = String(fullName || "").trim();
      var cleanEmail = String(email || "").trim().toLowerCase();
      var pwd = String(password || "");

      if (cleanName.length < 2) {
        return { ok: false, error: "Please enter your full name (at least 2 characters)." };
      }
      if (!validateEmail(cleanEmail)) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (pwd.length < 6) {
        return { ok: false, error: "Password must be at least 6 characters long." };
      }

      var client = requireClient();
      var result = await client.auth.signUp({
        email: cleanEmail,
        password: pwd,
        options: {
          data: { full_name: cleanName },
          emailRedirectTo: global.SupabaseConfig.getRedirectUrl()
        }
      });

      if (result.error) {
        return { ok: false, error: formatAuthError(result.error) };
      }

      var needsConfirmation = !result.data.session;
      return {
        ok: true,
        user: result.data.user || null,
        session: result.data.session || null,
        needsConfirmation: needsConfirmation
      };
    });
  }

  function signIn(email, password) {
    return withGuard(async function () {
      var cleanEmail = String(email || "").trim().toLowerCase();
      var pwd = String(password || "");

      if (!validateEmail(cleanEmail)) {
        return { ok: false, error: "Please enter a valid email address." };
      }
      if (!pwd) {
        return { ok: false, error: "Please enter your password." };
      }

      var client = requireClient();
      var result = await client.auth.signInWithPassword({
        email: cleanEmail,
        password: pwd
      });

      if (result.error) {
        return { ok: false, error: formatAuthError(result.error) };
      }

      return {
        ok: true,
        user: result.data.user || null,
        session: result.data.session || null
      };
    });
  }

  function signOut() {
    return withGuard(async function () {
      var client = requireClient();
      var result = await client.auth.signOut();
      if (result.error) {
        return { ok: false, error: formatAuthError(result.error) };
      }
      return { ok: true };
    });
  }

  function resetPasswordForEmail(email) {
    return withGuard(async function () {
      var cleanEmail = String(email || "").trim().toLowerCase();
      if (!validateEmail(cleanEmail)) {
        return { ok: false, error: "Please enter a valid email address." };
      }

      var client = requireClient();
      var result = await client.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: global.SupabaseConfig.getRedirectUrl()
      });

      if (result.error) {
        return { ok: false, error: formatAuthError(result.error) };
      }
      return { ok: true };
    });
  }

  function updatePassword(newPassword) {
    return withGuard(async function () {
      var pwd = String(newPassword || "");
      if (pwd.length < 6) {
        return { ok: false, error: "New password must be at least 6 characters long." };
      }

      var client = requireClient();
      var result = await client.auth.updateUser({ password: pwd });

      if (result.error) {
        return { ok: false, error: formatAuthError(result.error) };
      }
      return { ok: true, user: result.data.user || null };
    });
  }

  async function getSession() {
    var client = global.SupabaseConfig ? global.SupabaseConfig.getClient() : null;
    if (!client) return { ok: true, session: null, configured: false };
    try {
      var result = await client.auth.getSession();
      if (result.error) {
        return { ok: false, session: null, error: formatAuthError(result.error), configured: true };
      }
      return { ok: true, session: result.data.session || null, configured: true };
    } catch (err) {
      return { ok: false, session: null, error: formatAuthError(err), configured: true };
    }
  }

  function onAuthStateChange(callback) {
    var client = global.SupabaseConfig ? global.SupabaseConfig.getClient() : null;
    if (!client || typeof callback !== "function") return null;
    var sub = client.auth.onAuthStateChange(function (event, session) {
      callback(event, session);
    });
    return sub && sub.data ? sub.data.subscription : null;
  }

  global.AuthService = {
    validateEmail: validateEmail,
    signUp: signUp,
    signIn: signIn,
    signOut: signOut,
    resetPasswordForEmail: resetPasswordForEmail,
    updatePassword: updatePassword,
    getSession: getSession,
    onAuthStateChange: onAuthStateChange
  };
})(window);
