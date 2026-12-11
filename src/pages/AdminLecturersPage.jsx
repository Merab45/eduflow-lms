import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Eye,
  FileDown,
  GraduationCap,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import { Button, Card } from "../components/ui.jsx";
import { supabase } from "../lib/supabase.js";
import { downloadCsv } from "../lib/csv.js";
import AdminPasswordResetAction from "./AdminPasswordResetAction.jsx";

const pageSize = 25;

function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));
}

export default function AdminLecturersPage() {
  const [lecturers, setLecturers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [department, setDepartment] = useState("");
  const [page, setPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [editor, setEditor] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadLecturers = async () => {
    if (!supabase) {
      setError("Supabase is not configured for this environment.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const { data, error: rpcError } = await supabase.rpc("admin_list_lecturers", {
        p_search: search.trim() || null,
        p_status: status || null,
        p_department: department || null,
        p_page_size: pageSize,
        p_page_offset: page * pageSize,
      });
      if (rpcError) throw rpcError;
      setLecturers(data ?? []);
      setTotal(Number(data?.[0]?.total_count ?? 0));
    } catch {
      setLecturers([]);
      setTotal(0);
      setError("Lecturer records could not be loaded. Apply the student and lecturer management migration and confirm administrator access.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(loadLecturers, 250);
    return () => window.clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, status, department, page]);

  useEffect(() => {
    let active = true;
    supabase?.rpc("admin_record_filter_options").then(({ data, error: rpcError }) => {
      if (active && !rpcError && data) setDepartments(data.lecturer_departments ?? []);
    });
    return () => { active = false; };
  }, []);

  const updateFilter = (setter) => (value) => { setter(value); setPage(0); };

  const saveLecturer = async (event) => {
    event.preventDefault();
    if (!supabase) {
      setError("Supabase is not configured, so this lecturer record cannot be saved.");
      return;
    }
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const { error: rpcError } = await supabase.rpc("admin_save_lecturer", {
        p_lecturer_record_id: editor.lecturer_record_id ?? null,
        p_lecturer_id: editor.lecturer_id,
        p_first_name: editor.first_name,
        p_last_name: editor.last_name,
        p_email: editor.email,
        p_phone: editor.phone,
        p_department: editor.department,
        p_subject_specialization: editor.subject_specialization,
        p_employment_status: editor.employment_status,
        p_date_employed: editor.date_employed,
      });
      if (rpcError) throw rpcError;
      setEditor(null);
      setNotice("Lecturer record saved to Supabase.");
      await loadLecturers();
    } catch (saveError) {
      setError(`Lecturer record could not be saved: ${saveError?.message || "request failed"}`);
    } finally {
      setSaving(false);
    }
  };

  const deleteLecturer = async (row) => {
    if (!window.confirm(`Delete ${row.first_name} ${row.last_name} (${row.lecturer_id})? This removes the database record.`)) return;
    try {
      if (!supabase) throw new Error("Supabase is not configured.");
      const { error: rpcError } = await supabase.rpc("admin_delete_lecturer", {
        p_lecturer_record_id: row.lecturer_record_id,
      });
      if (rpcError) throw rpcError;
      setNotice("Lecturer record deleted from Supabase.");
      await loadLecturers();
    } catch (deleteError) {
      setError(`Lecturer record could not be deleted: ${deleteError?.message || "request failed"}`);
    }
  };

  const exportLecturers = async () => {
    if (!supabase || isExporting) return;
    setIsExporting(true);
    setError("");
    try {
      const records = [];
      let offset = 0;
      let recordCount = Number(total);
      do {
        const { data, error: rpcError } = await supabase.rpc("admin_list_lecturers", {
          p_search: search.trim() || null,
          p_status: status || null,
          p_department: department || null,
          p_page_size: 100,
          p_page_offset: offset,
        });
        if (rpcError) throw rpcError;
        const batch = data ?? [];
        records.push(...batch);
        recordCount = Number(batch[0]?.total_count ?? 0);
        offset += batch.length;
        if (!batch.length) break;
      } while (records.length < recordCount);
      downloadCsv("lakeview-lecturers.csv", [
        ["Lecturer record ID", "lecturer_record_id"],
        ["Staff number", "lecturer_id"],
        ["First name", "first_name"],
        ["Last name", "last_name"],
        ["Email", "email"],
        ["Phone", "phone"],
        ["Department", "department"],
        ["Specialization", "subject_specialization"],
        ["Employment status", "employment_status"],
        ["Date employed", "date_employed"],
      ], records);
      setNotice(`${records.length} lecturer record${records.length === 1 ? "" : "s"} exported from Supabase.`);
    } catch {
      setError("Lecturer records could not be exported. Confirm the administrator session and database connection.");
    } finally {
      setIsExporting(false);
    }
  };

  const openEditor = (row = null) => setEditor(row ? { ...row } : {
    lecturer_record_id: null,
    lecturer_id: "",
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    department: "",
    subject_specialization: "",
    employment_status: "Active",
    date_employed: new Date().toISOString().slice(0, 10),
  });

  return (
    <section className="admin-page-content">
      <div className="admin-page-title-row">
        <div>
          <span className="eyebrow-label"><GraduationCap size={14} /> STAFF DIRECTORY</span>
          <h1>Lecturers</h1>
          <p>Manage persistent lecturer and staff records for the College.</p>
        </div>
        <Button variant="quiet" onClick={loadLecturers} disabled={isLoading}>
          <RefreshCw size={15} className={isLoading ? "auth-spinner" : ""} /> Refresh
        </Button>
      </div>

      {error && <div className="form-notice admin-notice" role="alert"><CircleAlert size={16} /> {error}</div>}
      {notice && <div className="form-notice admin-success-notice" role="status">{notice}</div>}
      <div className="approval-security-note admin-demo-note" role="note">Seeded entries are fictional directory records and are not login accounts. Replace reserved .invalid contacts with College-verified details before operational use.</div>

      <Card className="approval-list-card">
        <div className="approval-list-header">
          <div>
            <h2><UsersRound size={17} /> Lecturer records</h2>
            <p>{isLoading ? "Loading lecturer records…" : `${total} lecturer${total === 1 ? "" : "s"} in the filtered results`}</p>
          </div>
          <div className="admin-page-actions">
            <label className="admin-search-field">
              <Search size={16} />
              <input type="search" value={search} onChange={(event) => updateFilter(setSearch)(event.target.value)} placeholder="Search name, email or lecturer ID" aria-label="Search lecturers" />
            </label>
            <Button variant="quiet" onClick={exportLecturers} disabled={isExporting || isLoading}><FileDown size={16} /> {isExporting ? "Exporting…" : "Export CSV"}</Button>
            <Button onClick={() => openEditor()}><Plus size={16} /> Add lecturer</Button>
          </div>
        </div>

        <div className="admin-directory-filters">
          <label className="admin-filter-field">Employment status<select value={status} onChange={(event) => updateFilter(setStatus)(event.target.value)}><option value="">All statuses</option><option>Active</option><option>On leave</option><option>Inactive</option></select></label>
          <label className="admin-filter-field">Department<select value={department} onChange={(event) => updateFilter(setDepartment)(event.target.value)}><option value="">All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>

        {editor && <form className="admin-edit-form" onSubmit={saveLecturer}>
          <div className="admin-form-heading"><div><b>{editor.lecturer_record_id ? "Edit lecturer record" : "Add lecturer record"}</b><small>Changes are written to the Supabase lecturers table.</small></div><button type="button" className="icon-button" aria-label="Close lecturer form" onClick={() => setEditor(null)}><X size={16} /></button></div>
          <div className="admin-form-grid">
            <label>First name<input required maxLength="80" value={editor.first_name} onChange={(e) => setEditor({ ...editor, first_name: e.target.value })} /></label>
            <label>Last name<input required maxLength="80" value={editor.last_name} onChange={(e) => setEditor({ ...editor, last_name: e.target.value })} /></label>
            <label>Lecturer ID<input required maxLength="60" value={editor.lecturer_id} onChange={(e) => setEditor({ ...editor, lecturer_id: e.target.value })} /></label>
            <label>Email<input required type="email" value={editor.email} onChange={(e) => setEditor({ ...editor, email: e.target.value })} /></label>
            <label>Phone<input required value={editor.phone} onChange={(e) => setEditor({ ...editor, phone: e.target.value })} /></label>
            <label>Department<input required value={editor.department} onChange={(e) => setEditor({ ...editor, department: e.target.value })} /></label>
            <label>Subject specialization<input required value={editor.subject_specialization} onChange={(e) => setEditor({ ...editor, subject_specialization: e.target.value })} /></label>
            <label>Employment status<select value={editor.employment_status} onChange={(e) => setEditor({ ...editor, employment_status: e.target.value })}><option>Active</option><option>On leave</option><option>Inactive</option></select></label>
            <label>Date employed<input required type="date" value={editor.date_employed} onChange={(e) => setEditor({ ...editor, date_employed: e.target.value })} /></label>
          </div>
          <Button type="submit" disabled={saving}>{saving ? <LoaderCircle className="auth-spinner" size={16} /> : <Save size={16} />} Save lecturer</Button>
        </form>}

        {viewing && <div className="admin-edit-form"><div className="admin-form-heading"><div><b>{viewing.first_name} {viewing.last_name}</b><small>Lecturer profile · {viewing.lecturer_id}</small></div><button type="button" className="icon-button" aria-label="Close lecturer details" onClick={() => setViewing(null)}><X size={16} /></button></div><p>{viewing.email} · {viewing.phone}</p><p>{viewing.department} · {viewing.subject_specialization}</p><p>{viewing.employment_status} · Employed {formatDate(viewing.date_employed)}</p></div>}

        <div className="table-wrap approval-table-wrap">
          <table className="approval-table admin-students-table">
            <thead><tr><th>Lecturer</th><th>Staff number</th><th>Department</th><th>Specialization</th><th>Email</th><th>Employment status</th><th>Account status</th><th>Password Management</th><th>Date employed</th><th>Actions</th></tr></thead>
            <tbody>
              {lecturers.map((lecturer) => (
                <tr key={lecturer.lecturer_record_id}>
                  <td><span className="approval-applicant-name">{lecturer.first_name} {lecturer.last_name}</span></td>
                  <td>{lecturer.lecturer_id}</td>
                  <td>{lecturer.department}</td>
                  <td>{lecturer.subject_specialization}</td>
                  <td>{lecturer.email}</td>
                  <td><span className={`account-status-pill ${lecturer.employment_status === "Active" ? "active" : "pending"}`}>{lecturer.employment_status}</span></td>
                  <td>{lecturer.account_activation_status || "No portal account"}</td>
                  <td><AdminPasswordResetAction recordType="lecturer" recordId={lecturer.lecturer_record_id} displayName={`${lecturer.first_name} ${lecturer.last_name}`} email={lecturer.email} authUserId={lecturer.auth_user_id} accountStatus={lecturer.account_activation_status} status={lecturer.password_reset_status} requestedAt={lecturer.last_password_reset_request} onComplete={(message, failed = false) => { (failed ? setError : setNotice)(message); if (!failed) loadLecturers(); }} /></td>
                  <td>{formatDate(lecturer.date_employed)}</td>
                  <td><div className="admin-row-actions"><button className="table-text-action" onClick={() => setViewing(lecturer)} aria-label={`View ${lecturer.first_name} ${lecturer.last_name}`}><Eye size={15} /> View</button><button className="table-text-action" onClick={() => openEditor(lecturer)} aria-label={`Edit ${lecturer.first_name} ${lecturer.last_name}`}><Pencil size={15} /> Edit</button><button className="table-text-action danger" onClick={() => deleteLecturer(lecturer)} aria-label={`Delete ${lecturer.first_name} ${lecturer.last_name}`}><Trash2 size={15} /> Delete</button></div></td>
                </tr>
              ))}
              {!isLoading && lecturers.length === 0 && <tr><td className="approval-empty-cell" colSpan="10">{error ? "Lecturer records are unavailable." : "No lecturer records match the selected search and filters."}</td></tr>}
            </tbody>
          </table>
        </div>

        <div className="admin-pagination"><span>Page {total ? page + 1 : 0} of {Math.max(1, Math.ceil(total / pageSize))} · Showing up to {pageSize} records per page</span><div><Button variant="quiet" onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0 || isLoading}><ChevronLeft size={15} /> Previous</Button><Button variant="quiet" onClick={() => setPage(page + 1)} disabled={isLoading || (page + 1) * pageSize >= total}>Next <ChevronRight size={15} /></Button></div></div>
        <p className="approval-security-note">Lecturer contact details and all edit actions are served by Supabase functions that verify active administrator access.</p>
      </Card>
    </section>
  );
}
