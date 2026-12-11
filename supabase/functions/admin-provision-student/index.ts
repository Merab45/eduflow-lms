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
  const token = (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token || !supabaseUrl || !anonKey || !serviceRoleKey) {
    return response(401, { error: "Sign in with a verified administrator account first." }, origin);
  }

  const caller = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await caller.auth.getUser(token);
  const adminUser = authData.user;
  if (authError || !adminUser?.email_confirmed_at) {
    return response(401, { error: "Sign in with a verified administrator account first." }, origin);
  }
  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("role, account_status")
    .eq("id", adminUser.id)
    .maybeSingle();
  if (profileError || profile?.role !== "administrator" || profile.account_status !== "active") {
    return response(403, { error: "Only active administrators can invite student accounts." }, origin);
  }

  let studentId = "";
  try { studentId = String((await request.json()).studentId ?? ""); } catch { /* Validated below. */ }
  if (!/^[0-9a-f-]{36}$/i.test(studentId)) {
    return response(400, { error: "Select a valid student directory record." }, origin);
  }

  const { data: target, error: targetError } = await admin.rpc("admin_student_provision_target", {
    p_admin_user_id: adminUser.id,
    p_student_id: studentId,
  });
  if (targetError || !target?.email) {
    const reason = targetError?.code === "23505" ? "already_exists" : targetError?.code;
    const messages: Record<string, string> = {
      P0002: "This student record is not active or is a demonstration record.",
      23505: "This student already has an authentication account. Use Student Login or password reset.",
      42501: "Administrator permission is required.",
    };
    return response(409, { error: messages[reason ?? ""] ?? "This student cannot be invited. Check that the record is active and has not already been linked." }, origin);
  }

  const publicAppUrl = Deno.env.get("PUBLIC_APP_URL") ?? "";
  const localAppUrl = Deno.env.get("LOCAL_APP_URL") ?? "";
  const appUrl = origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:")
    ? localAppUrl
    : publicAppUrl;
  if (!appUrl) return response(503, { error: "The secure student invitation return URL is not configured." }, origin);
  const redirect = new URL(appUrl);
  redirect.searchParams.set("page", "student-login");

  const { error: inviteError } = await admin.auth.admin.inviteUserByEmail(target.email, {
    redirectTo: redirect.toString(),
    data: {
      full_name: `${target.first_name} ${target.last_name}`,
      admission_number: target.admission_number,
      phone: target.phone,
    },
  });
  if (inviteError) {
    const detail = inviteError.message.toLowerCase();
    if (detail.includes("already") || detail.includes("exists")) {
      return response(409, { error: "A Supabase Auth account already uses this email. The account was not duplicated; ask support to reconcile the account link." }, origin);
    }
    console.error("Student invitation failed", inviteError.name);
    return response(502, { error: "Supabase could not send the student account invitation. Check Auth email/SMTP configuration." }, origin);
  }
  return response(200, { status: "invitation_sent" }, origin);
});
