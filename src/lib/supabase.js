import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

let authConfigurationError = "";
let supabase = null;

if (!supabaseUrl || !supabasePublishableKey) {
  authConfigurationError =
    "Account access is temporarily unavailable because authentication has not been configured for this environment. Please contact your institution administrator.";
} else {
  try {
    supabase = createClient(supabaseUrl, supabasePublishableKey);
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

export { authConfigurationError, supabase };
