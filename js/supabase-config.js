/* ==========================================================================
   CareerCompass AI — Supabase Configuration Module (SDK v2)
   SECURITY NOTE:
   - ONLY paste your Supabase Project URL and Publishable / Anon Key below.
   - NEVER place a service_role or sb_secret_ key in browser/frontend code.
   - Credentials are NEVER printed to console logs.
   ========================================================================== */

(function (global) {
  "use strict";

  const SUPABASE_URL = "https://bflzwezokijlbullwtaz.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_oxwgQ81cDbsuYQKj4jV_2A_Jn-sMV4P";

  let cachedClient = null;

  function isPlaceholder(value) {
    return (
      typeof value !== "string" ||
      value.trim().length === 0 ||
      value.indexOf("YOUR_SUPABASE_") !== -1
    );
  }

  function isValidUrl(value) {
    return (
      typeof value === "string" &&
      /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(value.trim())
    );
  }

  function isUnsafeKey(value) {
    var trimmed = String(value || "").trim();
    return /service_role/i.test(trimmed) || /^sb_secret_/i.test(trimmed);
  }

  function isValidKeyFormat(value) {
    if (typeof value !== "string") return false;
    var trimmed = value.trim();
    if (trimmed.length < 20 || isUnsafeKey(trimmed)) return false;
    // Supports modern Supabase publishable keys (sb_publishable_...) and legacy anon JWTs (eyJ...)
    return /^sb_publishable_/i.test(trimmed) || /^eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(trimmed);
  }

  function getConfigReport() {
    if (isPlaceholder(SUPABASE_URL) || isPlaceholder(SUPABASE_ANON_KEY)) {
      return {
        status: "not_configured",
        reason: "Add your Supabase Project URL and Publishable / Anon Key in js/supabase-config.js."
      };
    }
    if (!isValidUrl(SUPABASE_URL)) {
      return {
        status: "invalid_url",
        reason: "SUPABASE_URL must use https://<project-ref>.supabase.co format."
      };
    }
    if (isUnsafeKey(SUPABASE_ANON_KEY)) {
      console.error("SECURITY ERROR: Do not use a service_role or sb_secret_ key in frontend code.");
      return {
        status: "invalid_key",
        reason: "Unsafe secret key detected. Replace it with your public anon / publishable key."
      };
    }
    if (!isValidKeyFormat(SUPABASE_ANON_KEY)) {
      return {
        status: "invalid_key",
        reason: "SUPABASE_ANON_KEY does not match a valid publishable (sb_publishable_...) or anon JWT format."
      };
    }
    if (!global.supabase || typeof global.supabase.createClient !== "function") {
      return {
        status: "sdk_missing",
        reason: "Supabase JS SDK v2 CDN script could not be loaded (check internet connection or script blockers)."
      };
    }
    return {
      status: "configured",
      reason: "Supabase client configuration is valid and SDK v2 is ready."
    };
  }

  function isConfigured() {
    var status = getConfigReport().status;
    return status === "configured" || status === "sdk_missing";
  }

  function getClient() {
    var report = getConfigReport();
    if (report.status !== "configured") {
      if (report.status === "sdk_missing") {
        console.warn("Supabase JS client library (v2) failed to load.");
      }
      return null;
    }
    if (!cachedClient) {
      var cleanUrl = SUPABASE_URL.trim().replace(/\/+$/, "");
      var cleanKey = SUPABASE_ANON_KEY.trim();
      cachedClient = global.supabase.createClient(cleanUrl, cleanKey, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          storageKey: "careercompass_auth_session"
        }
      });
    }
    return cachedClient;
  }

  function getRedirectUrl() {
    return window.location.origin + window.location.pathname;
  }

  global.SupabaseConfig = {
    isConfigured: isConfigured,
    getClient: getClient,
    getRedirectUrl: getRedirectUrl,
    getConfigReport: getConfigReport,
    getStatusMessage: function () {
      return getConfigReport().status;
    }
  };
})(window);
