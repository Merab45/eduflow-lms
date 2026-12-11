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
    "vary": "Origin",
  });
  if (allowedOrigins.includes(origin)) headers.set("access-control-allow-origin", origin);
  return new Response(JSON.stringify(body), { status, headers });
}

Deno.serve(async (request) => {
  const origin = request.headers.get("origin") ?? "";
  if (request.method === "OPTIONS") return response(204, {}, origin);
  if (request.method !== "POST" || !allowedOrigins.includes(origin)) {
    return response(403, { error: "This request is not allowed." }, origin);
  }

  const authorization = request.headers.get("authorization") ?? "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token || !supabaseUrl || !anonKey || !serviceRoleKey) {
    return response(401, { error: "The secure password reset service is not configured." }, origin);
  }

  const callerClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: authData, error: authError } = await callerClient.auth.getUser(token);
  const adminUser = authData.user;
  if (authError || !adminUser || !adminUser.email_confirmed_at) {
    return response(401, { error: "Sign in with a verified administrator account first." }, origin);
  }

  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("role, account_status")
    .eq("id", adminUser.id)
    .maybeSingle();
  if (profileError || profile?.role !== "administrator" || profile.account_status !== "active") {
    return response(403, { error: "Only an active administrator can request account password resets." }, origin);
  }

  let recordType: string;
  let recordId: string;
  try {
    const body = await request.json();
    recordType = body.recordType;
    recordId = body.recordId;
  } catch {
    return response(400, { error: "A student or lecturer record is required." }, origin);
  }
  if (!["student", "lecturer"].includes(recordType) || !/^[0-9a-f-]{36}$/i.test(recordId)) {
    return response(400, { error: "The selected account record is invalid." }, origin);
  }

  const { data: targets, error: targetError } = await adminClient.rpc("admin_password_reset_target", {
    p_admin_user_id: adminUser.id,
    p_record_type: recordType,
    p_record_id: recordId,
  });
  const target = targets?.[0];
  if (targetError || !target?.auth_user_id || !target.email) {
    return response(409, { error: targetError?.code === "P0002"
      ? "This directory record does not have a matching active Supabase Auth account."
      : "The account could not be verified for a password reset." }, origin);
  }

  const { data: audit, error: auditError } = await adminClient
    .from("password_reset_audit")
    .insert({
      requested_by: adminUser.id,
      auth_user_id: target.auth_user_id,
      directory_record_id: recordId,
      target_type: recordType,
      request_status: "pending",
    })
    .select("id")
    .single();
  if (auditError || !audit) return response(500, { error: "The reset request could not be securely recorded." }, origin);

  const isLocal = origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:");
  const appUrl = isLocal ? Deno.env.get("LOCAL_APP_URL") : Deno.env.get("PUBLIC_APP_URL");
  if (!appUrl) {
    await adminClient.from("password_reset_audit").update({ request_status: "failed", error_code: "redirect_not_configured" }).eq("id", audit.id);
    return response(503, { error: "The password reset return URL is not configured on the secure service." }, origin);
  }

  const redirect = new URL(appUrl);
  redirect.searchParams.set("page", "password-reset");
  redirect.hash = "";
  const recoveryUrl = new URL(`${supabaseUrl}/auth/v1/recover`);
  recoveryUrl.searchParams.set("redirect_to", redirect.toString());

  try {
    const recoveryResponse = await fetch(recoveryUrl, {
      method: "POST",
      headers: { apikey: anonKey, "content-type": "application/json" },
      body: JSON.stringify({ email: target.email }),
    });
    if (!recoveryResponse.ok) throw new Error("auth_recovery_failed");
    await adminClient.from("password_reset_audit")
      .update({ request_status: "sent", error_code: null }).eq("id", audit.id);
    return response(200, { status: "sent" }, origin);
  } catch {
    await adminClient.from("password_reset_audit")
      .update({ request_status: "failed", error_code: "auth_recovery_failed" }).eq("id", audit.id);
    return response(502, { error: "Supabase Auth could not send the reset link. Check Auth email/SMTP configuration and try again." }, origin);
  }
});
