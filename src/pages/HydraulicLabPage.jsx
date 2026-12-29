import { useState, useRef, useEffect } from "react";
import {
  MapPin,
  ChevronDown,
  CheckCircle,
  ArrowRight,
  Microscope,
  Calculator,
  Waves,
  ChevronRight,
  Play,
  Pause,
  Maximize2,
  Volume2,
  VolumeX,
  FlaskConical,
  ExternalLink,
  Minimize2,
  Boxes,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import lab1 from "../assets/labdekstop.jpg";
import labmobile from "../assets/labmobile.jpg";
// import lab1 from "../assets/lab4.jpg";

import ProjectMapSection from "../components/ProjectMapSection";

const last4 =
  "https://res.cloudinary.com/ddpunpqre/image/upload/f_auto,q_auto,w_1600/v1792996868/last4_c7xo75_2_lahfuj.jpg";

import ProjectsMapSection from "../pages/ProjectsMapPage";// remove this line:
// import heroVideo from "../assets/videos/hydrolicVideo.mp4";

// add this instead:
// const heroVideo = "https://res.cloudinary.com/ddpunpqre/video/upload/v1791533589/COMP150MB_1_e2utgv.mp4";

const heroVideo =
  "https://res.cloudinary.com/mf9dwa3m/video/upload/v1798538349/qcmljwoe90pju9qzxgrc.mp4";

const showcaseImages = [
  "https://res.cloudinary.com/ddpunpqre/image/upload/v1791528941/infraplan/projects/j48afemc2ju0ltuchooy.png",
  "https://res.cloudinary.com/ddpunpqre/image/upload/v1791537010/infraplan/projects/dn5plqqfv3csuyohpyyc.jpg",
  // "https://res.cloudinary.com/ddpunpqre/image/upload/v1791541557/infraplan/projects/rghh3fjexnus88nakzzw.png",
  "https://res.cloudinary.com/ddpunpqre/image/upload/v1792996516/1_1_mqn4ii.jpg",
];

const modelStudies = {
  physicalModels: [
    {
      id: 1,
      title: "Two-Dimensional Sectional Physical Model For Spillway",
      purpose:
        "To evaluate the hydraulic performance of a single, representative spillway block, bay or section.",
      application:
        "Used for verifying discharge capacity, rating curves, pressure distribution along the chute, identifying cavitation potential, and testing the efficiency of energy dissipators (e.g., Flip / ski jump bucket, stilling basins, baffle blocks, end sills).",
    },
    {
      id: 2,
      title:
        "Three-Dimensional Comprehensive Model For Spillway / Barrage And Intake",
      purpose:
        "To evaluate three-dimensional flow interactions for a complete spillway / barrage.",
      application:
        "Assessing discharging capacity, Essential for assessing complex flow patterns such as flow concentration, asymmetric approach conditions, interactions between intake structures and spillways during combined operations, and downstream river morphology/plunge pool formation.\n\nA part comprehensive model may also be modelled to reproduce representative few bays out of multiple bays, in case of large barrages.",
    },
    {
      id: 3,
      title: "Physical Model For Aeration Studies",
      purpose:
        "To study air entrainment and the prevention of cavitation damage on spillway surfaces.",
      application:
        "Used to design and optimize aeration ramps or offsets to introduce air into the flow, thereby protecting concrete surfaces from cavitation at high velocities.",
    },
    {
      id: 4,
      title:
        "Physical Model For Evaluating Hydro-Dynamic Forces On Gates (Uplift And Downpull)",
      purpose:
        "To measure the hydro-dynamic forces acting on gates during operation.",
      application:
        "Used to assess hydrodynamic uplift and downpull forces to verify corresponding hoist capacities, and flow conditions within gate wells. It may also be used in some cases to assess suitability of aeration provisions.",
    },
    {
      id: 5,
      title:
        "Physical Model Combined With Mathematical Model For Sediment Flushing",
      purpose:
        "To utilize the strengths of both methods—numerical models for long-term sediment deposition predictions and physical models for visualization and operational optimization.",
      application:
        "Mathematical models establish the timing and frequency of flushing based on deposition rates; physical models are then used to optimize flushing methodology (e.g., drawdown flushing), flushing discharge, and the efficacy of flushing tunnels or sediment outlets. The parameters such as, optimum flushing discharge, time required for flushing, quantity of sediments getting flushed are recommended based on studies.",
    },
  ],

  mathematicalModels: [
    {
      id: 101,
      title: "Mathematical Model For Sediment Studies (2D)",
      purpose:
        "To perform one-dimensional or advanced 2D hydraulic simulations, such as water surface profile computation and transient analysis.",
      application:
        "Used for flood propagation studies, dam breach analysis, and transient analysis for load rejection/acceptance scenarios to predict water levels and Manning's n values across river reaches.",
    },
    {
      id: 102,
      title: "HEC-RAS Models For Specific Hydraulic Analysis",
      purpose:
        "To evaluate three-dimensional flow interactions for a complete spillway / barrage.",
      application:
        "Assessing discharging capacity, Essential for assessing complex flow patterns such as flow concentration, asymmetric approach conditions, interactions between intake structures and spillways during combined operations, and downstream river morphology/plunge pool formation.\n\nA part comprehensive model may also be modelled to reproduce representative few bays out of multiple bays, in case of large barrages.",
    },
    {
      id: 103,
      title: "Transient Studies",
      purpose:
        "Transient studies are conducted to evaluate the hydraulic performance of the water conductor system- including the surge tank, headrace/tailrace tunnels and intake structures- during abrupt changes in operating conditions. The primary goal is to ensure that pressure fluctuations, water level oscillations, and mass surges remain within safe design limits during transitions between different operational modes (generations, pumping, and load changes).",
      application:
        "These studies confirm the design adequacy of the surge tank and water conductor tunnels, ensuring that neither high-pressure transients nor deep vaccum conditions threaten the structural integrity of the project during routine or emergency operations.",
    },
    {
      id: 104,
      title: "CFD Studies For Spillway, Aerator, Energy Dissipator, Etc.",
      purpose:
        "To provide high-resolution visualization of flow fields, pressure distribution, and velocity vectors.",
      application:
        "Used for preliminary hydraulic optimization, cavitation risk assessment, and detailed analysis of flow behavior over spillway piers, gate bays, and within energy dissipation basins without the immediate need for physical model construction.\n\nIHL is now adopting a complementary approach that integrates CFD studies with physical modelling: CFD analyses are utilized to optimize spillway and structure geometry by evaluating various modifications. Once the geometry is finalized through CFD, it is validated on a physical model, ensuring accuracy while significantly reducing project time and cost.",
    },
    {
      id: 105,
      title:
        "CFD Studies For Vibration Analysis Of Gates Coupled With Finite Element Analysis (FEA)",
      purpose:
        "To perform fluid-structure interaction (FSI) analysis by combining fluid dynamic results (CFD) with structural response simulations (FEA).",
      application:
        "Used to determine the structural integrity of gates under operational loads, assessing fatigue, stress, and vibration responses caused by hydrodynamic pressure fluctuations.",
    },
  ],
};

// Hydraulic structures data
const structures = [
  {
    name: "Spillways",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626017/spillway_k6jhum.jpg",
  },
  {
    name: "Energy Dissipator",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626013/energy-dessipator_gzfw0q.png",
  },
  {
    name: "Power Intakes",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626015/power-intakes_z3xgnx.jpg",
  },
  {
    name: "De-silting Basins",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626013/De-silting-Basins_iek22c.jpg",
  },
  {
    name: "Head Race Tunnels",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626014/Head-race_cotq8m.jpg",
  },
  {
    name: "Gates",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626014/Gates_tnlxmt.jpg",
  },
  {
    name: "Canals",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626800/cannel_mpl9eo.jpg",
  },
  {
    name: "Bridges",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626012/bridges-1_d0po6t.jpg",
  },
];

const designStudies = [
  {
    name: "River Training",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626059/River-Engineering_tdzftl.jpg",
  },
  {
    name: "Safe Grade Elevation",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626060/Safe-Grade-Elevation_iwssbe.jpg",
  },
  {
    name: "Flood Modelling",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626057/Flood-Modeling_rxakkk.jpg",
  },
  {
    name: "Watershed Evaluation",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626062/Watershed-Evalution_ar69rs.jpg",
  },
  {
    name: "Integrated Reservoir Operation",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626058/Integrated-Reservoir-Operation_gmpobi.jpg",
  },
  {
    name: "Dam Break Analysis",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626056/Dam-Break-Analysis_tvavuu.jpg",
  },
  {
    name: "Sedimentation Studies",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626061/Sedimentation-Studies_k2xzk5.jpg",
  },
  {
    name: "Coastal Engineering",
    image:
      "https://res.cloudinary.com/ddpunpqre/image/upload/v1791626055/Coastal_Engineering_z6ubei.jpg",
  },
];
export default function HydraulicLabPage() {
  const navigate = useNavigate();

  const [expandedCards, setExpandedCards] = useState({});
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);
  const [isMuted, setIsMuted] = useState(true);

  const videoRef = useRef(null);
  const videoContainerRef = useRef(null);

  const toggleCard = (id) => {
    setExpandedCards((prev) => ({
      [id]: !prev[id],
    }));
  };

  const toggleMute = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      const newMutedState = !video.muted;
      video.muted = newMutedState;
      setIsMuted(newMutedState);

      if (video.paused) {
        await video.play();
      }
    } catch (error) {
      console.error("Audio error:", error);
    }
  };

  const toggleVideo = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      if (video.paused) {
        await video.play();
      } else {
        video.pause();
      }
    } catch (error) {
      console.error("Video playback error:", error);
    }
  };

  const toggleVideoFullscreen = async () => {
    const container = videoContainerRef.current;
    if (!container) return;

    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };

  const handleWatchFullFilm = async () => {
    const video = videoRef.current;
    if (video) {
      try {
        video.muted = false;
        setIsMuted(false);
        if (video.paused) {
          await video.play();
        }
      } catch (error) {
        console.error("AUDIO/PLAY ERROR:", error);
      }
    }
    await toggleVideoFullscreen();
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsVideoFullscreen(!!document.fullscreenElement);
      document.body.style.overflow = document.fullscreenElement
        ? "hidden"
        : "";
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);

    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.body.style.overflow = "";
    };
  }, []);

  return (
    <div className="min-h-screen bg-white font-sans text-slate-800 antialiased">
      {/* =========================================================
          HERO SECTION
      ========================================================= */}
  {/* =========================================================
    HERO SECTION — ZERO CROP (SHOWS FULL IMAGE)
========================================================= */}
<section
  ref={videoContainerRef}
  className={`relative w-full overflow-hidden ${
    isVideoFullscreen
      ? "fixed inset-0 z-[9999] flex h-screen w-screen items-center justify-center bg-black p-0"
      : ""
  }`}
>
  {/* FULLSCREEN MODE */}
  {isVideoFullscreen ? (
    <div className="relative flex h-full w-full items-center justify-center bg-black">
      <button
        type="button"
        onClick={toggleVideoFullscreen}
        aria-label="Exit fullscreen"
        className="fixed right-5 top-5 z-[10000] flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-white/20"
      >
        <Minimize2 size={19} />
      </button>

      <video
        ref={videoRef}
        className="h-full w-full bg-black object-contain"
        autoPlay
        muted={isMuted}
        playsInline
        loop
        preload="auto"
        controls={false}
        onPlay={() => setIsVideoPlaying(true)}
        onPause={() => setIsVideoPlaying(false)}
        onEnded={() => setIsVideoPlaying(false)}
      >
        <source src={heroVideo} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

      <div className="pointer-events-none absolute bottom-24 left-6 right-6 z-20 text-white sm:left-10 sm:right-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-blue-300">
          Infraplan · Engineering & Infrastructure
        </p>
        <h2 className="mt-2 max-w-3xl text-2xl font-bold sm:text-4xl">
          Engineering Tomorrow's Infrastructure
        </h2>
        <p className="mt-2 text-sm text-white/60">
          Watch our latest project showcase
        </p>
      </div>

      {!isVideoPlaying && (
        <button
          type="button"
          onClick={toggleVideo}
          aria-label="Play video"
          className="absolute left-1/2 top-1/2 z-30 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white shadow-2xl backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-white/30"
        >
          <Play size={30} className="ml-1" fill="white" />
        </button>
      )}

      <div className="absolute bottom-5 left-6 right-6 z-30 flex items-center justify-between sm:left-10 sm:right-10">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleVideo}
            aria-label={isVideoPlaying ? "Pause video" : "Play video"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-black/55 active:scale-95"
          >
            {isVideoPlaying ? (
              <Pause size={16} strokeWidth={2.2} />
            ) : (
              <Play
                size={16}
                strokeWidth={2.2}
                className="ml-0.5"
                fill="currentColor"
              />
            )}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute video" : "Mute video"}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-black/55 active:scale-95"
          >
            {isMuted ? (
              <VolumeX size={16} strokeWidth={2.2} />
            ) : (
              <Volume2 size={16} strokeWidth={2.2} />
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={toggleVideoFullscreen}
          aria-label="Exit fullscreen"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-black/55 active:scale-95"
        >
          <Minimize2 size={16} strokeWidth={2.2} />
        </button>
      </div>
    </div>
  ) : (
    <>
      {/* DESKTOP VIEW — FULL IMAGE, NO TOP CUT */}
      <div className="relative hidden w-full lg:block">
        <img
          src={lab1}
          alt="Infraplan Hydraulic Laboratory"
          fetchPriority="high"
          loading="eager"
          decoding="async"
          className="block h-auto w-full"
        />

        {/* Left Content Overlay */}
        <div className="absolute inset-y-0 left-0 z-10 flex w-[44%] flex-col justify-center pl-[5.5%] pr-4">
          <h1 className="text-[clamp(1.6rem,2.9vw,3.3rem)] font-bold leading-[1.12] tracking-tight text-white">
            Infraplan <span className="text-[#38bdf8]">Hydraulic</span>
            <br />
            Laboratory
          </h1>

          <p className="mt-4 text-sm font-medium text-white/90 sm:text-base lg:text-lg">
            Chandkhed, Pune, Maharashtra
          </p>

          {/* Video Preview Card */}
          <div
            onClick={handleWatchFullFilm}
            className="group relative mt-7 aspect-[1.65/1] w-[86%] max-w-[460px] cursor-pointer overflow-hidden rounded-xl border-2 border-white/85 bg-black shadow-2xl"
          >
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              autoPlay
              muted={isMuted}
              playsInline
              loop
              preload="auto"
              controls={false}
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
              onEnded={() => setIsVideoPlaying(false)}
            >
              <source src={heroVideo} type="video/mp4" />
              Your browser does not support the video tag.
            </video>

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleWatchFullFilm();
              }}
              className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-slate-900/85 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md transition hover:scale-[1.03] hover:bg-slate-900 sm:text-xs"
            >
              <Play size={11} fill="currentColor" />
              <span>Watch full film</span>
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE VIEW */}
      <div className="relative flex min-h-[520px] w-full items-center overflow-hidden sm:min-h-[600px] lg:hidden">
        <div
          className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url("${labmobile}")` }}
        />

        <div className="absolute inset-0 z-[1] bg-gradient-to-b from-slate-950/85 via-slate-950/65 to-slate-950/85" />

        <div className="relative z-10 w-full max-w-md px-6 py-8 sm:px-10">
          <h1 className="text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-4xl">
            Infraplan <span className="text-[#38bdf8]">Hydraulic</span>
            <br />
            Laboratory
          </h1>

          <p className="mt-3 flex items-center gap-2 text-sm font-medium text-white/90">
            <MapPin size={15} className="shrink-0 text-sky-300" />
            <span>Chandkhed, Pune, Maharashtra</span>
          </p>

          <div
            onClick={handleWatchFullFilm}
            className="relative mt-6 aspect-[1.65/1] w-full max-w-[340px] cursor-pointer overflow-hidden rounded-xl border-2 border-white/85 bg-black shadow-2xl"
          >
            <video
              ref={videoRef}
              className="h-full w-full object-cover"
              autoPlay
              muted={isMuted}
              playsInline
              loop
              preload="auto"
              controls={false}
              onPlay={() => setIsVideoPlaying(true)}
              onPause={() => setIsVideoPlaying(false)}
              onEnded={() => setIsVideoPlaying(false)}
            >
              <source src={heroVideo} type="video/mp4" />
              Your browser does not support the video tag.
            </video>

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleWatchFullFilm();
              }}
              className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-slate-900/85 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md"
            >
              <Play size={11} fill="currentColor" />
              <span>Watch full film</span>
            </button>
          </div>
        </div>
      </div>
    </>
  )}
</section>

      {/* Hydraulic Engineering Capabilities */}
      <section className="px-5 sm:px-8 lg:px-12 py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-14">
            <span className="inline-flex items-center rounded-full bg-blue-100 px-4 py-2 text-sm font-semibold text-blue-700">
              Our Expertise
            </span>
            <h2 className="mt-5 text-4xl font-bold text-slate-900">
              Hydraulic Engineering Capabilities
            </h2>
            <p className="mt-4 max-w-3xl mx-auto text-slate-600">
              Advanced hydraulic modelling, simulation and engineering studies
              for dams, canals, spillways, reservoirs and river systems.
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-10">
            {/* Left Card */}
            <div className="rounded-3xl bg-white border border-slate-200 p-8 shadow-sm">
              <h3 className="text-2xl font-bold text-slate-900 mb-8">
                Modelling Hydraulic Structures
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {structures.map((item) => (
                  <div
                    key={item.name}
                    className="group text-center cursor-pointer"
                  >
                    <div className="overflow-hidden rounded-2xl border border-slate-300">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-28 w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    </div>
                    <h4 className="mt-3 text-sm font-semibold text-slate-800 group-hover:text-blue-700 transition">
                      {item.name}
                    </h4>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Card */}
            <div className="rounded-3xl bg-white border border-slate-200 p-8 shadow-sm">
              <h3 className="text-2xl font-bold text-slate-900 mb-8">
                Design & Simulation Studies
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                {designStudies.map((item) => (
                  <div
                    key={item.name}
                    className="group text-center cursor-pointer"
                  >
                    <div className="overflow-hidden rounded-2xl border border-slate-300">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-28 w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    </div>
                    <h4 className="mt-3 text-sm font-semibold text-slate-800 group-hover:text-blue-700 transition">
                      {item.name}
                    </h4>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Laboratory Overview - Modern Card Design */}
      <section className="px-5 sm:px-8 lg:px-12 py-16 bg-gradient-to-br from-slate-50 via-white to-blue-50/30 border-b border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="group relative p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-md hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all" />
              <div className="relative">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 text-white flex items-center justify-center shadow-lg shadow-blue-600/20 group-hover:scale-110 transition-transform">
                    <Waves size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Physical Hydraulic Model Studies
                  </h3>
                </div>
                <ul className="space-y-3">
                  {[
                    "Laboratory spread over 5 acres for physical model studies",
                    "Water re-circulation system: 350-700 lps discharge with 10m head",
                    "Equipped with instruments for velocity, level, pressure & discharge measurement",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-slate-600"
                    >
                      <CheckCircle
                        size={18}
                        className="text-blue-600 mt-0.5 shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="group relative p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-md hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all" />
              <div className="relative">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-800 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20 group-hover:scale-110 transition-transform">
                    <Calculator size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Mathematical Hydraulic Studies
                  </h3>
                </div>
                <ul className="space-y-3">
                  {[
                    "1-D, 2-D and 3-D simulations for hydraulic phenomena",
                    "Hydro-dynamic, Morpho-dynamic & Sedimentation studies",
                    "Guided by retired CWPRS officers based in Pune",
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 text-sm text-slate-600"
                    >
                      <CheckCircle
                        size={18}
                        className="text-indigo-600 mt-0.5 shrink-0"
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
      {/* Model Studies - Accordion Style with Expandable Cards */}
  
<section className="px-5 sm:px-8 lg:px-12 py-16 bg-gradient-to-br from-slate-50 to-blue-50/30 border-y border-slate-100">
  <div className="max-w-7xl mx-auto">

    <div className="text-center mb-12">
      <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
        Model Studies Conducted at Infraplan Hydraulic Laboratory, Pune,
        India for Various Aspects of the Design Parameters
      </h2>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">

      {/* Physical Models */}
      <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 px-5 py-4">
          <div className="rounded-xl bg-blue-600 p-2 text-white">
            <Waves size={20} />
          </div>

          <h3 className="text-lg font-bold text-slate-900">
            Physical Models
          </h3>

          <span className="rounded-full bg-blue-600/10 px-3 py-1 text-xs font-semibold text-blue-700">
            {modelStudies.physicalModels.length}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 p-3 pb-5">
          {modelStudies.physicalModels.map((item) => (
            <div
              key={item.id}
              className={`overflow-hidden rounded-xl border transition-all ${
                expandedCards[item.id]
                  ? "border-blue-200 bg-blue-50/30"
                  : "border-transparent"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleCard(item.id)}
                className="flex w-full items-center gap-2 px-3 py-3 text-left transition-colors hover:bg-slate-50"
              >
                {expandedCards[item.id] ? (
                  <ChevronDown size={17} className="shrink-0 text-blue-600" />
                ) : (
                  <ChevronRight size={17} className="shrink-0 text-blue-600" />
                )}

                <span className="text-sm font-semibold leading-snug text-slate-900">
                  {item.title}
                </span>
              </button>

              {expandedCards[item.id] && (
                <div className="mx-3 mb-3 rounded-xl border border-blue-100 bg-white p-4 space-y-4">
                  <div>
                    <div className="mb-1 text-xs font-bold uppercase tracking-wider text-blue-600">
                      Purpose
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {item.purpose}
                    </p>
                  </div>

                  <div>
                    <div className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Application
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {item.application}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-blue-100 bg-blue-50 px-5 py-3 text-xs text-slate-600">
          Select a study to explore its purpose and application details.
        </div>
      </div>


      {/* Mathematical Models */}
      <div className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">

        {/* Header */}
        <div className="flex items-center gap-3 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-cyan-50 px-5 py-4">
          <div className="rounded-xl bg-blue-600 p-2 text-white">
            <Calculator size={20} />
          </div>

          <h3 className="text-lg font-bold text-slate-900">
            Mathematical Models
          </h3>

          <span className="rounded-full bg-blue-600/10 px-3 py-1 text-xs font-semibold text-blue-700">
            {modelStudies.mathematicalModels.length}
          </span>
        </div>

        {/* Content */}
        <div className="flex-1 p-3 pb-5">
          {modelStudies.mathematicalModels.map((item) => (
            <div
              key={item.id}
              className={`overflow-hidden rounded-xl border transition-all ${
                expandedCards[item.id]
                  ? "border-blue-200 bg-blue-50/30"
                  : "border-transparent"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleCard(item.id)}
                className="flex w-full items-center gap-2 px-3 py-3 text-left transition-colors hover:bg-slate-50"
              >
                {expandedCards[item.id] ? (
                  <ChevronDown size={17} className="shrink-0 text-blue-600" />
                ) : (
                  <ChevronRight size={17} className="shrink-0 text-blue-600" />
                )}

                <span className="text-sm font-semibold leading-snug text-slate-900">
                  {item.title}
                </span>
              </button>

              {expandedCards[item.id] && (
                <div className="mx-3 mb-3 rounded-xl border border-blue-100 bg-white p-4 space-y-4">
                  <div>
                    <div className="mb-1 text-xs font-bold uppercase tracking-wider text-blue-600">
                      Purpose
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {item.purpose}
                    </p>
                  </div>

                  <div>
                    <div className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                      Application
                    </div>
                    <p className="text-sm leading-relaxed text-slate-600">
                      {item.application}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-blue-100 bg-blue-50 px-5 py-3 text-xs text-slate-600">
          Select a study to explore its purpose and application details.
        </div>
      </div>

    </div>
  </div>
</section>

      {/* =========================================================
    PROJECT SHOWCASE
========================================================= */}
      <section className="relative overflow-hidden border-y border-slate-200 bg-slate-100 px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        {" "}
        {/* Background Decoration */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-40 top-20 h-80 w-80 rounded-full bg-blue-500/5 blur-3xl" />
          <div className="absolute -right-40 bottom-10 h-80 w-80 rounded-full bg-cyan-500/5 blur-3xl" />
          <div className="absolute left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/[0.025] blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl">
          {/* =====================================================
        SECTION HEADER
    ====================================================== */}
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <h2 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Project Showcase
            </h2>
          </div>

          {/* =====================================================
        UNIFIED FEATURED PROJECT CARD
    ====================================================== */}
          {/* =====================================================
    FEATURED PROJECT CARD
====================================================== */}
          <div className="group relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-md shadow-slate-900/5 transition-all duration-500 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/10 sm:p-6">
            {/* Image Grid */}
            {/* Image Grid */}
            <div className="grid h-52 grid-cols-3 gap-2 overflow-hidden rounded-2xl bg-slate-100">
              {showcaseImages.map((image, idx) => (
                <div key={image} className="relative overflow-hidden">
                  <img
                    src={image}
                    alt={`Project showcase ${idx + 1}`}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/30 via-transparent to-transparent" />
                </div>
              ))}
            </div>

            {/* Card Content */}
            <div className="px-2 pb-2 pt-6">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-lg">
                  <Boxes size={20} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Hydraulic Model Studies
                  </h3>
                  <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500">
                    Comprehensive hydraulic modeling services for complex water
                    infrastructure projects.
                  </p>
                </div>
              </div>

              {/* CTA */}
<button
  type="button"
  onClick={() => navigate("/physical-model-studies")}
className="group/btn mt-7 inline-flex w-full max-w-xs items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-blue-600 to-blue-700 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-blue-600/25 transition-all duration-300 hover:-translate-y-1 hover:from-blue-700 hover:to-indigo-700 hover:shadow-xl hover:shadow-blue-700/30">
  Explore Studies
  <ArrowRight
    size={22}
    strokeWidth={2.5}
    className="transition-transform duration-300 group-hover/btn:translate-x-1.5"
  />
</button>
            </div>
          </div>

          {/* =====================================================
        LOCATION MAP & PUBLICATIONS
    ====================================================== */}
          <div className="mx-auto mt-12 w-full max-w-7xl">
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* Location Map */}
              <div className="group relative overflow-hidden rounded-2xl border border-slate-300 bg-white p-7 shadow-md shadow-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-900/10 sm:p-8">
                <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-blue-500/5 blur-3xl transition-opacity duration-300 group-hover:bg-blue-500/10" />
                <div className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-indigo-500/5 blur-3xl" />

                <div className="relative z-10">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100 transition-all duration-300 group-hover:scale-105 group-hover:bg-blue-100">
                    <MapPin size={20} strokeWidth={2} />
                  </div>

                  <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-blue-600">
                    Infraplan Hydraulic Laboratory
                  </p>

                  <h3 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Location Map
                  </h3>

                  <p className="mt-2 text-sm font-medium leading-6 text-slate-600">
                    Chandkhed Village, Tal-Maval,
                    <br />
                    Dist. Pune, Maharashtra, India.
                  </p>

                  <a
                    href="https://www.google.com/maps/place/Infraplan+hydraulic+laboratory/@18.658261,73.652041,201102m/data=!3m1!1e3!4m6!3m5!1s0x3bc2af01a8f265f9:0x6efc32d2aa20348c!8m2!3d18.6583125!4d73.6520625!16s%2Fg%2F11px42nzr1?hl=en-US&entry=ttu&g_ep=EgoyMDI2MTAxMS4wIKXMDSoASAFQAw%3D%3D"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/map mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/30 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2"
                  >
                    View Location
                    <ExternalLink
                      size={13}
                      className="transition-transform duration-300 group-hover/map:translate-x-0.5"
                    />
                  </a>
                </div>
              </div>

              <Link
                to="/hydrolicpublications"
                className="group relative block overflow-hidden rounded-2xl border border-slate-300 bg-white p-7 shadow-md shadow-slate-900/5 transition-all duration-300 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-900/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 sm:p-8"
              >
                <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-indigo-500/5 blur-3xl transition-opacity duration-300 group-hover:bg-indigo-500/10" />
                <div className="pointer-events-none absolute -bottom-20 -left-20 h-48 w-48 rounded-full bg-blue-500/5 blur-3xl" />

                <div className="relative z-10">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 ring-1 ring-indigo-100 transition-all duration-300 group-hover:scale-105 group-hover:bg-indigo-100">
                    <FlaskConical size={20} strokeWidth={2} />
                  </div>

                  <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-indigo-600">
                    Hydraulic Laboratory
                  </p>

                  <h3 className="mt-1.5 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                    Publications
                  </h3>

                  <p className="mt-2 text-sm font-medium leading-6 text-slate-600">
                    Explore research, technical studies
                    <br />
                    and hydraulic engineering publications.
                  </p>

                  <span className="mt-6 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-indigo-600/20 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-lg group-hover:shadow-indigo-600/30">
                    View Publications
                    <ArrowRight
                      size={13}
                      className="transition-transform duration-300 group-hover:translate-x-0.5"
                    />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* <ProjectsMapSection /> */}
      <ProjectMapSection />
      {/* Footer - Consistent with other pages */}

      {/* Animation Styles */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(180deg); }
        }
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-float {
          animation: float linear infinite;
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
        .delay-1000 {
          animation-delay: 1000ms;
        }
        .delay-500 {
          animation-delay: 500ms;
        }
      `}</style>
    </div>
  );
}
