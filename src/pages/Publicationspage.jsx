import { useMemo, useState, useEffect } from "react";
import {
  FileText,
  Award,
  Calendar,
  Users,
  BookOpen,
  Search,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Sparkles,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import API_BASE from "../config/apiConfig";
import publicationdek from "../assets/pubcrop.jpg";
// import publicationdek from "../assets/publicationdek.jpg";
import publicationmob from "../assets/publicationmob.jpg";

export default function PublicationsPage() {
  // --- API STATE ---
  const [publications, setPublications] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- UI STATE ---
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedYear, setSelectedYear] = useState("all");
  const [selectedConference, setSelectedConference] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  /* =========================================================
     FETCH DATA FROM API
  ========================================================= */
  useEffect(() => {
    const fetchPublications = async () => {
      try {
        setIsLoading(true);

        const response = await fetch(`${API_BASE}/api/publication`);

        if (!response.ok) {
          throw new Error("Failed to fetch publications");
        }

        const data = await response.json();

        const formattedData = data.map((item, index) => ({
          srNo: index + 1,
          title: item.title,
          conference: item.conferenceOrJournal,
          year: item.year.toString(),
          authors: item.authors || [],
          pdf: item.pdfPath || null,
        }));

        setPublications(formattedData);
      } catch (err) {
        console.error("Error fetching publications:", err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPublications();
  }, []);

  /* =========================================================
     DERIVED DATA
  ========================================================= */
  const years = useMemo(
    () =>
      [...new Set(publications.map((pub) => pub.year))].sort(
        (a, b) => Number(b) - Number(a)
      ),
    [publications]
  );

  const conferences = useMemo(
    () => [...new Set(publications.map((pub) => pub.conference))],
    [publications]
  );

  const uniqueAuthors = useMemo(
    () => new Set(publications.flatMap((pub) => pub.authors)).size,
    [publications]
  );

  /* =========================================================
     FILTER PUBLICATIONS
  ========================================================= */
  const filteredPublications = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return publications.filter((pub) => {
      const matchesSearch =
        !search ||
        pub.title.toLowerCase().includes(search) ||
        pub.conference.toLowerCase().includes(search) ||
        pub.authors.some((author) => author.toLowerCase().includes(search));

      const matchesYear =
        selectedYear === "all" || pub.year === selectedYear;

      const matchesConference =
        selectedConference === "all" || pub.conference === selectedConference;

      return matchesSearch && matchesYear && matchesConference;
    });
  }, [publications, searchTerm, selectedYear, selectedConference]);

  /* =========================================================
     HANDLERS
  ========================================================= */
  const toggleExpand = (id) => {
    setExpandedId((current) => (current === id ? null : id));
  };

  const clearFilters = () => {
    setSearchTerm("");
    setSelectedYear("all");
    setSelectedConference("all");
  };

  const copyCitation = async (pub) => {
    const citation = `${pub.authors.join(", ")}. (${pub.year}). ${pub.title}. ${
      pub.conference
    }.`;

    try {
      await navigator.clipboard.writeText(citation);
      setCopiedId(pub.srNo);
      setTimeout(() => {
        setCopiedId(null);
      }, 2000);
    } catch (error) {
      console.error("Failed to copy citation:", error);
    }
  };

  const hasActiveFilters =
    Boolean(searchTerm) ||
    selectedYear !== "all" ||
    selectedConference !== "all";

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800 antialiased">
      {/* =========================================================
          HERO SECTION — FULL IMAGE, NO CROPPING, LEFT TEXT
      ========================================================= */}
      <section className="relative w-full overflow-hidden bg-slate-950">
        {/* ================= DESKTOP VIEW (lg+) ================= */}
        <div className="relative hidden w-full lg:block">
          {/* Full image without cutting top/bottom */}
          <img
            src={publicationdek}
            alt="Research and Publications"
            fetchPriority="high"
            loading="eager"
            decoding="async"
            className="block h-auto w-full"
          />

          {/* Strong left-to-right scrim so left text is clearly visible */}
          <div className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-r from-slate-950/95 via-slate-950/65 to-transparent" />

          {/* Left Content Overlay */}
          <div className="absolute inset-y-0 left-0 z-10 flex w-[46%] flex-col justify-center pl-[4.5%] pr-4">
            <h1 className="text-[clamp(1.7rem,2.8vw,3.2rem)] font-bold leading-[1.12] tracking-tight text-white drop-shadow-lg">
              Research and
              <br />
              <span className="text-[#38bdf8]">Publications</span>
            </h1>

            <p className="mt-4 max-w-md text-[clamp(0.78rem,1vw,1rem)] leading-relaxed text-white/90">
              Conference papers and presentations from our physical and
              mathematical model studies
            </p>

            {/* Stat Pills */}
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[clamp(0.65rem,0.8vw,0.8rem)] font-medium text-white backdrop-blur-md">
                <span>{publications.length || 10} publications</span>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[clamp(0.65rem,0.8vw,0.8rem)] font-medium text-white backdrop-blur-md">
                <span>{conferences.length || 6} conferences</span>
              </div>

              {years.length > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[clamp(0.65rem,0.8vw,0.8rem)] font-medium text-white backdrop-blur-md">
                  <span>
                    {Math.min(...years.map(Number))}–
                    {Math.max(...years.map(Number))}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================= MOBILE VIEW (< lg) ================= */}
        <div className="relative flex min-h-[320px] w-full items-center overflow-hidden sm:min-h-[380px] lg:hidden">
          <img
            src={publicationmob}
            alt="Research and Publications"
            fetchPriority="high"
            loading="eager"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-950/75 to-slate-950/90" />

          <div className="relative z-10 w-full px-6 py-8 sm:px-10">
            <div className="max-w-md">
              <h1 className="text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-4xl">
                Research and
                <br />
                <span className="text-[#38bdf8]">Publications</span>
              </h1>

              <p className="mt-3 max-w-sm text-xs leading-relaxed text-white/90 sm:text-sm">
                Conference papers and presentations from our physical and
                mathematical model studies
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <div className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                  {publications.length || 10} publications
                </div>

                <div className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                  {conferences.length || 6} conferences
                </div>

                {years.length > 0 && (
                  <div className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                    {Math.min(...years.map(Number))}–
                    {Math.max(...years.map(Number))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Publications Section */}
      <section className="border-b border-slate-100 bg-white px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="mx-auto max-w-7xl">
          {/* Section Header */}
          <div className="mb-8 text-center sm:mb-10">
            <span className="text-[10px] font-semibold uppercase tracking-widest text-blue-700 sm:text-xs">
              Publication Record
            </span>
            <h2 className="mt-2 text-xl font-bold text-slate-900 sm:text-3xl">
              Papers &{" "}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Presentations
              </span>
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-xs leading-relaxed text-slate-500 sm:text-sm">
              Explore our research papers and technical presentations published
              through national and international conferences.
            </p>
          </div>

          {/* Filters */}
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row">
              {/* Search */}
              <div className="relative flex-1">
                <Search
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by title, author, or conference..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs text-slate-800 outline-none transition-all placeholder:text-slate-400 focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-400/20 sm:text-sm"
                />
              </div>

              {/* Year Filter */}
              <div className="relative lg:w-44">
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 pr-10 text-xs text-slate-700 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-400/20 sm:text-sm"
                >
                  <option value="all">All Years</option>
                  {years.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              {/* Conference Filter */}
              <div className="relative lg:w-64">
                <select
                  value={selectedConference}
                  onChange={(e) => setSelectedConference(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 pr-10 text-xs text-slate-700 outline-none transition-all focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-400/20 sm:text-sm"
                >
                  <option value="all">All Conferences</option>
                  {conferences.map((conference) => (
                    <option key={conference} value={conference}>
                      {conference.length > 45
                        ? `${conference.substring(0, 45)}...`
                        : conference}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  size={15}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>

            {/* Filter Result Summary */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-700">
                  {filteredPublications.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-700">
                  {publications.length}
                </span>{" "}
                publications
              </p>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-blue-600 transition-colors hover:text-blue-800"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* LOADING & ERROR STATES */}
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
              <p className="mt-4 text-sm font-medium text-slate-500">
                Loading publications...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 px-6 py-16 text-center">
              <FileText size={44} className="mx-auto mb-3 text-red-300" />
              <h3 className="text-sm font-semibold text-red-700">
                Failed to load publications
              </h3>
              <p className="mt-1 text-xs text-red-500">{error}</p>
            </div>
          ) : (
            <>
              {/* Desktop / Tablet Table */}
              <div className="hidden overflow-hidden rounded-2xl border border-slate-200 shadow-sm md:block">
                {filteredPublications.length === 0 ? (
                  <div className="px-6 py-16 text-center">
                    <FileText size={44} className="mx-auto mb-3 text-slate-300" />
                    <h3 className="text-sm font-semibold text-slate-700">
                      No publications found
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Try changing your search or filters.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px] border-collapse text-left">
                      <thead>
                        <tr className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
                          <th className="w-14 px-4 py-4 text-xs font-semibold uppercase tracking-wider">
                            Sr. No
                          </th>
                          <th className="w-56 px-4 py-4 text-xs font-semibold uppercase tracking-wider">
                            Conference
                          </th>
                          <th className="w-24 px-4 py-4 text-xs font-semibold uppercase tracking-wider">
                            Year
                          </th>
                          <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wider">
                            Publication
                          </th>
                          <th className="w-64 px-4 py-4 text-xs font-semibold uppercase tracking-wider">
                            Authors / Speakers
                          </th>
                          <th className="w-24 px-4 py-4 text-xs font-semibold uppercase tracking-wider">
                            Citation
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPublications.map((pub, idx) => (
                          <tr
                            key={pub.srNo}
                            className={`border-t border-slate-100 transition-colors hover:bg-blue-50/40 ${
                              idx % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                            }`}
                          >
                            <td className="px-4 py-4 align-top text-sm font-semibold text-slate-500">
                              {pub.srNo}
                            </td>
                            <td className="px-4 py-4 align-top text-sm font-medium leading-relaxed text-blue-700">
                              {pub.conference}
                            </td>
                            <td className="px-4 py-4 align-top">
                              <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                                {pub.year}
                              </span>
                            </td>
                            <td className="px-4 py-4 align-top text-sm leading-relaxed">
                              {pub.pdf ? (
                                <a
                                  href={pub.pdf}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="font-medium text-slate-800 transition-colors hover:text-blue-600 hover:underline"
                                >
                                  {pub.title}
                                </a>
                              ) : (
                                <span className="text-slate-800">
                                  {pub.title}
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-4 align-top text-xs leading-relaxed text-slate-600">
                              {pub.authors.join(", ")}
                            </td>
                            <td className="px-4 py-4 align-top">
                              <button
                                type="button"
                                onClick={() => copyCitation(pub)}
                                title="Copy citation"
                                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white p-2 text-slate-500 transition-all hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                              >
                                {copiedId === pub.srNo ? (
                                  <Check size={15} className="text-emerald-500" />
                                ) : (
                                  <Copy size={15} />
                                )}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Mobile — Expandable Cards */}
              <div className="space-y-4 md:hidden">
                {filteredPublications.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center shadow-sm">
                    <FileText size={42} className="mx-auto mb-3 text-slate-300" />
                    <h3 className="text-sm font-semibold text-slate-700">
                      No publications found
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Try changing your search or filters.
                    </p>
                  </div>
                ) : (
                  filteredPublications.map((pub) => {
                    const isExpanded = expandedId === pub.srNo;

                    return (
                      <div
                        key={pub.srNo}
                        className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all hover:shadow-md"
                      >
                        <div className="absolute bottom-0 left-0 top-0 w-1 rounded-l-2xl bg-gradient-to-b from-blue-600 to-indigo-600" />

                        {/* Card Header */}
                        <button
                          type="button"
                          aria-label={
                            isExpanded
                              ? "Collapse publication details"
                              : "Expand publication details"
                          }
                          aria-expanded={isExpanded}
                          onClick={() => toggleExpand(pub.srNo)}
                          className="w-full py-4 pl-5 pr-4 text-left transition-colors hover:bg-slate-50 sm:py-5 sm:pl-6 sm:pr-5"
                        >
                          <div className="flex items-start gap-3">
                            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-xs font-bold text-white">
                              {pub.srNo}
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="mb-2 flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-semibold text-indigo-700">
                                  {pub.year}
                                </span>
                                <span className="text-[10px] text-slate-300">
                                  •
                                </span>
                                <span className="text-[10px] font-medium text-blue-700">
                                  {pub.conference.length > 30
                                    ? `${pub.conference.substring(0, 30)}...`
                                    : pub.conference}
                                </span>
                              </div>

                              <h3 className="text-sm font-bold leading-snug text-slate-900">
                                {pub.title}
                              </h3>

                              <div className="mt-2 flex items-start gap-2">
                                <Users
                                  size={13}
                                  className="mt-0.5 shrink-0 text-slate-400"
                                />
                                <p className="text-[11px] leading-relaxed text-slate-500">
                                  {pub.authors.join(", ")}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0 pt-1">
                              {isExpanded ? (
                                <ChevronUp size={18} className="text-slate-400" />
                              ) : (
                                <ChevronDown
                                  size={18}
                                  className="text-slate-400"
                                />
                              )}
                            </div>
                          </div>
                        </button>

                        {/* Expanded Details */}
                        {isExpanded && (
                          <div className="animate-expand border-t border-slate-100 bg-slate-50/60 px-5 pb-5 pt-4 sm:px-6">
                            <div className="space-y-4">
                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                  Conference
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                                  {pub.conference}
                                </p>
                              </div>

                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                  Year
                                </p>
                                <p className="mt-1 text-xs text-slate-700">
                                  {pub.year}
                                </p>
                              </div>

                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                  Publication
                                </p>
                                <p className="mt-1 text-xs leading-relaxed text-slate-700">
                                  {pub.title}
                                </p>
                              </div>

                              <div>
                                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                  Authors / Speakers
                                </p>
                                <div className="mt-2 flex flex-wrap gap-1.5">
                                  {pub.authors.map((author, index) => (
                                    <span
                                      key={index}
                                      className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[10px] text-slate-700"
                                    >
                                      {author}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              <div className="border-t border-slate-200 pt-3">
                                <button
                                  type="button"
                                  onClick={() => copyCitation(pub)}
                                  className="inline-flex items-center gap-1.5 text-[10px] font-medium text-blue-600 transition-colors hover:text-blue-800"
                                >
                                  {copiedId === pub.srNo ? (
                                    <>
                                      <Check
                                        size={14}
                                        className="text-emerald-500"
                                      />
                                      Copied!
                                    </>
                                  ) : (
                                    <>
                                      <Copy size={14} />
                                      Copy Citation
                                    </>
                                  )}
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </section>

  

      {/* Custom Animation Styles */}
      <style>{`
        @keyframes expand {
          from {
            opacity: 0;
            transform: translateY(-8px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-expand {
          animation: expand 0.25s ease-out;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-expand {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}