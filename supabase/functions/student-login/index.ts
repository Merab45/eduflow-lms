import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const allowedOrigins = (Deno.env.get("ALLOWED_APP_ORIGINS") ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

function response(status: number, body: Record<string, unknown>, origin: string) {
  const headers = new Headers({
    "content-type": "application/json",
    "access-control-allow-headers": "authorization, apikey, content-type, x-client-info",
    "access-control-allow-methods": "POST, OPTIONS",
    vary: "Origin",
  });
  if (allowedOrigins.includes(origin)) headers.set("access-control-allow-origin", origin);
  return new Response(status === 204 ? null : JSON.stringify(body), { status, headers });
}

Deno.serve(async (request) => {
  const origin = request.headers.get("origin") ?? "";
  if (request.method === "OPTIONS") return response(204, {}, origin);
  if (request.method !== "POST" || !allowedOrigins.includes(origin)) {
    return response(403, { error: "This request is not allowed." }, origin);
  }
  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return response(503, { error: "Secure student sign in is not configured. Contact the institution." }, origin);
  }

  let identifier = "";
  let password = "";
  try {
    const body = await request.json();
    identifier = String(body.identifier ?? "").trim();
    password = String(body.password ?? "");
  } catch {
    return response(400, { error: "Enter your admission number or institution email and password." }, origin);
  }
  if (!identifier || !password || identifier.length > 254 || password.length > 1024) {
    return response(400, { error: "Enter your admission number or institution email and password." }, origin);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: target, error: lookupError } = await admin.rpc("student_portal_login_target", {
    p_identifier: identifier,
  });
  if (lookupError) {
    console.error("Student login lookup failed", lookupError.code);
    return response(503, { error: "Student sign in could not be verified. Try again or contact the institution." }, origin);
  }
  if (!target?.auth_user_id || target.is_demo) {
    return response(401, { error: "Admission number/email or password is incorrect, or this account is not available for student sign in." }, origin);
  }

  const { data: authUser, error: authUserError } = await admin.auth.admin.getUserById(target.auth_user_id);
  if (authUserError || !authUser.user?.email || authUser.user.email.toLowerCase() !== String(target.email).toLowerCase()) {
    return response(401, { error: "This student portal account is not properly linked. Contact the institution office." }, origin);
  }

  // Verify the password through Supabase Auth; never resolve the admission ID in the browser.
  let authResponse: Response;
  try {
    authResponse = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: anonKey, "content-type": "application/json" },
      body: JSON.stringify({ email: authUser.user.email, password }),
    });
  } catch {
    return response(503, { error: "The authentication service could not be reached. Try again." }, origin);
  }
  const authResult = await authResponse.json().catch(() => ({}));
  if (!authResponse.ok) {
    const description = String(authResult.msg ?? authResult.message ?? authResult.error_description ?? "").toLowerCase();
    if (description.includes("not confirmed")) {
      return response(401, { error: "Confirm your institution email using the link Supabase sent before signing in." }, origin);
    }
    return response(401, { error: "Admission number/email or password is incorrect." }, origin);
  }

  // Discard the valid Auth response unless roster and trusted profile are both active and linked.
  if (target.student_status !== "Active") {
    return response(403, { error: "This student record is inactive. Contact the institution office to restore access." }, origin);
  }
  if (target.profile_role !== "student" || target.account_status !== "active") {
    return response(403, { error: "This student account is pending verification or has restricted access. Contact the institution office." }, origin);
  }
  if (!authResult.access_token || !authResult.refresh_token) {
    return response(503, { error: "Authentication could not complete. Try again." }, origin);
  }
  return response(200, {
    access_token: authResult.access_token,
    refresh_token: authResult.refresh_token,
  }, origin);
});
