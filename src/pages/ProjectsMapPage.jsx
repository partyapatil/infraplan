import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, Search, X, RotateCcw, Globe2, Building2, FlaskConical, Layers } from "lucide-react";
import { PROJECTS, CLIENTS, STUDY_TYPES, primaryType } from "../data/projectsData";

const ALL = "all";
const TYPE_KEYS = ["physical", "mathematical", "cfd"];

// Basemap. CARTO needs a free API key (put it in .env as VITE_CARTO_KEY=xxxx).
// Without a key we fall back to Esri's keyless street map.
const CARTO_KEY = import.meta.env.VITE_CARTO_KEY;
const TILE = CARTO_KEY
  ? {
      url: `https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${CARTO_KEY}`,
      attr: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }
  : {
      url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      attr: "Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ, OpenStreetMap contributors",
    };

/** Moves the map when the visible set, the selection or the reset button changes. */
function MapController({ projects, selected, resetKey }) {
  const map = useMap();
  useEffect(() => {
    if (selected) {
      map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), 8), { duration: 0.8 });
    } else if (projects.length) {
      map.fitBounds(projects.map((p) => [p.lat, p.lng]), { padding: [50, 50], maxZoom: 9 });
    }
  }, [projects, selected, resetKey, map]);
  return null;
}

/**
 * The map sits inside a long page, so scroll-wheel zoom stays off until the
 * visitor clicks the map. This stops the map from hijacking page scrolling.
 */
function ScrollZoomGuard({ onChange }) {
  const map = useMap();
  useEffect(() => {
    map.scrollWheelZoom.disable();
    const on = () => { map.scrollWheelZoom.enable(); onChange(true); };
    const off = () => { map.scrollWheelZoom.disable(); onChange(false); };
    map.on("click", on);
    map.on("mouseout", off);
    return () => { map.off("click", on); map.off("mouseout", off); };
  }, [map, onChange]);
  return null;
}

export default function ProjectsMapSection() {
  const [country, setCountry] = useState(ALL);
  const [type, setType] = useState(ALL);
  const [query, setQuery] = useState("");
  const [client, setClient] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [resetKey, setResetKey] = useState(0);
  const [zoomOn, setZoomOn] = useState(false);
  const markerRefs = useRef({});

  const totals = useMemo(() => {
    const countries = new Set(PROJECTS.map((p) => p.country));
    const clients = new Set(PROJECTS.map((p) => p.client).filter(Boolean));
    const byType = {};
    TYPE_KEYS.forEach((t) => (byType[t] = PROJECTS.filter((p) => p.types.includes(t)).length));
    return { projects: PROJECTS.length, countries: countries.size, clients: clients.size, byType };
  }, []);

  const countryCounts = useMemo(() => {
    const c = {};
    PROJECTS.forEach((p) => (c[p.country] = (c[p.country] || 0) + 1));
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter(
      (p) =>
        (country === ALL || p.country === country) &&
        (type === ALL || p.types.includes(type)) &&
        (!client || p.client === client) &&
        (!q || p.name.toLowerCase().includes(q) || (p.client || "").toLowerCase().includes(q))
    );
  }, [country, type, client, query]);

  const directory = useMemo(() => {
    const byClient = {};
    visible.forEach((p) => {
      if (p.client) (byClient[p.client] ||= []).push(p);
    });
    const byCountry = {};
    Object.entries(byClient).forEach(([name, projects]) => {
      (byCountry[CLIENTS[name] || "Other"] ||= []).push({ name, projects });
    });
    return Object.entries(byCountry)
      .sort(([a], [b]) => (a === "India" ? -1 : b === "India" ? 1 : a.localeCompare(b)))
      .map(([c, list]) => [c, list.sort((a, b) => a.name.localeCompare(b.name))]);
  }, [visible]);

  const selected = visible.find((p) => p.id === selectedId) || null;

  useEffect(() => {
    if (!selectedId) return;
    const t = setTimeout(() => markerRefs.current[selectedId]?.openPopup(), 850);
    return () => clearTimeout(t);
  }, [selectedId]);

  const hasFilters = country !== ALL || type !== ALL || query || client;
  const clearAll = () => {
    setCountry(ALL);
    setType(ALL);
    setQuery("");
    setClient(null);
    setSelectedId(null);
    setResetKey((k) => k + 1);
  };

  const chip = (active) =>
    `inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
      active
        ? "border-blue-700 bg-blue-700 text-white shadow-sm"
        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-700"
    }`;

  return (
    <section
      id="projects-map"
      className="relative overflow-hidden border-t border-slate-200 bg-slate-50 px-5 py-16 sm:px-8 lg:px-12 lg:py-20"
    >
      <style>{`
        .pm-map .leaflet-container { font-family: inherit; background: #e8eef3; }
        .pm-map .leaflet-popup-content-wrapper { border-radius: 14px; box-shadow: 0 12px 32px rgba(15,23,42,.22); padding: 0; }
        .pm-map .leaflet-popup-content { margin: 0; }
        .pm-map .leaflet-popup-tip { box-shadow: none; }
        .pm-map .leaflet-bar { border: none; box-shadow: 0 4px 14px rgba(15,23,42,.18); border-radius: 10px; overflow: hidden; }
        .pm-map .leaflet-bar a { width: 34px; height: 34px; line-height: 34px; color: #334155; }
        .pm-map .leaflet-tooltip { border: none; border-radius: 8px; padding: 4px 9px; font-size: 12px; font-weight: 600; color: #0f172a; box-shadow: 0 4px 12px rgba(15,23,42,.2); }
        .pm-scroll::-webkit-scrollbar { width: 6px; }
        .pm-scroll::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 6px; }
      `}</style>

      <div className="mx-auto max-w-7xl">
        {/* ---------- Header + stats ---------- */}
        <div className="mx-auto mb-10 max-w-3xl text-center">
          <span className="inline-flex items-center rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
            Our Work
          </span>
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Projects &amp; Clients
          </h2>
          <p className="mt-3 text-slate-600">
            Model studies delivered across India and abroad. Explore the map or look up a client.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: FlaskConical, value: totals.projects, label: "Projects" },
            { icon: Globe2, value: totals.countries, label: "Countries" },
            { icon: Building2, value: totals.clients, label: "Clients" },
            { icon: Layers, value: 3, label: "Study types" },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white">
                <Icon size={19} />
              </span>
              <span>
                <span className="block text-2xl font-bold leading-none text-slate-900">{value}</span>
                <span className="text-xs text-slate-500">{label}</span>
              </span>
            </div>
          ))}
        </div>

        {/* ---------- Filters ---------- */}
        <div className="mb-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 w-14 text-xs font-semibold text-slate-500">Country</span>
            <button className={chip(country === ALL)} onClick={() => setCountry(ALL)}>
              All <span className="opacity-60">{totals.projects}</span>
            </button>
            {countryCounts.map(([c, n]) => (
              <button key={c} className={chip(country === c)} onClick={() => setCountry(c)}>
                {c} <span className="opacity-60">{n}</span>
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="mr-1 w-14 text-xs font-semibold text-slate-500">Study</span>
            <button className={chip(type === ALL)} onClick={() => setType(ALL)}>All</button>
            {TYPE_KEYS.map((t) => (
              <button key={t} className={chip(type === t)} onClick={() => setType(type === t ? ALL : t)}>
                <span className="h-2.5 w-2.5 rounded-full ring-2 ring-white" style={{ background: STUDY_TYPES[t].color }} />
                {STUDY_TYPES[t].label}
                <span className="opacity-60">{totals.byType[t]}</span>
              </button>
            ))}

            <div className="ml-auto flex w-full items-center gap-3 sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search project or client"
                  className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-blue-400 focus:bg-white focus:ring-2 focus:ring-blue-100"
                />
              </div>
              {hasFilters && (
                <button onClick={clearAll} className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-800">
                  <X size={14} /> Clear
                </button>
              )}
            </div>
          </div>
        </div>

        <p className="mb-3 text-sm text-slate-600">
          Showing <span className="font-bold text-slate-900">{visible.length}</span> of {totals.projects} projects
        </p>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_370px]">
          {/* ---------- MAP ---------- */}
          <div className="pm-map relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-md shadow-slate-900/5">
            <div className="h-[460px] sm:h-[540px] lg:h-[640px]">
              <MapContainer
                center={[22, 80]}
                zoom={4}
                minZoom={3}
                scrollWheelZoom={false}
                worldCopyJump
                className="h-full w-full"
              >
                <TileLayer url={TILE.url} attribution={TILE.attr} maxZoom={19} />
                <ScrollZoomGuard onChange={setZoomOn} />
                <MapController projects={visible} selected={selected} resetKey={resetKey} />

                {visible.map((p) => {
                  const t = primaryType(p);
                  const color = STUDY_TYPES[t].color;
                  const isSel = p.id === selectedId;
                  return (
                    <span key={p.id}>
                      <CircleMarker
                        center={[p.lat, p.lng]}
                        radius={isSel ? 20 : 13}
                        interactive={false}
                        pathOptions={{ stroke: false, fillColor: color, fillOpacity: isSel ? 0.3 : 0.18 }}
                      />
                      <CircleMarker
                        ref={(el) => (markerRefs.current[p.id] = el)}
                        center={[p.lat, p.lng]}
                        radius={isSel ? 9 : 7}
                        pathOptions={{ color: "#ffffff", weight: 2.5, fillColor: color, fillOpacity: 1 }}
                        eventHandlers={{ click: () => setSelectedId(p.id) }}
                      >
                        <Tooltip direction="top" offset={[0, -8]}>{p.name}</Tooltip>
                        <Popup closeButton={false} minWidth={230} maxWidth={280}>
                          <div>
                            <div className="h-1.5 rounded-t-[14px]" style={{ background: color }} />
                            <div className="p-4">
                              <p className="text-sm font-bold leading-snug text-slate-900">{p.name}</p>
                              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                                <MapPin size={11} />
                                {[p.state, p.country].filter(Boolean).join(", ")}
                              </p>
                              {p.client && (
                                <p className="mt-3 text-xs text-slate-500">
                                  Client
                                  <span className="mt-0.5 block text-sm font-semibold text-slate-800">{p.client}</span>
                                </p>
                              )}
                              <div className="mt-3 flex flex-wrap gap-1.5">
                                {p.types.length ? (
                                  p.types.map((x) => (
                                    <span key={x} className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white" style={{ background: STUDY_TYPES[x].color }}>
                                      {STUDY_TYPES[x].label}
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-xs text-slate-400">Study type not added yet</span>
                                )}
                              </div>
                            </div>
                          </div>
                        </Popup>
                      </CircleMarker>
                    </span>
                  );
                })}
              </MapContainer>
            </div>

            {/* Legend */}
            <div className="absolute bottom-4 left-4 z-[1000] rounded-xl bg-white/95 px-3.5 py-2.5 text-xs shadow-lg backdrop-blur">
              <p className="mb-1.5 font-semibold text-slate-700">Study type</p>
              <ul className="space-y-1">
                {[...TYPE_KEYS, "untagged"].map((t) => (
                  <li key={t} className="flex items-center gap-2 text-slate-600">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: STUDY_TYPES[t].color }} />
                    {STUDY_TYPES[t].label}
                  </li>
                ))}
              </ul>
            </div>

            {/* Reset view */}
            <button
              onClick={() => { setSelectedId(null); setResetKey((k) => k + 1); }}
              className="absolute right-4 top-4 z-[1000] inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-lg transition hover:text-blue-700"
            >
              <RotateCcw size={13} /> Reset view
            </button>

            {/* Scroll-zoom hint */}
            {!zoomOn && (
              <div className="pointer-events-none absolute bottom-4 right-4 z-[1000] rounded-full bg-slate-900/75 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur">
                Click the map to enable scroll zoom
              </div>
            )}

            {visible.length === 0 && (
              <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-white/70 backdrop-blur-sm">
                <div className="rounded-2xl bg-white p-6 text-center shadow-xl">
                  <p className="font-semibold text-slate-900">No projects match these filters</p>
                  <button onClick={clearAll} className="mt-3 text-sm font-semibold text-blue-700">Clear filters</button>
                </div>
              </div>
            )}
          </div>

          {/* ---------- CLIENT DIRECTORY ---------- */}
          <aside className="flex h-[460px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md shadow-slate-900/5 sm:h-[540px] lg:h-[640px]">
            <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
              <Building2 size={17} className="text-blue-700" />
              <h3 className="text-base font-bold text-slate-900">Client directory</h3>
              {client && (
                <button
                  onClick={() => setClient(null)}
                  className="ml-auto inline-flex max-w-[150px] items-center gap-1 truncate rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700"
                >
                  <span className="truncate">{client}</span> <X size={12} className="shrink-0" />
                </button>
              )}
            </div>

            <div className="pm-scroll flex-1 overflow-y-auto px-3 py-3">
              {directory.length === 0 && (
                <p className="py-10 text-center text-sm text-slate-500">No clients for these filters.</p>
              )}

              {directory.map(([c, list]) => (
                <div key={c} className="mb-5">
                  <p className="mb-2 px-2 text-xs font-semibold text-slate-400">
                    {c} · {list.length} {list.length === 1 ? "client" : "clients"}
                  </p>
                  <ul className="space-y-1.5">
                    {list.map(({ name, projects }) => {
                      const active = client === name;
                      return (
                        <li key={name} className={`rounded-xl border transition ${active ? "border-blue-200 bg-blue-50/60" : "border-transparent hover:bg-slate-50"}`}>
                          <button
                            onClick={() => { setSelectedId(null); setClient(active ? null : name); }}
                            className="flex w-full items-center gap-3 px-3 py-2.5 text-left"
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 text-xs font-bold text-white">
                              {name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase()}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold text-slate-900">{name}</span>
                              <span className="text-xs text-slate-500">
                                {projects.length} {projects.length === 1 ? "project" : "projects"}
                              </span>
                            </span>
                          </button>

                          <ul className="pb-2 pl-[3.75rem] pr-3">
                            {projects.map((p) => (
                              <li key={p.id}>
                                <button
                                  onClick={() => setSelectedId(p.id)}
                                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1 text-left text-xs transition hover:bg-white hover:text-blue-700 ${
                                    selectedId === p.id ? "bg-white font-bold text-blue-700 shadow-sm" : "text-slate-600"
                                  }`}
                                >
                                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: STUDY_TYPES[primaryType(p)].color }} />
                                  <span className="truncate">{p.name}</span>
                                </button>
                              </li>
                            ))}
                          </ul>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}