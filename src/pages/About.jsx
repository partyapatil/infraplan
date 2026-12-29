import {
  Building2,
  Target,
  Eye,
  Droplets,
  Microscope,
  MapPin,
  CheckCircle,
} from "lucide-react";

import aboutmob from "../assets/aboutmob.jpg";
import aboutdek from "../assets/aboutdek.jpg";

import ProjectMapSection from "../components/ProjectMapSection";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white font-sans text-slate-800 antialiased">
      {/* =========================================================
          HERO SECTION
      ========================================================= */}
      <section className="relative w-full overflow-hidden">
        {/* ================= DESKTOP VIEW (lg+) ================= */}
        <div className="relative hidden w-full lg:block">
          {/* Desktop background image — full width, natural ratio, no top cut */}
          <img
            src={aboutdek}
            alt="About InfraPlan"
            fetchPriority="high"
            loading="eager"
            decoding="async"
            className="block h-auto w-full"
          />

          {/* Left Text Overlay */}
          <div className="absolute inset-y-0 left-0 z-10 flex w-[36%] flex-col justify-center pl-[4.2%] pr-4">
            <h1 className="text-[clamp(1.8rem,3.1vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
              About <span className="text-[#38bdf8]">Us</span>
            </h1>

            <p className="mt-4 max-w-md text-[clamp(0.78rem,1.05vw,1.05rem)] font-normal leading-relaxed text-white/90">
              One group for water infrastructure: engineering, hydraulic
              studies and software
            </p>
          </div>
        </div>

        {/* ================= MOBILE VIEW (< lg) ================= */}
        <div className="relative flex min-h-[420px] w-full items-center overflow-hidden sm:min-h-[480px] lg:hidden">
          {/* Mobile background image */}
          <div
            className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url("${aboutmob}")` }}
          />

          {/* Dark overlay for readability */}
          <div className="absolute inset-0 z-[1] bg-gradient-to-r from-slate-950/85 via-slate-950/60 to-slate-950/30" />

          {/* Mobile Content */}
          <div className="relative z-10 w-full max-w-md px-6 py-10 sm:px-10">
            <h1 className="text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">
              About <span className="text-[#38bdf8]">Us</span>
            </h1>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/90 sm:text-base">
              One group for water infrastructure: engineering, hydraulic
              studies and software
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          MISSION & VISION
      ========================================================= */}
      <section className="border-b border-slate-100 bg-white px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-3">
          <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-xl sm:p-8">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-600/20 transition-transform group-hover:scale-110">
              <Droplets size={28} />
            </div>
            <h3 className="mb-3 text-xl font-bold text-slate-900 sm:text-2xl">
              Team InfraPlan
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Dedicated to plan, create and manage reliable and efficient
              water infrastructure.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-xl sm:p-8">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-600/20 transition-transform group-hover:scale-110">
              <Target size={28} />
            </div>
            <h3 className="mb-3 text-xl font-bold text-slate-900 sm:text-2xl">
              Our Mission
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Providing technical services to build robust water
              infrastructure, by integrating best practices, technical
              know-how and social entrepreneurship.
            </p>
          </div>

          <div className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-xl sm:p-8">
            <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-600 to-blue-700 text-white shadow-lg shadow-cyan-600/20 transition-transform group-hover:scale-110">
              <Eye size={28} />
            </div>
            <h3 className="mb-3 text-xl font-bold text-slate-900 sm:text-2xl">
              Our Vision
            </h3>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Deploy a scientific approach towards Sustainable
              Infrastructure Growth.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          COMPANY OVERVIEW
      ========================================================= */}
      <section className="border-y border-slate-100 bg-slate-50/50 px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <span className="text-xs font-semibold uppercase tracking-widest text-blue-700">
              Who We Are
            </span>
            <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              Building Water Infrastructure{" "}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Excellence
              </span>
            </h2>
            <p className="mx-auto mt-2 max-w-3xl text-sm leading-relaxed text-slate-500">
              InfraPlan group offers a wide range of services in Water
              Supply, Hydro-Power, Development Planning, GIS, Waste-water,
              Irrigation, and Software Development.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* InfraPlan Engineering Services */}
            <div className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
              <div className="h-1.5 bg-gradient-to-r from-blue-600 to-blue-800" />
              <div className="p-6 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700 transition-transform group-hover:scale-110">
                    <Building2 size={24} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                    InfraPlan Engineering Services Pvt. Ltd.
                  </h3>
                </div>
                <ul className="space-y-3">
                  {[
                    "Civil, Electrical, Instrumentation and Mechanical Contractors for Drinking Water Supply Projects.",
                    "New Schemes.",
                    "Reforms, Renovation and Rehabilitation.",
                    "NRW Reduction.",
                    "Renewable Energy - Solar Installations/Systems.",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-slate-600"
                    >
                      <CheckCircle
                        size={18}
                        className="mt-0.5 shrink-0 text-blue-600"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Sigma InfraPlan Engineering */}
            <div className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl">
              <div className="h-1.5 bg-gradient-to-r from-cyan-600 to-blue-800" />
              <div className="p-6 sm:p-8">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700 transition-transform group-hover:scale-110">
                    <Microscope size={24} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                    Sigma InfraPlan Engineering Pvt. Ltd.
                  </h3>
                </div>
                <ul className="space-y-3">
                  {[
                    "Hydraulic laboratory for physical and mathematical model studies and hydraulic designs – 'InfraPlan Hydraulic Laboratory' at Pune, Maharashtra.",
                    "Online Toolkit for design, operation and management of drinking water supply schemes.",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-slate-600"
                    >
                      <CheckCircle
                        size={18}
                        className="mt-0.5 shrink-0 text-cyan-600"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          REACH & OTHER ACTIVITIES
      ========================================================= */}
      <section className="bg-white px-5 py-16 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8">
          {/* Reach */}
          <div className="group rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-teal-50/50 p-6 transition-all duration-500 hover:-translate-y-2 hover:shadow-xl sm:p-8">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 transition-transform group-hover:scale-110">
                <MapPin size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">
                Our Reach
              </h3>
            </div>
            <p className="mb-6 text-sm leading-relaxed text-slate-600 sm:text-base">
              InfraPlan has a wide coverage area, covering multiple towns
              and villages, and has completed projects in various states
              and countries.
            </p>
            <div className="flex flex-wrap gap-3">
              {[
                "Multiple Towns",
                "Villages",
                "Various States",
                "International",
              ].map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-emerald-200 bg-white px-4 py-2 text-xs font-medium text-emerald-700 shadow-sm sm:text-sm"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <ProjectMapSection />
    </div>
  );
}