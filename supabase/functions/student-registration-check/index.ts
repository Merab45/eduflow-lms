import { createClient } from "npm:@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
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

  if (!supabaseUrl || !serviceRoleKey) {
    return response(503, { error: "Secure student registration is not configured. Contact the institution." }, origin);
  }

  let admissionNumber = "";
  let email = "";
  let fullName = "";
  try {
    const body = await request.json();
    admissionNumber = String(body.admissionNumber ?? "").trim();
    email = String(body.email ?? "").trim().toLowerCase();
    fullName = String(body.fullName ?? "").trim();
  } catch {
    return response(400, { error: "Enter the admission number and registered institution email." }, origin);
  }
  if (!admissionNumber || !fullName || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return response(400, { error: "Enter your full name, admission number and a valid registered institution email." }, origin);
  }

  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await admin.rpc("student_registration_check", {
    p_admission_number: admissionNumber,
    p_email: email,
    p_full_name: fullName,
  });
  if (error) {
    console.error("Student registration eligibility RPC failed", error.code);
    return response(503, { error: "Student eligibility could not be checked. Contact the institution." }, origin);
  }

  const messages: Record<string, string> = {
    STUDENT_RECORD_NOT_FOUND: "No student record matches that admission number. Contact the institution office to verify your details.",
    DEMO_RECORD_NOT_ELIGIBLE: "This is a demonstration record and cannot be used to create a student account.",
    STUDENT_INACTIVE: "This student record is inactive. Contact the institution office for assistance.",
    STUDENT_DETAILS_DO_NOT_MATCH: "The admission number and email do not match the institution's student record.",
    FULL_NAME_DOES_NOT_MATCH: "The full name does not match the name on the student record.",
    STUDENT_ACCOUNT_ALREADY_LINKED: "This student already has a portal account. Use Student Login or reset its password.",
    EMAIL_ALREADY_REGISTERED: "An account already uses this email. Use Student Login or request a password reset.",
  };
  if (!data?.eligible) return response(409, { error: messages[data?.code] ?? "This student record is not eligible for registration." }, origin);
  return response(200, { eligible: true }, origin);
});
