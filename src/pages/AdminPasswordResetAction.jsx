import { useState } from "react";
import { KeyRound, LoaderCircle } from "lucide-react";
import { supabase } from "../lib/supabase.js";

export default function AdminPasswordResetAction({ recordType, recordId, displayName, email, authUserId, accountStatus, status, requestedAt, onComplete }) {
  const [isSending, setIsSending] = useState(false);
  const linked = Boolean(authUserId && email && !email.endsWith(".invalid") && ["active", "pending"].includes(accountStatus));
  const passwordStatus = !linked ? "No portal account" : status || "Ready";

  const sendReset = async () => {
    if (!linked || !supabase || isSending) return;
    if (!window.confirm(`Send a secure password reset link to ${displayName} at ${email}? The link will be sent by Supabase Auth.`)) return;

    setIsSending(true);
    try {
      const { error } = await supabase.functions.invoke("admin-password-reset", {
        body: { recordType, recordId },
      });
      if (error) throw error;
      onComplete("Password reset link sent to the registered email address.");
    } catch (error) {
      onComplete(error?.message || "Password reset could not be requested. Confirm the secure Edge Function is deployed.", true);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="admin-password-reset-cell">
      <span className={`account-status-pill ${linked ? "active" : "pending"}`}>{passwordStatus}</span>
      <small>{requestedAt ? `Last request ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(new Date(requestedAt))}` : linked ? "No reset request" : "No linked Auth account"}</small>
      <button className="table-text-action" type="button" onClick={sendReset} disabled={!linked || isSending} title={linked ? "Send a password reset link" : "This directory record has no matching Supabase Auth account"}>
        {isSending ? <LoaderCircle size={14} className="auth-spinner" /> : <KeyRound size={14} />}
        {isSending ? "Sending…" : "Reset Password"}
      </button>
    </div>
  );
}
