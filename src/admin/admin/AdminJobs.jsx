import { useEffect, useMemo, useState } from "react";
import { Plus, Pencil, Trash2, Search } from "lucide-react";
import { jobsApi } from "./lib/adminApi";
import { Button, Confirm, EmptyState, Modal, Field, inputCls } from "./AdminUI";

const TYPES = ["Full-time", "Part-time", "Internship", "Contract"];
const DEPARTMENTS = ["Software", "Engineering","Management" ,"General"]; // suggestions only

const toLines = (arr) => (arr ?? []).join("\n");
const fromLines = (text) =>
  (text || "").split("\n").map((s) => s.trim()).filter(Boolean);

/* ============================================================
   FORM
   ============================================================ */
function JobForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    department: initial?.department ?? "",
    location: initial?.location ?? "Kolhapur",
    type: initial?.type ?? "Full-time",
    experience: initial?.experience ?? "",
    summary: initial?.summary ?? "",
    responsibilities: toLines(initial?.responsibilities),
    requirements: toLines(initial?.requirements),
    isActive: initial?.isActive ?? true,
    ...(initial?.id ? { id: initial.id } : {}),
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = "Title is required";
    if (!form.department.trim()) errs.department = "Department is required";
    if (!form.location.trim()) errs.location = "Location is required";
    if (!form.summary.trim()) errs.summary = "Summary is required";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await onSave({
        id: form.id,
        title: form.title.trim(),
        department: form.department.trim(),
        location: form.location.trim(),
        type: form.type,
        experience: form.experience.trim(),
        summary: form.summary.trim(),
        responsibilities: fromLines(form.responsibilities),
        requirements: fromLines(form.requirements),
        isActive: form.isActive,
      });
    } catch (err) {
      setErrors({ api: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <Field label="Job title" error={errors.title}>
        <input value={form.title} onChange={set("title")} className={inputCls} placeholder="e.g. Frontend Developer" />
      </Field>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Department" error={errors.department}>
          <input
            list="job-departments"
            value={form.department}
            onChange={set("department")}
            className={inputCls}
            placeholder="e.g. Software"
          />
          <datalist id="job-departments">
            {DEPARTMENTS.map((d) => <option key={d} value={d} />)}
          </datalist>
        </Field>
        <Field label="Location" error={errors.location}>
          <input value={form.location} onChange={set("location")} className={inputCls} />
        </Field>
        <Field label="Job type">
          <select value={form.type} onChange={set("type")} className={inputCls}>
            {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </Field>
        <Field label="Experience">
          <input value={form.experience} onChange={set("experience")} className={inputCls} placeholder="e.g. 1–3 years" />
        </Field>
      </div>

      <Field label="Short summary" error={errors.summary}>
        <textarea rows={2} value={form.summary} onChange={set("summary")} className={inputCls} />
      </Field>

      <Field label="What you'll do" hint="One item per line.">
        <textarea rows={5} value={form.responsibilities} onChange={set("responsibilities")} className={inputCls} />
      </Field>

      <Field label="What we look for" hint="One item per line.">
        <textarea rows={5} value={form.requirements} onChange={set("requirements")} className={inputCls} />
      </Field>

      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={form.isActive}
          onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
        />
        Show this opening on the Careers page
      </label>

      {errors.api && <p className="text-sm text-red-600">{errors.api}</p>}

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={saving}>Save job</Button>
      </div>
    </form>
  );
}

/* ============================================================
   LIST PAGE
   ============================================================ */
export default function AdminJobs() {
  const [items, setItems] = useState(null);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState(null); // null | {} (new) | job
  const [deleting, setDeleting] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try {
      setLoadError("");
      setItems(await jobsApi.list());
    } catch (err) {
      setLoadError(err.message);
      setItems([]);
    }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    const s = q.toLowerCase();
    return (items ?? []).filter(
      (j) =>
        (j.title ?? "").toLowerCase().includes(s) ||
        (j.department ?? "").toLowerCase().includes(s)
    );
  }, [items, q]);

  const save = async (job) => {
    await jobsApi.save(job); // errors bubble up to the form
    setEditing(null);
    load();
  };

  const remove = async () => {
    setBusy(true);
    setDeleteError("");
    try {
      await jobsApi.remove(deleting.id);
      setDeleting(null);
      load();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto h-full w-full max-w-5xl overflow-y-auto">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Job openings</h1>
        <Button onClick={() => setEditing({})}><Plus size={16} /> Add job</Button>
      </div>

      {loadError && (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          Failed to load jobs: {loadError}
        </p>
      )}

      <div className="relative mb-4">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by title or department..."
          className={`${inputCls} pl-9`}
        />
      </div>

      {items === null ? (
        <p className="text-sm text-slate-500">Loading...</p>
      ) : filtered.length === 0 ? (
        <EmptyState text={items.length ? "No jobs match your search." : "No job openings yet. Click “Add job” to create one."} />
      ) : (
        <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
          {filtered.map((j) => (
            <div key={j.id} className="flex items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">{j.title}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="rounded-full bg-blue-50 px-2 py-0.5 font-medium text-blue-700">{j.department}</span>
                  <span>{j.location}</span>
                  <span>· {j.type}</span>
                  {j.experience && <span>· {j.experience}</span>}
                  {j.isActive === false && (
                    <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-500">Hidden</span>
                  )}
                </p>
              </div>
              <button onClick={() => setEditing(j)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Edit"><Pencil size={16} /></button>
              <button
                onClick={() => { setDeleteError(""); setDeleting(j); }}
                className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                aria-label="Delete"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <Modal title={editing.id ? "Edit job" : "Add job"} onClose={() => setEditing(null)}>
          <JobForm initial={editing.id ? editing : null} onSave={save} onCancel={() => setEditing(null)} />
        </Modal>
      )}

      {deleting && (
        <Confirm
          message={`Delete “${deleting.title}”? This cannot be undone.${deleteError ? `\n\nError: ${deleteError}` : ""}`}
          loading={busy}
          onConfirm={remove}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}