import { memo, useEffect, useMemo, useState,useLayoutEffect } from "react";
import { createPortal } from "react-dom";

import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Box,
  Calculator,
  Activity,
  Wind,
  Layers3,
  ArrowUpRight,
  Images,
  Play,
  X,
  CalendarDays,
  Building2,
  Target,
  ArrowRight,
  Waves  
} from "lucide-react";
import { Link } from "react-router-dom";
import API_BASE from "../config/apiConfig";
import aboutPage from "../assets/show3.png";

const OPEN_KEY = "modelStudies:open";
const SCROLL_KEY = "modelStudies:scroll";
const FALLBACK_IMAGE =
  "https://res.cloudinary.com/ddpunpqre/image/upload/v1793081581/Aerial_Farm_Facility_No_Preview_dkfrno.jpg";
const parseDescription = (description = "") => {
  const text = description.replace(/\\n/g, "\n");

  const purposeMatch = text.match(
    /Purpose:\s*([\s\S]*?)(?=•\s*Application:|Application:|$)/i,
  );

  const applicationMatch = text.match(/Application:\s*([\s\S]*)/i);

  return {
    purpose: purposeMatch?.[1]?.trim().replace(/^[•\t\s]+/, "") || "",
    application: applicationMatch?.[1]?.trim().replace(/^[•\t\s]+/, "") || "",
  };
};

/* ============================================================
   HELPERS
============================================================ */

const letter = (i) => String.fromCharCode(65 + i);
/* ============================================================
   API
============================================================ */

// const API_BASE = "https://staging.infraplan.co.in";
const ICONS = [Box, Calculator, Activity, Wind];

const fileUrl = (p) =>
  !p ? "" : /^(https?:|data:)/.test(p) ? p : `${API_BASE}${p}`;

const getJson = async (path) => {
  const res = await fetch(`${API_BASE}/api${path}`);
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  const json = await res.json();
  return Array.isArray(json) ? json : (json?.result ?? json?.data ?? []);
};
let cachedCategories = null;
// Flat projects -> category -> subCategory -> projects
// Flat projects -> category -> subCategory -> projects
function buildModelCategories(projects, categories, subCategories) {
  const subInfo = new Map(subCategories.map((s) => [s.id, s]));

  // 1. Loop over the API categories directly to guarantee the exact API order
  return categories.map((cat, index) => {
    // Find all projects that belong to this category
    const catProjects = projects.filter((p) => p.categoryId === cat.id);
    
    // Group these projects by subcategory
    const subsMap = new Map();
    
    catProjects.forEach((p) => {
      if (!subsMap.has(p.subCategoryId)) {
        subsMap.set(p.subCategoryId, {
          id: p.subCategoryId,
          title: p.subCategoryName,
          description: subInfo.get(p.subCategoryId)?.description ?? "",
          projects: [],
        });
      }
      
      subsMap.get(p.subCategoryId).projects.push({
        id: p.id,
        title: p.title,
        description: p.description,
        images: (p.imagePaths ?? []).map(fileUrl),
        posters: (p.posterImagePaths ?? []).map(fileUrl),
        video: p.videoPath ? fileUrl(p.videoPath) : "",
        projectDate: p.projectDate,

      });
    });

    // Return the category object in the exact structure your UI expects
    return {
      id: cat.id,
      title: cat.name, // Map the API 'name' to the UI 'title'
      description: cat.description ?? "",
      icon: ICONS[index % ICONS.length],
      subCategories: [...subsMap.values()],
      projectDate: cat.projectDate,
    };
  }).filter(cat => cat.subCategories.length > 0); // Optional: hide categories with 0 projects
}
/* ============================================================
   PROJECT IMAGE CAROUSEL
============================================================ */

function ProjectCarousel({ images, title }) {
  const [index, setIndex] = useState(0);
  const [broken, setBroken] = useState({});
  const [isHovered, setIsHovered] = useState(false);

  const list = Array.isArray(images) ? images.filter(Boolean) : [];

  const hasImages = list.length > 0;
  const hasMultiple = list.length > 1;

  const showFallback = !hasImages || broken[index];
  const src = showFallback ? FALLBACK_IMAGE : list[index];

  /* ============================================================
     NEXT / PREVIOUS IMAGE
  ============================================================ */

  const next = () => {
    setIndex((prev) => (prev + 1) % list.length);
  };

  const prev = () => {
    setIndex((prev) => (prev - 1 + list.length) % list.length);
  };

  /* ============================================================
     AUTO SLIDE - EVERY 4 SECONDS
  ============================================================ */

  useEffect(() => {
    if (!hasMultiple || isHovered) return;

 const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % list.length);
    }, 1500);

    return () => clearInterval(interval);
  }, [hasMultiple, isHovered, list.length]);

  /* ============================================================
     RESET BROKEN IMAGE STATE WHEN IMAGE CHANGES
  ============================================================ */

  const handleImageError = () => {
    if (hasImages && !broken[index]) {
      setBroken((prev) => ({
        ...prev,
        [index]: true,
      }));
    }
  };

  /* ============================================================
     UI
  ============================================================ */

return (
<div
  className="group relative w-full self-center overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm lg:w-[480px] xl:w-[520px] lg:shrink-0"
  onMouseEnter={() => setIsHovered(true)}
  onMouseLeave={() => setIsHovered(false)}
>
    <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-slate-100">
      {/* IMAGE (full image, never cropped) */}
      <img
        key={src}
        src={src}
        alt={
          showFallback
            ? `${title} – no preview available`
            : `${title} ${index + 1}`
        }
        loading="lazy"
        onError={handleImageError}
        className="h-full w-full object-contain"
      />

    {/* IMAGE COUNTER */}
{hasImages && !showFallback && (
  <div className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/50 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
    {index + 1} / {list.length}
  </div>
)}

{/* FALLBACK LABEL */}
{showFallback && (
  <div className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/50 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
    No preview available
  </div>
)}

      {/* PREVIOUS / NEXT BUTTONS */}
      {hasMultiple && (
        <>
   <button
  type="button"
  onClick={prev}
  aria-label="Previous image"
  className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-black/70 lg:opacity-0 lg:group-hover:opacity-100"
>
  <ChevronLeft size={14} />
</button>

<button
  type="button"
  onClick={next}
  aria-label="Next image"
  className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white shadow-lg backdrop-blur-md transition-all duration-300 hover:bg-black/70 lg:opacity-0 lg:group-hover:opacity-100"
>
  <ChevronRight size={14} />
</button>

{/* PAGINATION DOTS */}
<div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 gap-1 rounded-full bg-black/40 px-2 py-1 backdrop-blur-md">
  {list.map((_, i) => (
    <button
      key={i}
      type="button"
      onClick={() => setIndex(i)}
      aria-label={`Show image ${i + 1}`}
      className={`h-1 rounded-full transition-all duration-300 ${
        i === index
          ? "w-4 bg-white"
          : "w-1 bg-white/50 hover:bg-white/80"
      }`}
    />
  ))}
</div>        </>
      )}
    </div>
  </div>
);
}

/* ============================================================
   PROJECT ROW
============================================================ */
const formatProjectDate = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  return date.toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
    timeZone: "UTC", // avoids off-by-one month for dates stored as UTC midnight
  });
};

function VideoModal({ src, title, onClose }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute -top-11 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
        >
          <X size={20} />
        </button>

        <video
          src={src}
          controls
          autoPlay
          playsInline
          preload="metadata"
          className="max-h-[80vh] w-full rounded-xl bg-black"
        />
        {title && (
          <p className="mt-3 text-center text-sm text-white/80">{title}</p>
        )}
      </div>
    </div>,
    document.body,
  );
}


const ProjectRow = memo(function ProjectRow({ project }) {
  const [videoOpen, setVideoOpen] = useState(false);

  const hasPosters = project.posters?.length > 0;
  const hasVideo = !!project.video;
  const hasActions = hasVideo || hasPosters;

  const projectDateLabel = formatProjectDate(project.projectDate);
  // Falls back to the old hardcoded label if the project has no type field
  const studyLabel = project.studyType ?? "Hydraulic Model Study";

  return (
    <>
      <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition-all duration-300 hover:border-blue-200 hover:shadow-md hover:shadow-slate-200/60">
        <div className="flex flex-col lg:flex-row">
          {/* LEFT: IMAGE CAROUSEL */}
          <ProjectCarousel images={project.images} title={project.title} />

          {/* RIGHT: PROJECT INFORMATION */}
          <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6 lg:p-7">
            {/* CATEGORY */}
            <div className="mb-3">
              <span className="inline-flex items-center gap-2 rounded-md bg-blue-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-blue-700">
                <Layers3 size={13} />
                Project Study
              </span>
            </div>

            {/* TITLE */}
            <h3 className="text-lg font-bold leading-snug tracking-tight text-slate-900 transition-colors group-hover:text-blue-700 sm:text-xl lg:text-[22px]">
              {project.title}
            </h3>

            {/* DESCRIPTION */}
            {project.description && (
          <p className="mt-3 text-sm sm:text-[15px] font-normal leading-7 text-slate-600">
  {project.description}
</p>
            )}

            {/* ACTIONS */}
            {hasActions && (
              <div className="mt-5 flex flex-wrap items-center gap-3">
             {hasPosters && (
  <Link
    to={`/project-posters/${project.id}`}
    onClick={() => {
      try {
        sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
      } catch {
        /* ignore */
      }
    }}
    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
  >
    <Images size={16} />
    View Details
    <ArrowRight size={15} />
  </Link>
)}

                {hasVideo && (
                  <button
                    type="button"
                    onClick={() => setVideoOpen(true)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                  >
                    <Play size={15} />
                    Watch Video
                  </button>
                )}
              </div>
            )}

            {/* FOOTER */}
            <div className="mt-auto pt-6">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Waves size={14} className="text-slate-400" />
                  {studyLabel}
                </span>

                {projectDateLabel && (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays size={14} className="text-slate-400" />
                    <time dateTime={project.projectDate}>
                      {projectDateLabel}
                    </time>
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* VIDEO MODAL */}
      {videoOpen && (
        <VideoModal
          src={project.video}
          title={project.title}
          onClose={() => setVideoOpen(false)}
        />
      )}
    </>
  );
});

/* ============================================================
   COLLAPSE
============================================================ */

function Collapse({ open, children }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <div
      className={`grid ${
        mounted ? "transition-all duration-500 ease-in-out" : ""
      } ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
    >
      <div className="overflow-hidden">{children}</div>
    </div>
  );
}
/* ============================================================
   SUB CATEGORY
============================================================ */



function SubCategoryAccordion({ sub, index, open, onToggle }) {
  const { purpose, application } = useMemo(
    () => (sub.description ? parseDescription(sub.description) : {}),
    [sub.description]
  );

  return (
    <div
      className={`overflow-hidden rounded-2xl border transition-all duration-300 ${
        open
          ? "border-blue-200 bg-blue-50/20 shadow-sm"
          : "border-slate-200 bg-white hover:border-slate-300"
      }`}
    >
      <button
        type="button"
        onClick={(e) => onToggle(e.currentTarget)}
        aria-expanded={open}
        className="group/header flex w-full cursor-pointer items-center gap-3 p-4 text-left sm:gap-4 sm:p-5"
      >
        {/* Letter */}
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition-all duration-300 ${
            open
              ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
              : "bg-slate-100 text-slate-600 group-hover/header:bg-blue-100 group-hover/header:text-blue-700"
          }`}
        >
          {letter(index)}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold leading-snug text-slate-900 sm:text-base">
            {sub.title}
          </h3>

          <span className="mt-1 block text-xs font-medium text-slate-500">
            {sub.projects.length}{" "}
            {sub.projects.length === 1 ? "project" : "projects"}
          </span>
        </div>

        {/* Toggle */}
        <span
          className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors duration-200 sm:px-4 sm:py-2 sm:text-sm ${
            open
              ? "border-blue-200 bg-blue-100 text-blue-700"
              : "border-blue-200 text-blue-600 group-hover/header:bg-blue-600 group-hover/header:text-white"
          }`}
        >
          {open ? "Hide" : "View"}
          <span className="hidden sm:inline">studies</span>
          <ChevronDown
            size={16}
            className={`transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          />
        </span>
      </button>

      <Collapse open={open}>
        <div className="border-t border-slate-200/80 p-4 sm:p-6">
          {/* Purpose & Application */}
        {/* Purpose & Application */}
{(purpose || application) && (
  <div
    className={`mb-6 grid overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs divide-y divide-slate-200/70 ${
      purpose && application
        ? "md:grid-cols-2 md:divide-x md:divide-y-0"
        : "grid-cols-1"
    }`}
  >
    {purpose && (
      <section className="relative p-4 sm:p-5">
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 ring-1 ring-blue-600/15">
            <Target size={15} strokeWidth={2.3} />
          </span>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-blue-950">
            Purpose
          </h4>
        </div>

        <p className="whitespace-pre-line text-sm font-medium leading-6 text-slate-800">
          {purpose}
        </p>
      </section>
    )}

    {application && (
      <section className="relative p-4 sm:p-5">
        <div className="mb-2.5 flex items-center gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 ring-1 ring-emerald-600/15">
            <Building2 size={15} strokeWidth={2.3} />
          </span>
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-emerald-950">
            Application
          </h4>
        </div>

        <p className="whitespace-pre-line text-sm font-medium leading-6 text-slate-800">
          {application}
        </p>
      </section>
    )}
  </div>
)}
          {/* Projects */}
          <div className="flex flex-col gap-5">
            {sub.projects.map((project) => (
              <ProjectRow key={project.id} project={project} />
            ))}
          </div>
        </div>
      </Collapse>
    </div>
  );
}


/* ============================================================
   MAIN CATEGORY
============================================================ */

function CategoryAccordion({
  category,
  open,
  onToggle,
  openSubId,
  onToggleSub,
}) {
  const Icon = category.icon;

  return (
    <div
      className={`overflow-hidden rounded-3xl border bg-white transition-all duration-300 ${
        open
          ? "border-blue-200 shadow-xl shadow-slate-200/50"
          : "border-slate-200 shadow-sm hover:border-slate-300 hover:shadow-md"
      }`}
    >
      {/* Header */}
      <button
        type="button"
        onClick={(e) => onToggle(e.currentTarget)}
        aria-expanded={open}
        className="group flex w-full items-center gap-4 p-5 text-left sm:gap-5 sm:p-6 lg:p-7"
      >
        {/* Icon */}
        <div
          className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-all duration-300 sm:h-14 sm:w-14 ${
            open
              ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
              : "bg-blue-50 text-blue-600 group-hover:bg-blue-100"
          }`}
        >
          <Icon size={25} strokeWidth={1.8} />

          {open && (
            <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-400" />
          )}
        </div>

        {/* Text */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
              {category.title}
            </h2>

            <span
              className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                open
                  ? "bg-blue-100 text-blue-700"
                  : "bg-slate-100 text-slate-500"
              }`}
            >
              {category.subCategories.length}{" "}
              {category.subCategories.length === 1 ? "Category" : "Categories"}
            </span>
          </div>

          <p className="mt-1.5 max-w-3xl text-sm leading-6 text-slate-500">
            {category.description}
          </p>
        </div>

        {/* Chevron */}
        <div
          className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-full transition-all duration-300 sm:flex ${
            open
              ? "bg-blue-50 text-blue-600"
              : "bg-slate-50 text-slate-400 group-hover:bg-slate-100"
          }`}
        >
          <ChevronDown
            size={20}
            className={`transition-transform duration-300 ${
              open ? "rotate-180" : ""
            }`}
          />
        </div>

        <ChevronDown
          size={20}
          className={`shrink-0 text-slate-400 transition-transform duration-300 sm:hidden ${
            open ? "rotate-180 text-blue-600" : ""
          }`}
        />
      </button>

      {/* Content */}
      <Collapse open={open}>
        <div className="border-t border-slate-100 bg-slate-50/40 p-4 sm:p-6 lg:p-7">
          <div className="flex flex-col gap-3">
            {category.subCategories.map((sub, index) => (
              <SubCategoryAccordion
                key={sub.id}
                sub={sub}
                index={index}
                open={openSubId === sub.id}
                onToggle={(el) => onToggleSub(sub.id, el)}
              />
            ))}
          </div>
        </div>
      </Collapse>
    </div>
  );
}

/* ============================================================
   HERO
============================================================ */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-slate-950">
      {" "}
      {/* Background collage */}{" "}
  <div className="relative h-[180px] overflow-hidden sm:h-[260px] lg:h-[340px]">
  <img
    src={aboutPage}
    alt=""
    fetchPriority="high"
    loading="eager"
    decoding="async"
    className="h-full w-full object-cover"
  />
<div className="relative h-[180px] overflow-hidden sm:h-[260px] lg:h-[340px]">
  <img
    src={aboutPage}
    alt=""
    fetchPriority="high"
    loading="eager"
    decoding="async"
    className="h-full w-full object-cover"
  />
  <div className="absolute inset-0 bg-slate-950/30" />
</div>
</div>
      {/* Center overlay */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 text-center">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-white drop-shadow-2xl sm:text-5xl lg:text-6xl">
            Project Showcase
          </h1>
        </div>
      </div>
      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-slate-950/30 to-transparent" />
    </section>
  );
}

/* ============================================================
   PAGE
============================================================ */


// Runs once when the page first loads. On a hard reload, forget what was open.
try {
  const navType = performance.getEntriesByType("navigation")[0]?.type;
  if (navType === "reload") {
    sessionStorage.removeItem(OPEN_KEY);
    sessionStorage.removeItem(SCROLL_KEY);
  }
} catch {
  /* ignore */
}

const readSaved = () => {
  try {
    return JSON.parse(sessionStorage.getItem(OPEN_KEY)) ?? {};
  } catch {
    return {};
  }
};

// Put this above ModelStudiesPage
const keepInPlace = (el) => {
  if (!el) return;
  const startTop = el.getBoundingClientRect().top;
  const startTime = performance.now();

  const tick = () => {
    const delta = el.getBoundingClientRect().top - startTop;
    if (delta !== 0) window.scrollBy({ top: delta, behavior: "instant" });
    if (performance.now() - startTime < 600) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};
export default function ModelStudiesPage() {
// Inside PhysicalModelStudiesPage:
const [modelCategories, setModelCategories] = useState(
  () => cachedCategories ?? [],
);
const [loading, setLoading] = useState(() => !cachedCategories);
  const [error, setError] = useState("");
  const [openCategoryId, setOpenCategoryId] = useState(
    () => readSaved().cat ?? null,
  );
  const [openSubId, setOpenSubId] = useState(() => readSaved().sub ?? null);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        OPEN_KEY,
        JSON.stringify({ cat: openCategoryId, sub: openSubId }),
      );
    } catch {
      /* storage unavailable, ignore */
    }
  }, [openCategoryId, openSubId]);

  // Restore scroll position once data has loaded and the accordions are rendered
// Restore scroll BEFORE the browser paints the frame (prevents the 1-frame footer flash)
  useLayoutEffect(() => {
    if (loading) return;
    const y = sessionStorage.getItem(SCROLL_KEY);
    if (y !== null) {
      window.scrollTo({ top: Number(y), behavior: "instant" });
      sessionStorage.removeItem(SCROLL_KEY);
    }
  }, [loading]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const projects = await getJson("/project");
        const [cats, subs] = await Promise.all([
          getJson("/Category").catch(() => []),
          getJson("/SubCategory").catch(() => []),
        ]);
        if (!cancelled) {
          const built = buildModelCategories(projects, cats, subs);
          cachedCategories = built; // <-- THIS was missing so the cache never populated
          setModelCategories(built);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleCategory = (id, el) => {
    keepInPlace(el);
    setOpenCategoryId((prev) => (prev === id ? null : id));
    setOpenSubId(null);
  };

  const toggleSub = (id, el) => {
    keepInPlace(el);
    setOpenSubId((prev) => (prev === id ? null : id));
  };

  /* Stats */
  const totalProjects = modelCategories.reduce(
    (total, category) =>
      total +
      category.subCategories.reduce(
        (subTotal, sub) => subTotal + sub.projects.length,
        0,
      ),
    0,
  );

  const totalStudies = modelCategories.reduce(
    (total, category) => total + category.subCategories.length,
    0,
  );
const stats = [
  { label: "Countries", value: 5 },
  { label: "Indian States", value: 11 },
  { label: "Outside India", value: 12 },
  { label: "Total Projects", value: 37, highlight: true },
];

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 antialiased">
      {/* HERO */}
      <Hero />

      {/* INTRO */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10 lg:px-12">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-blue-600">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-600" />
                Our Studies
              </div>

              <h2 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Explore Our Hydraulic Studies
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Browse physical models, mathematical simulations, transient
                analysis and CFD studies.
              </p>
            </div>

            {/* Stats */}
<dl className="grid w-full shrink-0 grid-cols-2 gap-2 sm:w-auto lg:grid-cols-4">
    {stats.map(({ label, value, highlight }) => (
    <div
      key={label}
      className={`flex flex-col justify-center rounded-2xl border px-3 py-3 text-center sm:px-4 ${
        highlight ? "border-blue-100 bg-blue-50" : "border-slate-200 bg-slate-50"
      }`}
    >
      <dt
        className={`text-[10px] font-semibold uppercase tracking-wider ${
          highlight ? "text-blue-500" : "text-slate-400"
        }`}
      >
        {label}
      </dt>
      <dd
        className={`order-first text-xl font-bold tabular-nums ${
          highlight ? "text-blue-700" : "text-slate-900"
        }`}
      >
        {value}
      </dd>
    </div>
  ))}
</dl>
          </div>
        </div>
      </section>

      {/* ACCORDION */}
      <main
        style={{ overflowAnchor: "none" }}
        className="px-4 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16"
      >
        {" "}
        <div className="mx-auto max-w-8xl">
          {loading ? (
         <div className="flex flex-col gap-5">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className="h-28 animate-pulse rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-slate-200" />
              <div className="flex-1 space-y-2.5">
                <div className="h-5 w-48 rounded bg-slate-200" />
                <div className="h-4 w-80 max-w-full rounded bg-slate-100" />
              </div>
            </div>
          </div>
        ))}
      </div>
          ) : error ? (
            <p className="text-center text-sm text-red-600">
              Failed to load projects: {error}
            </p>
          ) : modelCategories.length === 0 ? (
            <p className="text-center text-sm text-slate-500">
              No projects available yet.
            </p>
          ) : (
            <div className="flex flex-col gap-5">
              {modelCategories.map((category) => (
                <CategoryAccordion
                  key={category.id}
                  category={category}
                  open={openCategoryId === category.id}
                  onToggle={(el) => toggleCategory(category.id, el)}
                  openSubId={openSubId}
                  onToggleSub={toggleSub}
                />
              ))}
            </div>
          )}

          {/* Bottom note */}
          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
            <ArrowUpRight size={14} />
            Select a study category to explore detailed projects
          </div>
        </div>
      </main>
    </div>
  );
}
