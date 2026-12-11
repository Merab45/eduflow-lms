import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

let authConfigurationError = "";
let supabase = null;
let rememberAuthSession = true;

// Use persistent storage only when the sign-in form requests it. The session
// storage option survives page reloads in this tab and clears when it closes.
const authStorage = {
  getItem(key) {
    return window.sessionStorage.getItem(key) ?? window.localStorage.getItem(key);
  },
  setItem(key, value) {
    const preferredStorage = rememberAuthSession
      ? window.localStorage
      : window.sessionStorage;
    const otherStorage = rememberAuthSession
      ? window.sessionStorage
      : window.localStorage;
    preferredStorage.setItem(key, value);
    otherStorage.removeItem(key);
  },
  removeItem(key) {
    window.localStorage.removeItem(key);
    window.sessionStorage.removeItem(key);
  },
};

if (!supabaseUrl || !supabasePublishableKey) {
  authConfigurationError =
    "Account access is temporarily unavailable because authentication has not been configured for this environment. Please contact your institution administrator.";
} else {
  try {
    supabase = createClient(supabaseUrl, supabasePublishableKey, {
      auth: { storage: authStorage },
    });
  } catch {
    authConfigurationError =
      "Account access is temporarily unavailable because the authentication settings are invalid. Please contact your institution administrator.";
  }
}

if (authConfigurationError && import.meta.env.DEV) {
  console.warn(
    "EduFlow Supabase Auth is unavailable. Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in the local environment.",
  );
}

export function setRememberAuthSession(remember) {
  rememberAuthSession = Boolean(remember);
}

export { authConfigurationError, supabase };
