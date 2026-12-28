import { useEffect, useMemo, useState } from "react";
import { jobsApi } from "../admin/admin/lib/adminApi";
import heroimg from "../../src/assets/c1.png";

/* ------------------------------------------------------------------ */
/*  Config                                                             */
/* ------------------------------------------------------------------ */

const API_BASE_URL = "https://staging.infraplan.co.in";

/**
 * General / speculative application endpoint (no specific job).
 * ⚠️ Change this to match your backend route if it is different.
 *
 * Sent as multipart/form-data with the same field names as a normal job
 * application (FullName, Email, Phone, TotalExperience, CurrentLocation,
 * CurrentCtc, ExpectedCtc, Comments, Resume) plus:
 *   - ApplicationType: Internship | Full-time | Part-time / Contract | General / Future opportunities
 *   - Position: role / area of interest (optional text)
 */
const GENERAL_APPLY_ENDPOINT = `${API_BASE_URL}/api/careers/apply`;

const INTEREST_OPTIONS = [
  "Internship",
  "Full-time",
  "Part-time / Contract",
  "General / Future opportunities",
];

/* ------------------------------------------------------------------ */
/*  Icons & small UI                                                   */
/* ------------------------------------------------------------------ */

const Arrow = ({ className = "" }) => (
  <svg
    className={`h-4 w-4 ${className}`}
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M4 10h12M11 5l5 5-5 5" />
  </svg>
);

const Chevron = ({ open }) => (
  <svg
    className={`h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
      open ? "rotate-180" : ""
    }`}
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M5 8l5 5 5-5" />
  </svg>
);

const Tag = ({ children }) => (
  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">
    {children}
  </span>
);

/* ------------------------------------------------------------------ */
/*  Application Modal (job-specific OR general resume submission)      */
/* ------------------------------------------------------------------ */

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100/70";

const labelClass = "mb-1.5 block text-sm font-medium text-slate-700";

function ApplicationModal({ job, onClose }) {
  const isGeneral = !job;

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    experience: "",
    currentLocation: "",
    currentCTC: "",
    expectedCTC: "",
    interest: "General / Future opportunities",
    position: "",
    message: "",
  });
  const [resume, setResume] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  // Lock background scroll while the modal is open
  useEffect(() => {
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleFile = (e) => {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    setResume(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!resume) {
      setError("Please upload your resume before submitting.");
      return;
    }

    setSubmitting(true);

    try {
      const data = new FormData();

      // Only job-specific applications send the job id
      if (job) data.append("id", job.id);

      data.append("FullName", form.name.trim());
      data.append("Email", form.email.trim());
      data.append("Phone", form.phone.trim());
      data.append("TotalExperience", form.experience.trim());
      data.append("CurrentLocation", form.currentLocation.trim());
    if (!isGeneral) {
        data.append("CurrentCtc", form.currentCTC.trim());
        data.append("ExpectedCtc", form.expectedCTC.trim());
      }
      data.append("Comments", form.message.trim());
      data.append("Resume", resume);

      // Extra fields for general applications
      if (isGeneral) {
        data.append("ApplicationType", form.interest);
        if (form.position.trim()) {
          data.append("Position", form.position.trim());
        }
      }

      const url = job
        ? `${API_BASE_URL}/api/careers/jobs/${encodeURIComponent(job.id)}/apply`
        : GENERAL_APPLY_ENDPOINT;

      const response = await fetch(url, {
        method: "POST",
        body: data,
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.message ||
            result?.title ||
            "Failed to submit application. Please try again."
        );
      }

      console.log("Application submitted successfully:", result);

      setSubmitted(true);
    } catch (err) {
      console.error("Application submission error:", err);
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const firstName = form.name ? form.name.split(" ")[0] : "";

  return (
    <div
      className="fixed inset-0 z-[9999] overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Centering wrapper */}
      <div className="flex min-h-full items-center justify-center p-3 sm:p-4">
        {/* Modal Panel */}
        <div className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          {/* Header */}
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                {isGeneral ? "General application" : "Apply for"}
              </p>
              <h3
                id="apply-modal-title"
                className="mt-0.5 text-lg font-semibold text-slate-900"
              >
                {isGeneral ? "Submit your resume" : job.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M6 6l8 8M14 6l-8 8" />
              </svg>
            </button>
          </div>

          {/* Body (Scrollable) */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
            {submitted ? (
              <div className="flex flex-col items-center py-8 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100">
                  <svg
                    className="h-7 w-7 text-emerald-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h4 className="mt-4 text-lg font-semibold text-slate-900">
                  {isGeneral ? "Resume received" : "Application received"}
                </h4>
                <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-500">
                  {isGeneral ? (
                    <>
                      Thanks{firstName ? `, ${firstName}` : ""}! We've received
                      your resume and will reach out when a suitable role or
                      internship opens up.
                    </>
                  ) : (
                    <>
                      Thanks{firstName ? `, ${firstName}` : ""}! We've received
                      your application for <strong>{job.title}</strong> and
                      will get back to you soon.
                    </>
                  )}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className={labelClass}>
                    Full name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className={inputClass}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="email" className={labelClass}>
                      Email <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="phone" className={labelClass}>
                      Mobile number <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      required
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="+91 98765 43210"
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* General-application-only fields */}
                {isGeneral && (
                  <div className="grid gap-4 sm:grid-cols-2">

                          {!isGeneral && (
                    <div>
                      <label htmlFor="interest" className={labelClass}>
                        I'm applying for
                      </label>
                      <select
                        id="interest"
                        name="interest"
                        value={form.interest}
                        onChange={handleChange}
                        className={inputClass}
                      >
                        {INTEREST_OPTIONS.map((option) => (
                          <option key={option} value={option}>
                            {option}
                          </option>
                        ))}
                      </select>
                    </div>

                      )}
                    <div>
                      <label htmlFor="position" className={labelClass}>
                        Role / area of interest
                      </label>
                      <input
                        id="position"
                        name="position"
                        type="text"
                        value={form.position}
                        onChange={handleChange}
                        placeholder="e.g. Civil Engineering Intern"
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label htmlFor="experience" className={labelClass}>
                    Total experience
                    {isGeneral ? " (optional)" : ""}
                  </label>
                  <input
                    required={!isGeneral}
                    id="experience"
                    name="experience"
                    type="text"
                    value={form.experience}
                    onChange={handleChange}
                    placeholder={
                      isGeneral
                        ? "e.g. Fresher / 2 years 6 months"
                        : "e.g. 2 years 6 months"
                    }
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="currentLocation" className={labelClass}>
                    Current Location
                  </label>
                  <input
                    id="currentLocation"
                    name="currentLocation"
                    type="text"
                    value={form.currentLocation}
                    onChange={handleChange}
                    placeholder="e.g. Pune, Maharashtra"
                    className={inputClass}
                  />
                </div>

              {!isGeneral && (
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="currentCTC" className={labelClass}>
                        Current CTC
                      </label>
                      <input
                        id="currentCTC"
                        name="currentCTC"
                        type="text"
                        value={form.currentCTC}
                        onChange={handleChange}
                        placeholder="e.g. 4 LPA"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label htmlFor="expectedCTC" className={labelClass}>
                        Expected CTC
                      </label>
                      <input
                        id="expectedCTC"
                        name="expectedCTC"
                        type="text"
                        value={form.expectedCTC}
                        onChange={handleChange}
                        placeholder="e.g. 6 LPA"
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}
                <div>
                  <label className={labelClass}>
                    Resume <span className="text-red-500">*</span>
                  </label>

                  {resume ? (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <svg
                          className="h-5 w-5 shrink-0 text-indigo-500"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                          <path d="M14 2v6h6" />
                        </svg>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-slate-800">
                            {resume.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            {(resume.size / 1024).toFixed(0)} KB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setResume(null)}
                        className="shrink-0 text-xs font-semibold text-red-500 hover:text-red-600"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="resume-upload"
                      className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/50 px-4 py-6 text-center transition hover:border-indigo-300 hover:bg-indigo-50/40"
                    >
                      <svg
                        className="h-6 w-6 text-slate-400"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M12 16V4m0 0L8 8m4-4l4 4" />
                        <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
                      </svg>
                      <span className="mt-2 text-sm font-medium text-slate-700">
                        Click to upload your resume
                      </span>
                      <span className="mt-0.5 text-xs text-slate-400">
                        PDF, DOC or DOCX · max 5 MB
                      </span>
                    </label>
                  )}

                  <input
                    id="resume-upload"
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={handleFile}
                  />
                </div>

                <div>
                  <label htmlFor="message" className={labelClass}>
                    Message or comment
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={3}
                    value={form.message}
                    onChange={handleChange}
                    placeholder={
                      isGeneral
                        ? "Tell us what kind of role, internship or domain interests you"
                        : "Anything you'd like us to know?"
                    }
                    className={`${inputClass} resize-none`}
                  />
                </div>

                {error && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:from-blue-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {submitting ? (
                    <>
                      <svg
                        className="h-4 w-4 animate-spin"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        />
                        <path
                          className="opacity-90"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                        />
                      </svg>
                      Submitting...
                    </>
                  ) : (
                    <>
                      {isGeneral ? "Submit resume" : "Submit application"}{" "}
                      <Arrow />
                    </>
                  )}
                </button>

                <p className="text-center text-xs text-slate-400">
                  We'll only use your details to process this application.
                </p>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Job Card                                                           */
/* ------------------------------------------------------------------ */

function JobCard({ job, open, onToggle, onApply }) {
  const responsibilities = job.responsibilities || [];
  const requirements = job.requirements || [];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border bg-white transition-all duration-200 ${
        open
          ? "border-indigo-200 shadow-lg shadow-indigo-100/60"
          : "border-slate-200 hover:border-slate-300 hover:shadow-md"
      }`}
    >
      {/* Top accent bar when open */}
      {open && (
        <span className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-transparent" />
      )}

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 p-5 text-left sm:p-6"
      >
        <div className="min-w-0">
          <h3 className="text-xl font-semibold tracking-tight text-slate-900">
            {job.title}
          </h3>

          {job.summary && (
            <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
              {job.summary}
            </p>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            {job.department && <Tag>{job.department}</Tag>}
            {job.location && <Tag>{job.location}</Tag>}
            {job.type && <Tag>{job.type}</Tag>}
            {job.experience && <Tag>{job.experience}</Tag>}
          </div>
        </div>

        <Chevron open={open} />
      </button>

      {open && (
        <div className="border-t border-slate-100 px-5 pb-6 pt-5 sm:px-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Responsibilities */}
            <section>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600/10 ring-1 ring-indigo-600/20">
                  <svg
                    className="h-4 w-4 text-indigo-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </span>
                <h4 className="text-sm font-semibold text-slate-900">
                  What you'll do
                </h4>
              </div>

              {responsibilities.length > 0 ? (
                <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-slate-600">
                  {responsibilities.map((r, index) => (
                    <li key={index} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-400" />
                      {r}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-slate-400">
                  No responsibilities added yet.
                </p>
              )}
            </section>

            {/* Requirements */}
            <section>
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600/10 ring-1 ring-emerald-600/20">
                  <svg
                    className="h-4 w-4 text-emerald-600"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </span>
                <h4 className="text-sm font-semibold text-slate-900">
                  What we look for
                </h4>
              </div>

              {requirements.length > 0 ? (
                <ul className="mt-4 space-y-2.5 text-[15px] leading-relaxed text-slate-600">
                  {requirements.map((r, index) => (
                    <li key={index} className="flex gap-2.5">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      {r}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-slate-400">
                  No requirements added yet.
                </p>
              )}
            </section>
          </div>

          {/* Apply Button */}
          <button
            type="button"
            onClick={onApply}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:from-blue-700 hover:to-indigo-700 hover:shadow-md hover:shadow-indigo-600/30"
          >
            Apply for this role <Arrow />
          </button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Careers page                                                       */
/* ------------------------------------------------------------------ */

export default function Careers() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");
  const [openId, setOpenId] = useState(null);
  const [applyJob, setApplyJob] = useState(null); // job currently being applied to
  const [generalOpen, setGeneralOpen] = useState(false); // general resume popup

  useEffect(() => {
    let cancelled = false;
    jobsApi
      .list()
      .then((list) => {
        if (!cancelled) setJobs(list.filter((j) => j.isActive !== false));
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const departments = useMemo(
    () => [
      "All",
      ...Array.from(new Set(jobs.map((j) => j.department).filter(Boolean))),
    ],
    [jobs]
  );

  const visible = jobs.filter(
    (j) => filter === "All" || j.department === filter
  );

  const openGeneral = () => {
    setApplyJob(null);
    setGeneralOpen(true);
  };

  return (
    <div className="bg-white text-slate-900">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-slate-900">
        <img
          src={heroimg}
          alt="Infraplan engineering and infrastructure"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-slate-900/75 to-slate-900/35" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/50 via-transparent to-slate-950/10" />

        <div className="relative mx-auto max-w-6xl px-4 py-24 sm:px-6 sm:py-32 lg:py-36">
          <h1 className="mt-6 max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Careers
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
            At Infraplan, engineers, planners, researchers, and innovators work
            together to shape the future of water infrastructure, engineering,
            hydraulic research, and technology. Whether you're beginning your
            career or bringing years of experience, you'll find opportunities
            to learn, collaborate, and contribute to meaningful projects that
            strengthen communities and create a more sustainable future.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="#openings"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:bg-blue-700"
            >
              Explore Opportunities <Arrow />
            </a>

            {/* <button
              type="button"
              onClick={openGeneral}
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              General Application <Arrow />
            </button> */}
          </div>
        </div>
      </section>

      {/* Openings */}
      <section id="openings" className="bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Open positions
          </h2>

          <div className="mt-6 flex flex-wrap gap-2">
            {departments.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  setFilter(d);
                  setOpenId(null);
                }}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  filter === d
                    ? "bg-indigo-600 text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          <div className="mt-8 space-y-4">
            {loading ? (
              <p className="text-center text-sm text-slate-500">
                Loading openings...
              </p>
            ) : error ? (
              <p className="rounded-2xl border border-dashed border-red-200 bg-white p-8 text-center text-red-600">
                Couldn't load openings right now. Please try again later.
              </p>
            ) : visible.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                No openings in this category right now.
              </p>
            ) : (
              visible.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  open={openId === job.id}
                  onToggle={() =>
                    setOpenId(openId === job.id ? null : job.id)
                  }
                  onApply={() => setApplyJob(job)}
                />
              ))
            )}
          </div>

          {/* General application CTA */}
          <div className="mt-10 overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-white p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-xl">
                <h3 className="text-lg font-semibold tracking-tight text-slate-900">
                  Explore Future Opportunities
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  Students looking for internships, freshers, and experienced
                  professionals can share their resume with us. We'll reach out
                  when a matching opportunity opens up.
                </p>
              </div>
              <button
                type="button"
                onClick={openGeneral}
                className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 transition hover:from-blue-700 hover:to-indigo-700 hover:shadow-md hover:shadow-indigo-600/30 sm:self-auto"
              >
                Submit your resume <Arrow />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Job-specific apply modal */}
      {applyJob && (
        <ApplicationModal job={applyJob} onClose={() => setApplyJob(null)} />
      )}

      {/* General application modal */}
      {generalOpen && (
        <ApplicationModal job={null} onClose={() => setGeneralOpen(false)} />
      )}
    </div>
  );
}