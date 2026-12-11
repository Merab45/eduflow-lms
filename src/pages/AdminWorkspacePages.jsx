import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Eye,
  FileBarChart,
  FileDown,
  FileUp,
  GraduationCap,
  LoaderCircle,
  MailPlus,
  Pencil,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings2,
  ShieldCheck,
  Trash2,
  UsersRound,
  X,
} from "lucide-react";
import { Button, Card } from "../components/ui.jsx";
import { supabase } from "../lib/supabase.js";
import { downloadCsv } from "../lib/csv.js";
import AdminPasswordResetAction from "./AdminPasswordResetAction.jsx";

function PageHeading({ icon: Icon, label, title, description, onRefresh, isLoading }) {
  return (
    <div className="admin-page-title-row">
      <div>
        <span className="eyebrow-label"><Icon size={14} /> {label}</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      {onRefresh && (
        <Button variant="quiet" onClick={onRefresh} disabled={isLoading}>
          <RefreshCw size={15} className={isLoading ? "auth-spinner" : ""} /> Refresh
        </Button>
      )}
    </div>
  );
}

function useAdminRpc(rpcName, args = {}) {
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    if (!supabase) {
      setError("Supabase is not configured for this environment.");
      setIsLoading(false);
      return null;
    }
    setIsLoading(true);
    setError("");
    try {
      const result = await supabase.rpc(rpcName, args);
      if (result.error) throw result.error;
      setData(result.data);
      return result.data;
    } catch {
      setData(null);
      setError("This data could not be loaded. Confirm the administration migrations are applied and your account has active administrator access.");
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    if (!supabase) {
      setError("Supabase is not configured for this environment.");
      setIsLoading(false);
      return undefined;
    }
    supabase.rpc(rpcName, args).then(({ data: result, error: rpcError }) => {
      if (!active) return;
      if (rpcError) {
        setError("This data could not be loaded. Confirm the administration migrations are applied and your account has active administrator access.");
        setData(null);
      } else {
        setData(result);
        setError("");
      }
      setIsLoading(false);
    }).catch(() => {
      if (!active) return;
      setError("This data could not be loaded. Confirm the administration migrations are applied and your account has active administrator access.");
      setData(null);
      setIsLoading(false);
    });
    return () => { active = false; };
  // Each page supplies fixed RPC parameters; load is intentionally stable for its lifetime.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { data, setData, isLoading, setIsLoading, error, setError, load };
}

function AdminNotice({ error, notice }) {
  return (
    <>
      {error && <div className="form-notice admin-notice" role="alert"><CircleAlert size={16} />{error}</div>}
      {notice && <div className="form-notice admin-success-notice" role="status"><ShieldCheck size={16} />{notice}</div>}
    </>
  );
}

function SearchBox({ value, onChange, placeholder }) {
  return (
    <label className="admin-search-field">
      <Search size={16} />
      <input type="search" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
    </label>
  );
}

function StudentInviteAction({ row, onComplete }) {
  const [sending, setSending] = useState(false);
  const invite = async () => {
    if (!window.confirm(`Send a secure account invitation to ${row.first_name} ${row.last_name} at ${row.email}?`)) return;
    setSending(true);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke("admin-provision-student", {
        body: { studentId: row.student_id },
      });
      if (invokeError) {
        let message = "The student invitation service is not configured. Apply the migration and deploy the Edge Function.";
        try {
          const response = invokeError.context;
          const body = response instanceof Response ? await response.json() : null;
          if (body?.error) message = body.error;
        } catch { /* Use the actionable setup message. */ }
        onComplete(message, true);
      } else if (data?.error) {
        onComplete(data.error, true);
      } else {
        onComplete(`A secure account setup invitation was sent to ${row.email}. The student must use the link to set their password.`, false);
      }
    } catch {
      onComplete("The invitation service could not be reached. Try again or contact the system administrator.", true);
    } finally {
      setSending(false);
    }
  };
  if (row.auth_user_id) return null;
  return (
    <button type="button" className="table-text-action" onClick={invite} disabled={sending || row.is_demo || row.student_status !== "Active" || !row.email}>
      {sending ? <LoaderCircle className="auth-spinner" size={15} /> : <MailPlus size={15} />}
      {sending ? "Sending…" : "Invite"}
    </button>
  );
}

function dateLabel(value) {
  return value ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value)) : "—";
}

function parseCsvRows(source) {
  const rows = [];
  let row = [];
  let value = "";
  let quoted = false;
  const input = source.replace(/^\uFEFF/, "");

  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    if (quoted && character === '"' && input[index + 1] === '"') {
      value += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (!quoted && character === ",") {
      row.push(value);
      value = "";
    } else if (!quoted && (character === "\n" || character === "\r")) {
      if (character === "\r" && input[index + 1] === "\n") index += 1;
      row.push(value);
      if (row.some((cell) => cell.trim())) rows.push(row);
      row = [];
      value = "";
    } else {
      value += character;
    }
  }

  if (quoted) throw new Error("The CSV contains an unclosed quote. Fix the file and try again.");
  row.push(value);
  if (row.some((cell) => cell.trim())) rows.push(row);
  return rows;
}

export function AdminStudentsPage() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [department, setDepartment] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [page, setPage] = useState(0);
  const [rows, setRows] = useState([]);
  const [total, setTotal] = useState(0);
  const [options, setOptions] = useState({ student_departments: [], student_courses: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [editor, setEditor] = useState(null);
  const [viewing, setViewing] = useState(null);
  const pageSize = 25;

  const load = async () => {
    if (!supabase) {
      setError("Supabase is not configured for this environment.");
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const { data, error: rpcError } = await supabase.rpc("admin_list_students", {
        p_search: query.trim() || null,
        p_status: status || null,
        p_department: department || null,
        p_course: courseFilter || null,
        p_page_size: pageSize,
        p_page_offset: page * pageSize,
      });
      if (rpcError) throw rpcError;
      setRows(data ?? []);
      setTotal(Number(data?.[0]?.total_count ?? 0));
    } catch {
      setRows([]);
      setTotal(0);
      setError("Student records could not be loaded. Apply the student and lecturer management migration and confirm administrator access.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      load();
    }, 250);
    return () => window.clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, status, department, courseFilter, page]);

  useEffect(() => {
    let active = true;
    supabase?.rpc("admin_record_filter_options").then(({ data, error: rpcError }) => {
      if (active && !rpcError && data) setOptions(data);
    });
    return () => { active = false; };
  }, []);

  const updateFilter = (setter) => (value) => { setter(value); setPage(0); };
  const saveStudent = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    try {
      if (!supabase) throw new Error("Supabase is not configured.");
      const { error: rpcError } = await supabase.rpc("admin_save_student", {
        p_student_id: editor.student_id ?? null,
        p_admission_number: editor.admission_number,
        p_first_name: editor.first_name,
        p_last_name: editor.last_name,
        p_email: editor.email,
        p_phone: editor.phone,
        p_gender: editor.gender,
        p_course_enrolled: editor.course_enrolled,
        p_department: editor.department,
        p_academic_year: editor.academic_year,
        p_registration_date: editor.registration_date,
        p_student_status: editor.student_status,
      });
      if (rpcError) throw rpcError;
      setEditor(null);
      setNotice("Student record saved to Supabase.");
      await load();
    } catch (saveError) {
      setError(`Student record could not be saved: ${saveError?.message || "request failed"}`);
    } finally {
      setSaving(false);
    }
  };

  const deleteStudent = async (row) => {
    if (!window.confirm(`Delete ${row.first_name} ${row.last_name} (${row.admission_number})? This removes the database record.`)) return;
    try {
      if (!supabase) throw new Error("Supabase is not configured.");
      const { error: rpcError } = await supabase.rpc("admin_delete_student", { p_student_id: row.student_id });
      if (rpcError) throw rpcError;
      setNotice("Student record deleted from Supabase.");
      await load();
    } catch (deleteError) {
      setError(`Student record could not be deleted: ${deleteError?.message || "request failed"}`);
    }
  };

  const exportStudents = async () => {
    if (!supabase || isExporting) return;
    setIsExporting(true);
    setError("");
    try {
      const records = [];
      let offset = 0;
      let recordCount = Number(total);
      do {
        const { data, error: rpcError } = await supabase.rpc("admin_list_students", {
          p_search: search.trim() || null,
          p_status: status || null,
          p_department: department || null,
          p_course: courseFilter || null,
          p_page_size: 100,
          p_page_offset: offset,
        });
        if (rpcError) throw rpcError;
        const batch = data ?? [];
        records.push(...batch);
        recordCount = Number(batch[0]?.total_count ?? 0);
        offset += batch.length;
        if (batch.length === 0) break;
      } while (records.length < recordCount);
      downloadCsv("lakeview-students.csv", [
        ["Student ID", "student_id"],
        ["Admission number", "admission_number"],
        ["First name", "first_name"],
        ["Last name", "last_name"],
        ["Email", "email"],
        ["Phone", "phone"],
        ["Gender", "gender"],
        ["Course", "course_enrolled"],
        ["Department", "department"],
        ["Academic year", "academic_year"],
        ["Registration date", "registration_date"],
        ["Status", "student_status"],
      ], records);
      setNotice(`${records.length} student record${records.length === 1 ? "" : "s"} exported from Supabase.`);
    } catch {
      setError("Student records could not be exported. Confirm the administrator session and database connection.");
    } finally {
      setIsExporting(false);
    }
  };

  const importStudents = async (event) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || !supabase || isImporting) return;
    setIsImporting(true);
    setError("");
    setNotice("");
    try {
      const rowsFromFile = parseCsvRows(await file.text());
      if (rowsFromFile.length < 2) throw new Error("The selected CSV has no student rows.");
      const headers = rowsFromFile[0].map((value) => value.trim().toLowerCase().replaceAll(" ", "_"));
      const required = ["admission_number", "first_name", "last_name", "email", "course_enrolled", "department", "registration_date", "student_status"];
      const missing = required.filter((header) => !headers.includes(header));
      if (missing.length) throw new Error(`Missing columns: ${missing.join(", ")}. Download the CSV template and try again.`);
      const importedRows = rowsFromFile.slice(1).map((values) => Object.fromEntries(headers.map((header, index) => [header, values[index]?.trim() ?? ""])));
      let imported = 0;
      let failed = 0;
      for (let start = 0; start < importedRows.length; start += 5) {
        const results = await Promise.all(importedRows.slice(start, start + 5).map(async (row) => {
          try {
            return await supabase.rpc("admin_save_student", {
              p_student_id: null,
              p_admission_number: row.admission_number,
              p_first_name: row.first_name,
              p_last_name: row.last_name,
              p_email: row.email,
              p_phone: row.phone || null,
              p_gender: row.gender || "Prefer not to say",
              p_course_enrolled: row.course_enrolled,
              p_department: row.department,
              p_academic_year: row.academic_year || "Year 1",
              p_registration_date: row.registration_date,
              p_student_status: row.student_status || "Active",
            });
          } catch {
            return { error: new Error("Student save request failed.") };
          }
        }));
        results.forEach(({ error: rpcError }) => {
          if (rpcError) failed += 1;
          else imported += 1;
        });
      }
      await load();
      if (failed) {
        setNotice(`${imported} student${imported === 1 ? "" : "s"} imported; ${failed} row${failed === 1 ? " needs" : "s need"} review. Duplicate admission numbers or invalid values are not inserted.`);
      } else {
        setNotice(`${imported} student record${imported === 1 ? "" : "s"} imported into Supabase.`);
      }
    } catch (importError) {
      setError(importError.message || "The selected CSV could not be imported.");
    } finally {
      setIsImporting(false);
    }
  };

  const downloadStudentTemplate = () => downloadCsv("student-import-template.csv", [
    ["admission_number", "admission_number"],
    ["first_name", "first_name"],
    ["last_name", "last_name"],
    ["email", "email"],
    ["phone", "phone"],
    ["gender", "gender"],
    ["course_enrolled", "course_enrolled"],
    ["department", "department"],
    ["academic_year", "academic_year"],
    ["registration_date", "registration_date"],
    ["student_status", "student_status"],
  ], []);

  const openEditor = (row = null) => setEditor(row ? { ...row } : {
    student_id: null, admission_number: "", first_name: "", last_name: "", email: "",
    phone: "", gender: "Prefer not to say", course_enrolled: "", department: "",
    academic_year: "Year 1", registration_date: new Date().toISOString().slice(0, 10),
    student_status: "Active",
  });

  return (
    <section className="admin-page-content">
      <PageHeading icon={GraduationCap} label="STUDENT DIRECTORY" title="Students" description="Manage persistent student records for the College." onRefresh={load} isLoading={isLoading} />
      <AdminNotice error={error} notice={notice} />
      <div className="approval-security-note admin-demo-note" role="note">Seeded entries are fictional directory records and are not login accounts. Replace the reserved .invalid contacts with College-verified details before operational use.</div>
      <Card className="approval-list-card">
        <div className="approval-list-header">
          <div><h2><UsersRound size={17} /> Student records</h2><p>{isLoading ? "Loading student records…" : `${total} student${total === 1 ? "" : "s"} in the filtered results`}</p></div>
          <div className="admin-page-actions"><SearchBox value={search} onChange={updateFilter(setSearch)} placeholder="Search name, email or admission number" /><label className="button button-secondary admin-csv-upload"><FileUp size={16} /> {isImporting ? "Importing…" : "Import CSV"}<input type="file" accept=".csv,text/csv" onChange={importStudents} disabled={isImporting} aria-label="Import student records from CSV" /></label><Button variant="quiet" onClick={downloadStudentTemplate}><FileDown size={16} /> Template</Button><Button variant="quiet" onClick={exportStudents} disabled={isExporting || isLoading}><FileDown size={16} /> {isExporting ? "Exporting…" : "Export CSV"}</Button><Button onClick={() => openEditor()}><Plus size={16} /> Add student</Button></div>
        </div>
        <div className="admin-directory-filters">
          <label className="admin-filter-field">Status<select value={status} onChange={(e) => updateFilter(setStatus)(e.target.value)}><option value="">All statuses</option><option>Active</option><option>Inactive</option><option>Graduated</option></select></label>
          <label className="admin-filter-field">Department<select value={department} onChange={(e) => updateFilter(setDepartment)(e.target.value)}><option value="">All departments</option>{options.student_departments.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="admin-filter-field">Course<select value={courseFilter} onChange={(e) => updateFilter(setCourseFilter)(e.target.value)}><option value="">All courses</option>{options.student_courses.map((item) => <option key={item}>{item}</option>)}</select></label>
        </div>
        {editor && <form className="admin-edit-form" onSubmit={saveStudent}>
          <div className="admin-form-heading"><div><b>{editor.student_id ? "Edit student record" : "Add student record"}</b><small>Changes are written to the Supabase students table.</small></div><button type="button" className="icon-button" aria-label="Close student form" onClick={() => setEditor(null)}><X size={16} /></button></div>
          <div className="admin-form-grid">
            <label>First name<input required maxLength="80" value={editor.first_name} onChange={(e) => setEditor({ ...editor, first_name: e.target.value })} /></label>
            <label>Last name<input required maxLength="80" value={editor.last_name} onChange={(e) => setEditor({ ...editor, last_name: e.target.value })} /></label>
            <label>Admission number<input required maxLength="60" value={editor.admission_number} onChange={(e) => setEditor({ ...editor, admission_number: e.target.value })} /></label>
            <label>Email<input required type="email" value={editor.email} onChange={(e) => setEditor({ ...editor, email: e.target.value })} /></label>
            <label>Phone<input required value={editor.phone} onChange={(e) => setEditor({ ...editor, phone: e.target.value })} /></label>
            <label>Gender<select value={editor.gender} onChange={(e) => setEditor({ ...editor, gender: e.target.value })}><option>Female</option><option>Male</option><option>Other</option><option>Prefer not to say</option></select></label>
            <label>Course<input required value={editor.course_enrolled} onChange={(e) => setEditor({ ...editor, course_enrolled: e.target.value })} /></label>
            <label>Department<input required value={editor.department} onChange={(e) => setEditor({ ...editor, department: e.target.value })} /></label>
            <label>Academic year<input required value={editor.academic_year} onChange={(e) => setEditor({ ...editor, academic_year: e.target.value })} /></label>
            <label>Registration date<input required type="date" value={editor.registration_date} onChange={(e) => setEditor({ ...editor, registration_date: e.target.value })} /></label>
            <label>Status<select value={editor.student_status} onChange={(e) => setEditor({ ...editor, student_status: e.target.value })}><option>Active</option><option>Inactive</option><option>Graduated</option></select></label>
          </div>
          <Button type="submit" disabled={saving}>{saving ? <LoaderCircle className="auth-spinner" size={16} /> : <Save size={16} />} Save student</Button>
        </form>}
        {viewing && <div className="admin-edit-form"><div className="admin-form-heading"><div><b>{viewing.first_name} {viewing.last_name}</b><small>Student profile · {viewing.admission_number}</small></div><button type="button" className="icon-button" aria-label="Close student details" onClick={() => setViewing(null)}><X size={16} /></button></div><p>{viewing.email} · {viewing.phone}</p><p>{viewing.course_enrolled} · {viewing.department} · {viewing.academic_year}</p><p>{viewing.gender} · {viewing.student_status} · Registered {dateLabel(viewing.registration_date)}</p></div>}
        <div className="table-wrap approval-table-wrap"><table className="approval-table admin-students-table">
          <thead><tr><th>Student</th><th>Admission number</th><th>Course</th><th>Department</th><th>Email</th><th>Directory status</th><th>Account status</th><th>Password Management</th><th>Registered</th><th>Actions</th></tr></thead>
          <tbody>
            {rows.map((row) => <tr key={row.student_id}><td><span className="approval-applicant-name">{row.first_name} {row.last_name}</span><span className="approval-email">{row.academic_year}</span></td><td>{row.admission_number}</td><td>{row.course_enrolled}</td><td>{row.department}</td><td>{row.email}</td><td><span className={`account-status-pill ${row.student_status.toLowerCase()}`}>{row.student_status}</span></td><td>{row.account_activation_status || "No portal account"}</td><td><AdminPasswordResetAction recordType="student" recordId={row.student_id} displayName={`${row.first_name} ${row.last_name}`} email={row.email} authUserId={row.auth_user_id} accountStatus={row.account_activation_status} status={row.password_reset_status} requestedAt={row.last_password_reset_request} onComplete={(message, failed = false) => { (failed ? setError : setNotice)(message); if (!failed) load(); }} /><StudentInviteAction row={row} onComplete={(message, failed = false) => { (failed ? setError : setNotice)(message); if (!failed) load(); }} /></td><td>{dateLabel(row.registration_date)}</td><td><div className="admin-row-actions"><button className="table-text-action" onClick={() => setViewing(row)} aria-label={`View ${row.first_name} ${row.last_name}`}><Eye size={15} /> View</button><button className="table-text-action" onClick={() => openEditor(row)} aria-label={`Edit ${row.first_name} ${row.last_name}`}><Pencil size={15} /> Edit</button><button className="table-text-action danger" onClick={() => deleteStudent(row)} aria-label={`Delete ${row.first_name} ${row.last_name}`}><Trash2 size={15} /> Delete</button></div></td></tr>)}
            {!isLoading && !rows.length && <tr><td className="approval-empty-cell" colSpan="10">{error ? "Student records are unavailable." : "No student records match the selected search and filters."}</td></tr>}
          </tbody>
        </table></div>
        <div className="admin-pagination"><span>Page {total ? page + 1 : 0} of {Math.max(1, Math.ceil(total / pageSize))} · Showing up to {pageSize} records per page</span><div><Button variant="quiet" onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0 || isLoading}><ChevronLeft size={15} /> Previous</Button><Button variant="quiet" onClick={() => setPage(page + 1)} disabled={isLoading || (page + 1) * pageSize >= total}>Next <ChevronRight size={15} /></Button></div></div>
        <p className="approval-security-note">Student contact details and all edit actions are served by Supabase functions that verify active administrator access.</p>
      </Card>
    </section>
  );
}

const blankCourse = { name: "", course_code: "", department: "", level: "", duration: "", entry_requirements: "", description: "", examining_body: "", study_mode: "", intake: "", published: false, verification_status: "approved" };

export function AdminCoursesPage() {
  const state = useAdminRpc("admin_list_courses", { p_search: null });
  const counts = useAdminRpc("admin_get_course_counts");
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [verificationFilter, setVerificationFilter] = useState("");
  const [course, setCourse] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const rows = state.data ?? [];
  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return rows.filter((row) => (!needle || [row.name, row.course_code, row.department, row.level].some((value) => String(value ?? "").toLowerCase().includes(needle)))
      && (!departmentFilter || row.department === departmentFilter)
      && (!levelFilter || row.level === levelFilter)
      && (!verificationFilter || row.verification_status === verificationFilter));
  }, [rows, search, departmentFilter, levelFilter, verificationFilter]);
  const departments = [...new Set(rows.map((row) => row.department).filter(Boolean))].sort();
  const levels = [...new Set(rows.map((row) => row.level).filter(Boolean))].sort();

  const saveCourse = async (event) => {
    event.preventDefault();
    if (!supabase) {
      state.setError("Supabase is not configured, so this course cannot be saved.");
      return;
    }
    setSaving(true);
    setNotice("");
    state.setError("");
    let error;
    try {
      ({ error } = await supabase.rpc("admin_save_course", {
        p_course_id: course.id ?? null,
        p_name: course.name,
        p_course_code: course.course_code,
        p_department: course.department,
        p_level: course.level,
        p_duration: course.duration,
        p_entry_requirements: course.entry_requirements,
        p_description: course.description,
        p_published: Boolean(course.published && course.verification_status === "approved"),
        p_examining_body: course.examining_body,
        p_study_mode: course.study_mode,
        p_intake: course.intake,
      }));
    } catch {
      error = new Error("Course save request failed.");
    }
    if (error) {
      state.setError("Supabase could not save this course. Check the fields and confirm the catalogue management migration is applied.");
    } else {
      setCourse(null);
      setNotice("Course details were saved in Supabase.");
      await state.load();
      await counts.load();
    }
    setSaving(false);
  };

  const reviewCourse = async (row, approved) => {
    const action = approved ? "approve" : "reject";
    if (!window.confirm(`${action === "approve" ? "Approve" : "Reject"} ${row.name} from ${row.source_institution}? ${approved ? "It will remain unpublished until you publish it." : "It will be hidden from the public catalogue."}`)) return;
    try {
      if (!supabase) throw new Error("Supabase is not configured.");
      const { error } = await supabase.rpc("admin_review_course", { p_course_id: row.course_id, p_approved: approved });
      if (error) throw error;
      setNotice(`Course ${action}d. ${approved ? "It is still unpublished." : "It is now hidden."}`);
      await state.load();
      await counts.load();
    } catch {
      state.setError(`Course could not be ${action}d. Confirm the latest course management migration is applied and try again.`);
    }
  };

  const togglePublication = async (row) => {
    try {
      if (!supabase) throw new Error("Supabase is not configured.");
      const { error } = await supabase.rpc("admin_set_course_published", { p_course_id: row.course_id, p_published: !row.published });
      if (error) throw error;
      setNotice(row.published ? "Course unpublished." : "Approved course published.");
      await state.load();
      await counts.load();
    } catch {
      state.setError("Publication status could not be changed. Only an approved course can be published; check the connection and try again.");
    }
  };

  const deleteCourse = async (row) => {
    if (!window.confirm(`Permanently delete ${row.name} (${row.course_code || "no code"}) from the course catalogue?`)) return;
    try {
      if (!supabase) throw new Error("Supabase is not configured.");
      const { error } = await supabase.rpc("admin_delete_course", { p_course_id: row.course_id });
      if (error) throw error;
      setNotice("Course deleted from Supabase.");
      await state.load();
      await counts.load();
    } catch {
      state.setError("Course could not be deleted. Check the connection and administrator access, then try again.");
    }
  };

  const exportCourses = () => {
    const columns = ["name", "course_code", "department", "level", "entry_requirements", "duration", "examining_body", "study_mode", "intake", "source_institution", "verification_status", "published"];
    const csvCell = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const csv = [columns.join(","), ...visible.map((row) => columns.map((column) => csvCell(row[column])).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "lakeview-course-catalogue.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="admin-page-content">
      <PageHeading icon={BookOpen} label="PROGRAMME CATALOGUE" title="Courses" description="Review source catalogue records, verify Lakeview programmes, and control publication." onRefresh={() => { state.load(); counts.load(); }} isLoading={state.isLoading} />
      <AdminNotice error={state.error} notice={notice} />
      <Card className="approval-list-card">
        <div className="admin-course-counts">{[["Total", counts.data?.total], ["Pending verification", counts.data?.pending], ["Approved", counts.data?.approved], ["Published", counts.data?.published]].map(([label, value]) => <div key={label}><span>{label}</span><strong>{value ?? "—"}</strong></div>)}</div>
        <div className="approval-list-header"><div><h2><BookOpen size={17} /> Course records</h2><p>{state.isLoading ? "Loading courses…" : `${visible.length} course${visible.length === 1 ? "" : "s"} shown`}</p></div><div className="admin-page-actions"><SearchBox value={search} onChange={setSearch} placeholder="Search name, code or department" /><Button variant="quiet" onClick={exportCourses}><FileDown size={16} /> Export CSV</Button><Button onClick={() => setCourse({ ...blankCourse })}><Plus size={16} /> Add course</Button></div></div>
        <div className="admin-directory-filters">
          <label className="admin-filter-field">Department<select value={departmentFilter} onChange={(event) => setDepartmentFilter(event.target.value)}><option value="">All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="admin-filter-field">Qualification level<select value={levelFilter} onChange={(event) => setLevelFilter(event.target.value)}><option value="">All levels</option>{levels.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="admin-filter-field">Verification<select value={verificationFilter} onChange={(event) => setVerificationFilter(event.target.value)}><option value="">All records</option><option value="pending">Pending verification</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select></label>
        </div>
        {course && <form className="admin-edit-form" onSubmit={saveCourse}>
          <div className="admin-form-heading"><div><b>{course.id ? "Edit course" : "Add a course"}</b><small>Only publish College-verified programme details.</small></div><button type="button" className="icon-button" aria-label="Close course form" onClick={() => setCourse(null)}><X size={16} /></button></div>
          <div className="admin-form-grid">
            <label>Course name<input required maxLength="180" value={course.name} onChange={(e) => setCourse({ ...course, name: e.target.value })} /></label>
            <label>Course code<input maxLength="80" value={course.course_code} onChange={(e) => setCourse({ ...course, course_code: e.target.value })} /></label>
            <label>Department<input required maxLength="120" value={course.department} onChange={(e) => setCourse({ ...course, department: e.target.value })} /></label>
            <label>Level<input required maxLength="80" value={course.level} onChange={(e) => setCourse({ ...course, level: e.target.value })} placeholder="e.g. Diploma" /></label>
            <label>Duration<input maxLength="80" value={course.duration ?? ""} onChange={(e) => setCourse({ ...course, duration: e.target.value })} /></label>
            <label>Entry requirements<input value={course.entry_requirements ?? ""} onChange={(e) => setCourse({ ...course, entry_requirements: e.target.value })} /></label>
            <label>Examining body<input value={course.examining_body ?? ""} onChange={(e) => setCourse({ ...course, examining_body: e.target.value })} /></label>
            <label>Study mode<input value={course.study_mode ?? ""} onChange={(e) => setCourse({ ...course, study_mode: e.target.value })} placeholder="Leave blank if unconfirmed" /></label>
            <label>Intake<input value={course.intake ?? ""} onChange={(e) => setCourse({ ...course, intake: e.target.value })} placeholder="Leave blank if unconfirmed" /></label>
            <label className="admin-form-wide">Public description<textarea rows="3" value={course.description ?? ""} onChange={(e) => setCourse({ ...course, description: e.target.value })} /></label>
            <label className="admin-form-check"><input type="checkbox" checked={course.published} disabled={Boolean(course.source_institution && course.verification_status !== "approved")} onChange={(e) => setCourse({ ...course, published: e.target.checked })} /> {course.source_institution && course.verification_status !== "approved" ? "Approve the source record before publication" : "Publish in the public catalogue"}</label>
          </div>
          <Button type="submit" disabled={saving}>{saving ? <LoaderCircle className="auth-spinner" size={16} /> : <Save size={16} />} Save course</Button>
        </form>}
        <div className="table-wrap approval-table-wrap"><table className="approval-table"><thead><tr><th>Course</th><th>Department</th><th>Level</th><th>Duration</th><th>Exam body</th><th>Source</th><th>Verification</th><th>Publication</th><th>Actions</th></tr></thead><tbody>
          {visible.map((row) => <tr key={row.course_id}><td><span className="approval-applicant-name">{row.name}</span><span className="approval-email">{row.course_code || "No course code"}</span></td><td>{row.department}</td><td>{row.level}</td><td>{row.duration || "—"}</td><td>{row.examining_body || "—"}</td><td>{row.source_institution ? <a href={row.source_url} target="_blank" rel="noreferrer">{row.source_institution}</a> : "Lakeview Crest"}</td><td><span className={`account-status-pill ${row.verification_status === "approved" ? "active" : row.verification_status === "rejected" ? "suspended" : "pending"}`}>{row.verification_status || "approved"}</span></td><td>{row.published ? "Published" : "Unpublished"}</td><td><div className="admin-row-actions"><button className="table-text-action" onClick={() => setCourse({ ...row, id: row.course_id })}><Pencil size={14} /> Edit</button>{row.source_institution && row.verification_status !== "approved" && <><button className="table-text-action" onClick={() => reviewCourse(row, true)}><Check size={14} /> Approve</button><button className="table-text-action danger" onClick={() => reviewCourse(row, false)}><X size={14} /> Reject</button></>}{row.verification_status === "approved" && <button className="table-text-action" onClick={() => togglePublication(row)}>{row.published ? "Unpublish" : "Publish"}</button>}<button className="table-text-action danger" onClick={() => deleteCourse(row)}><Trash2 size={14} /> Delete</button></div></td></tr>)}
          {!state.isLoading && !visible.length && <tr><td className="approval-empty-cell" colSpan="9">{state.error ? "Course records are unavailable until the catalogue management migration is applied." : rows.length ? "No courses match these filters." : "No course records yet. Apply the catalogue migration to import pending source records."}</td></tr>}
        </tbody></table></div>
      </Card>
    </section>
  );
}

export function AdminDepartmentsPage() {
  const state = useAdminRpc("admin_list_departments");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const addDepartment = async (event) => {
    event.preventDefault();
    if (!supabase) {
      state.setError("Supabase is not configured, so this department cannot be saved.");
      return;
    }
    setSaving(true);
    setNotice("");
    state.setError("");
    let error;
    try {
      if (editing) {
        ({ error } = await supabase.rpc("admin_update_department", {
          p_department_id: editing.department_id,
          p_name: name,
          p_code: code,
        }));
      } else {
        ({ error } = await supabase.rpc("admin_save_department", { p_name: name, p_code: code }));
      }
    } catch {
      error = new Error("Department save request failed.");
    }
    if (error) state.setError("Supabase could not save this department. Check that the administration migration is applied and the name or code is unique.");
    else {
      setName("");
      setCode("");
      setNotice(editing ? "Department and linked academic directory records were updated in Supabase." : "Department was saved in Supabase.");
      setEditing(null);
      await state.load();
    }
    setSaving(false);
  };

  return (
    <section className="admin-page-content">
      <PageHeading icon={Building2} label="ACADEMIC STRUCTURE" title="Departments" description="Maintain the College department directory used to organise its course catalogue." onRefresh={state.load} isLoading={state.isLoading} />
      <AdminNotice error={state.error} notice={notice} />
      <div className="admin-departments-layout">
        <Card className="approval-list-card"><div className="approval-list-header"><div><h2><Building2 size={17} /> Department directory</h2><p>{state.isLoading ? "Loading departments…" : `${(state.data ?? []).length} department${(state.data ?? []).length === 1 ? "" : "s"}`}</p></div></div>
          <div className="table-wrap approval-table-wrap"><table className="approval-table"><thead><tr><th>Department</th><th>Code</th><th>Added</th><th>Actions</th></tr></thead><tbody>{(state.data ?? []).map((row) => <tr key={row.department_id}><td>{row.name}</td><td>{row.code || "—"}</td><td>{dateLabel(row.created_at)}</td><td><button className="table-text-action" type="button" onClick={() => { setEditing(row); setName(row.name); setCode(row.code || ""); }}><Pencil size={14} /> Edit</button></td></tr>)}{!state.isLoading && !(state.data ?? []).length && <tr><td className="approval-empty-cell" colSpan="4">{state.error ? "Department records are unavailable." : "No departments added yet."}</td></tr>}</tbody></table></div>
        </Card>
        <Card className="admin-add-card"><span className="quick-access-icon">{editing ? <Pencil size={18} /> : <Plus size={18} />}</span><h2>{editing ? "Edit department" : "Add a department"}</h2><p>{editing ? "Department renames are applied to linked student, lecturer and course records in the same database operation." : "Use the College’s official name and optional short code."}</p><form className="admin-add-form" onSubmit={addDepartment}><label>Department name<input required maxLength="120" value={name} onChange={(e) => setName(e.target.value)} /></label><label>Department code<input maxLength="24" value={code} onChange={(e) => setCode(e.target.value)} /></label><div className="admin-page-actions"><Button type="submit" disabled={saving}>{saving ? <LoaderCircle className="auth-spinner" size={16} /> : editing ? <Save size={16} /> : <Plus size={16} />} {editing ? "Save changes" : "Add department"}</Button>{editing && <Button type="button" variant="quiet" onClick={() => { setEditing(null); setName(""); setCode(""); }}>Cancel</Button>}</div></form></Card>
      </div>
    </section>
  );
}

export function AdminReportsPage() {
  const state = useAdminRpc("admin_get_overview");
  const data = state.data ?? {};
  const metrics = [
    ["Students", data.total_students],
    ["Lecturers", data.total_lecturers],
    ["Courses", data.total_courses],
    ["Departments", data.total_departments],
    ["Pending student approvals", data.pending_student_approvals],
    ["Pending lecturer approvals", data.pending_lecturer_approvals],
  ];
  const reportRows = metrics.map(([label, value]) => ({ label, value: value ?? "" }));
  const maxReportValue = Math.max(1, ...metrics.map(([, value]) => Number(value ?? 0)));

  return (
    <section className="admin-page-content">
      <div className="admin-page-title-row">
        <div>
          <span className="eyebrow-label"><FileBarChart size={14} /> COLLEGE REPORTS</span>
          <h1>Reports</h1>
          <p>Live account and approval totals available from the College records.</p>
        </div>
        <div className="admin-page-actions">
          <Button variant="quiet" onClick={() => downloadCsv("lakeview-overview-report.csv", [["Metric", "label"], ["Live count", "value"]], reportRows)} disabled={state.isLoading || !state.data}>
            <FileDown size={16} /> Export CSV
          </Button>
          <Button variant="quiet" onClick={state.load} disabled={state.isLoading}>
            <RefreshCw size={15} className={state.isLoading ? "auth-spinner" : ""} /> Refresh
          </Button>
        </div>
      </div>
      <AdminNotice error={state.error} />
      <div className="metric-grid admin-report-grid">{metrics.map(([label, value]) => <Card className="metric-card admin-report-metric" key={label}><span className="placeholder-value">{state.isLoading ? "…" : value ?? "—"}</span><b>{label}</b><small>Live count from the Supabase administration overview.</small></Card>)}</div>
      <Card className="admin-report-chart">
        <div className="admin-chart-heading">
          <div><span className="eyebrow-label">LIVE METRICS</span><h3>Current account and catalogue totals</h3><p>Bars compare actual counts in the returned report. They are not historical trends.</p></div>
        </div>
        {state.error ? <div className="admin-chart-empty">Reports are unavailable until the verified administrator overview is connected.</div> : <div className="admin-chart-rows">{metrics.map(([label, value]) => <div className="admin-chart-row" key={label}><span>{label}</span><div className="admin-chart-track" aria-hidden="true"><i style={{ width: `${(Number(value ?? 0) / maxReportValue) * 100}%` }} /></div><strong>{state.isLoading ? "…" : Number(value ?? 0).toLocaleString()}</strong></div>)}</div>}
      </Card>
      <Card className="approval-list-card admin-report-note"><h2>Report coverage</h2><p>Current reports cover active student and lecturer profiles and pending approvals. Course reporting, attendance, exams, assignments, and academic results will appear when those data sources are connected.</p></Card>
    </section>
  );
}

export function AdminSettingsPage({ profile }) {
  return (
    <section className="admin-page-content">
      <PageHeading icon={Settings2} label="ADMINISTRATION SETTINGS" title="Settings" description="Review the verified administrator account and current platform configuration." />
      <div className="admin-settings-grid">
        <Card className="admin-settings-card"><span className="quick-access-icon"><ShieldCheck size={19} /></span><h2>Administrator account</h2><dl><div><dt>Name</dt><dd>{profile?.full_name || "Name not set"}</dd></div><div><dt>Role</dt><dd>Administrator</dd></div><div><dt>Account status</dt><dd>{profile?.account_status || "Unavailable"}</dd></div><div><dt>Profile data</dt><dd>Read from your authenticated Supabase profile</dd></div></dl></Card>
        <Card className="admin-settings-card"><span className="quick-access-icon"><Building2 size={19} /></span><h2>Institution setup</h2><p>Institution branding, contact details, terms, and notification preferences have no connected settings record yet. They are not editable here and no changes are being saved.</p><span className="account-status-pill pending">Not configured</span></Card>
      </div>
    </section>
  );
}
