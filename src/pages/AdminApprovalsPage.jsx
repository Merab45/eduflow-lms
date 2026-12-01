import { useEffect, useMemo, useState } from "react";
import {
  Check,
  CircleAlert,
  LoaderCircle,
  RefreshCw,
  Search,
  UserRoundCheck,
  X,
} from "lucide-react";
import { Button, Card } from "../components/ui.jsx";
import { supabase } from "../lib/supabase.js";

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}

export default function AdminApprovalsPage() {
  const [accounts, setAccounts] = useState([]);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadAccounts = async () => {
    if (!supabase) {
      setError("Supabase is not configured for this environment.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");
    setNotice("");
    try {
      const { data, error: rpcError } = await supabase.rpc("admin_list_pending_accounts", {
        p_search: null,
      });
      if (rpcError) throw rpcError;
      setAccounts(data ?? []);
    } catch {
      setAccounts([]);
      setError(
        "Pending accounts could not be loaded. Apply the admin approval migration and confirm that this profile has active administrator access.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const run = async () => {
      if (!supabase) {
        if (isMounted) {
          setError("Supabase is not configured for this environment.");
          setIsLoading(false);
        }
        return;
      }

      try {
        const { data, error: rpcError } = await supabase.rpc("admin_list_pending_accounts", {
          p_search: null,
        });
        if (!isMounted) return;
        if (rpcError) throw rpcError;
        setAccounts(data ?? []);
        setError("");
      } catch {
        if (!isMounted) return;
        setAccounts([]);
        setError(
          "Pending accounts could not be loaded. Apply the admin approval migration and confirm that this profile has active administrator access.",
        );
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    run();
    return () => {
      isMounted = false;
    };
  }, []);

  const visibleAccounts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return accounts.filter((account) => {
      const matchesType = typeFilter === "all" || account.account_type === typeFilter;
      const matchesSearch = !query || [
        account.full_name,
        account.email,
        account.admission_number,
      ].some((value) => String(value ?? "").toLowerCase().includes(query));
      return matchesType && matchesSearch;
    });
  }, [accounts, search, typeFilter]);

  const reviewAccount = async (account, action) => {
    if (action === "reject") {
      const confirmed = window.confirm(
        `Reject ${account.full_name || account.email}'s account request? Their account will be set to suspended.`,
      );
      if (!confirmed) return;
    }

    if (!supabase) {
      setError("Supabase is not configured for this environment.");
      return;
    }

    setProcessingId(account.user_id);
    setError("");
    setNotice("");
    try {
      const { error: rpcError } = await supabase.rpc("admin_review_account", {
        p_target_user_id: account.user_id,
        p_action: action,
      });

      if (rpcError) {
        setError(
          action === "approve" && rpcError.message?.toLowerCase().includes("confirm their email")
            ? "This applicant must confirm their email before you can approve the account."
            : "Supabase did not save this decision. Refresh and check the account before trying again.",
        );
      } else {
        setAccounts((current) => current.filter((item) => item.user_id !== account.user_id));
        setNotice(
          action === "approve"
            ? `${account.full_name || account.email} was approved. Their role and approval record were saved in Supabase.`
            : `${account.full_name || account.email} was rejected and moved to suspended status in Supabase.`,
        );
      }
    } catch {
      setError("Supabase could not complete this decision. Refresh and check the account before trying again.");
    } finally {
      setProcessingId("");
    }
  };

  return (
    <section className="admin-page-content">
      <div className="admin-page-title-row">
        <div>
          <span className="eyebrow-label"><UserRoundCheck size={14} /> ACCOUNT ACCESS</span>
          <h1>Pending approvals</h1>
          <p>Verify institution membership before activating student or lecturer accounts.</p>
        </div>
        <Button variant="quiet" onClick={loadAccounts} disabled={isLoading || Boolean(processingId)}>
          <RefreshCw size={15} className={isLoading ? "auth-spinner" : ""} /> Refresh
        </Button>
      </div>

      {error && <div className="form-notice admin-notice" role="alert"><CircleAlert size={16} />{error}</div>}
      {notice && <div className="form-notice admin-success-notice" role="status"><Check size={16} />{notice}</div>}

      <Card className="approval-list-card">
        <div className="approval-list-header">
          <div>
            <h2>Institution account requests</h2>
            <p>{isLoading ? "Loading requests…" : `${visibleAccounts.length} request${visibleAccounts.length === 1 ? "" : "s"} shown`}</p>
          </div>
          <div className="approval-filters">
            <label className="admin-search-field">
              <Search size={16} />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email or ID"
                aria-label="Search pending accounts"
              />
            </label>
            <label className="admin-filter-field">
              <span className="sr-only">Filter by account type</span>
              <select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                <option value="all">All account types</option>
                <option value="student">Students</option>
                <option value="lecturer">Lecturers</option>
              </select>
            </label>
          </div>
        </div>

        <div className="table-wrap approval-table-wrap">
          <table className="approval-table">
            <thead>
              <tr>
                <th>Applicant</th>
                <th>Admission number / staff ID</th>
                <th>Account type</th>
                <th>Registered</th>
                <th>Status</th>
                <th><span className="sr-only">Review actions</span></th>
              </tr>
            </thead>
            <tbody>
              {visibleAccounts.map((account) => (
                <tr key={account.user_id}>
                  <td>
                    <span className="approval-applicant-name">{account.full_name || "Name not provided"}</span>
                    <span className="approval-email">{account.email || "Email unavailable"}</span>
                  </td>
                  <td>{account.admission_number || "—"}</td>
                  <td><span className={`account-type-pill ${account.account_type}`}>{account.account_type}</span></td>
                  <td>{formatDate(account.registered_at)}</td>
                  <td><span className="account-status-pill pending">Pending</span></td>
                  <td>
                    <div className="approval-actions">
                      <button
                        className="approval-action approve"
                        onClick={() => reviewAccount(account, "approve")}
                        disabled={Boolean(processingId)}
                        aria-label={`Approve ${account.full_name || account.email}`}
                      >
                        {processingId === account.user_id ? <LoaderCircle className="auth-spinner" size={14} /> : <Check size={14} />}
                        Approve
                      </button>
                      <button
                        className="approval-action reject"
                        onClick={() => reviewAccount(account, "reject")}
                        disabled={Boolean(processingId)}
                        aria-label={`Reject ${account.full_name || account.email}`}
                      >
                        <X size={14} /> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!isLoading && visibleAccounts.length === 0 && (
                <tr>
                  <td className="approval-empty-cell" colSpan="6">
                    {error
                      ? "Approval requests are unavailable until the administrator service is configured."
                      : accounts.length
                        ? "No accounts match these search and filter settings."
                        : "There are no accounts awaiting approval."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="approval-security-note">
          Decisions are saved by a Supabase database function that checks administrator access. The list changes only after Supabase confirms the decision.
        </p>
      </Card>
    </section>
  );
}
