import { useState, useRef, useEffect } from "react";
import {
  Play,
  Maximize2,
  Minimize2,
  X,
  Pause,
  Volume2,
  VolumeX,
} from "lucide-react";
 
import dekstop from "../assets/home9.png";
// import dekstop from "../assets/home7.png";
import mobile from "../assets/home7.png";
 
const heroVideo2 =
  "https://res.cloudinary.com/mf9dwa3m/video/upload/v1796212786/r936y02dbsbpy5fkgrwy.mp4";
 
export default function HeroSection() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
 
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const [isDesktop, setIsDesktop] = useState(
  () => window.matchMedia("(min-width: 1024px)").matches
);
 
useEffect(() => {
  const query = window.matchMedia("(min-width: 1024px)");
  const update = (e) => setIsDesktop(e.matches);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}, []);
 
  const stats = [
    {
      value: "15+",
      label: "Years of excellence",
    },
    {
      value: "150+",
      label: "Projects delivered",
    },
    {
      value: "5+",
      label: "Countries served",
    },
    {
      value: "15+",
      label: "States covered",
    },
  ];
 
  /* ============================================================
     FULLSCREEN CHANGE LISTENER
  ============================================================ */
 
  useEffect(() => {
    const handleFullscreenChange = () => {
      const fullscreenElement =
        document.fullscreenElement ||
        document.webkitFullscreenElement ||
        document.msFullscreenElement;
 
      setIsFullscreen(!!fullscreenElement);
 
      document.body.style.overflow = fullscreenElement ? "hidden" : "";
    };
 
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener(
      "webkitfullscreenchange",
      handleFullscreenChange
    );
    document.addEventListener(
      "MSFullscreenChange",
      handleFullscreenChange
    );
 
    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
      document.removeEventListener(
        "MSFullscreenChange",
        handleFullscreenChange
      );
 
      document.body.style.overflow = "";
    };
  }, []);
 
  /* ============================================================
     CLEANUP BODY OVERFLOW
  ============================================================ */
 
  useEffect(() => {
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
 
  /* ============================================================
     TOGGLE FULLSCREEN
  ============================================================ */
 
  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        const element = containerRef.current;
        if (!element) return;
 
        if (element.requestFullscreen) {
          await element.requestFullscreen();
        } else if (element.webkitRequestFullscreen) {
          element.webkitRequestFullscreen();
        } else if (element.msRequestFullscreen) {
          element.msRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
          document.msExitFullscreen();
        }
      }
    } catch (error) {
      console.error("Fullscreen error:", error);
    }
  };
 
  /* ============================================================
     TOGGLE PLAY / PAUSE
  ============================================================ */
 
  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;
 
    try {
      if (video.paused) {
        await video.play();
      } else {
        video.pause();
      }
    } catch (error) {
      console.error("PLAY ERROR:", error);
    }
  };
 
  /* ============================================================
     TOGGLE MUTE / UNMUTE
  ============================================================ */
 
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
      console.error("AUDIO ERROR:", error);
    }
  };
 
  /* ============================================================
     WATCH FULL FILM (Unmute + Play + Fullscreen)
  ============================================================ */
 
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
    await toggleFullscreen();
  };
 
  return (
    <section
      ref={containerRef}
      className={`relative w-full overflow-hidden bg-slate-950 ${
        isFullscreen
          ? "fixed inset-0 z-[9999] h-screen w-screen max-w-none bg-black p-0"
          : ""
      }`}
    >
      {/* ============================================================
          FULLSCREEN MODE
      ============================================================ */}
      {isFullscreen ? (
        <div className="relative flex h-full w-full items-center justify-center bg-black">
          {/* EXIT FULLSCREEN BUTTON */}
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Exit fullscreen"
            className="fixed right-5 top-5 z-[10000] flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-white/20"
          >
            <X size={19} />
          </button>
 
          {/* FULLSCREEN VIDEO */}
          <video
            ref={videoRef}
            className="h-full w-full bg-black object-contain"
            autoPlay
            muted={isMuted}
            loop
            playsInline
            preload="auto"
            controls={false}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => setIsPlaying(false)}
          >
            <source src={heroVideo2} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
 
          {/* VIDEO GRADIENT OVERLAY */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />
 
          {/* FULLSCREEN INFO OVERLAY */}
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
 
          {/* CENTER PLAY BUTTON */}
          {!isPlaying && (
            <button
              type="button"
              onClick={togglePlay}
              aria-label="Play video"
              className="absolute left-1/2 top-1/2 z-30 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white shadow-2xl backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-white/30"
            >
              <Play size={30} className="ml-1" fill="white" />
            </button>
          )}
 
          {/* CUSTOM VIDEO CONTROLS */}
          <div className="absolute bottom-5 left-6 right-6 z-30 flex items-center justify-between sm:left-10 sm:right-10">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pause video" : "Play video"}
                className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-black/55 active:scale-95"
              >
                {isPlaying ? (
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
              onClick={toggleFullscreen}
              aria-label="Exit fullscreen"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-black/55 active:scale-95"
            >
              <Minimize2 size={16} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      ) : (
        /* ============================================================
           NORMAL LAYOUT (USING DEKSTOP & MOBILE IMAGES)
        ============================================================ */
        <div className="w-full">
          {/* ================= DESKTOP VIEW (lg+) ================= */}
          {isDesktop && (
          <div className="relative hidden w-full overflow-hidden bg-[#10203f] lg:block lg:h-[min(calc(100vh-100px),46.8vw)]">
  {/* Desktop Background Image */}
  <div
    className="absolute inset-0 z-0 bg-[length:auto_100%] bg-right bg-no-repeat"
    style={{ backgroundImage: `url("${dekstop}")` }}
  />
  {/* Blends the image's left edge into the background colour */}
    {/* Blends the image's left edge into the background colour */}
  <div className="absolute inset-0 z-[1] bg-gradient-to-r from-[#10203f] from-[14%] to-transparent to-[30%]" />
 
  {/* Left Dark Panel Content: ADD THIS LINE BACK */}
  <div className="relative z-10 flex h-full w-[38.5%] flex-col justify-center pl-[4.1%] pr-[2.8%] pt-[2%] pb-[7%]">
 
    {/* Headline */}
    <h1 className="font-bold leading-[1.16] tracking-tight text-white text-[clamp(1.35rem,min(2.45vw,5vh),2.9rem)]">
                Plan, Model,
                <br />
                Construct and
                <br />
                Manage Water
                <br />
                <span className="text-[#38bdf8]">Infrastructure</span>
              </h1>
 
              {/* Video Preview Card */}
              <div
                onClick={handleWatchFullFilm}
                className="group relative mt-[6%] aspect-[1.64/1] w-[92%] cursor-pointer overflow-hidden rounded-xl border-2 border-white/85 bg-black shadow-2xl"
              >
                <video
                  ref={videoRef}
                  className="h-full w-full object-cover"
                  autoPlay
                  muted={isMuted}
                  loop
                  playsInline
                  preload="auto"
                  controls={false}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                >
                  <source src={heroVideo2} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
 
                {/* Subtle bottom gradient */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
 
                {/* Watch full film button */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleWatchFullFilm();
                  }}
                  className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-slate-900/85 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md transition hover:scale-[1.03] hover:bg-slate-900"
                >
                  <Play size={12} fill="currentColor" />
                  <span>Watch full film</span>
                </button>
              </div>
            </div>
          </div>
          )}
 
          {/* ================= MOBILE VIEW (< lg) ================= */}
          {!isDesktop && (
          <div className="relative flex min-h-[560px] w-full items-center overflow-hidden sm:min-h-[640px] lg:hidden">
            {/* Mobile Background Image (h5.jpg) */}
            <div
              className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url("${mobile}")` }}
            />
 
            {/* Dark overlay for text readability on mobile */}
            <div className="absolute inset-0 z-[1] bg-gradient-to-b from-slate-950/85 via-slate-950/65 to-slate-950/85" />
 
            {/* Mobile Content */}
            <div className="relative z-10 w-full max-w-sm px-6 py-10 sm:max-w-md sm:px-10">
              {/* Headline */}
              <h1 className="text-3xl font-bold leading-[1.15] tracking-tight text-white sm:text-4xl">
                Plan, Model,
                <br />
                Construct and
                <br />
                Manage Water
                <br />
                <span className="text-[#38bdf8]">Infrastructure</span>
              </h1>
 
              {/* Video Preview Card */}
              <div
                onClick={handleWatchFullFilm}
                className="relative mt-6 aspect-[1.64/1] w-full max-w-[340px] cursor-pointer overflow-hidden rounded-xl border-2 border-white/85 bg-black shadow-2xl sm:max-w-[380px]"
              >
                <video
                  ref={videoRef}
                  className="h-full w-full object-cover"
                  autoPlay
                  muted={isMuted}
                  loop
                  playsInline
                  preload="auto"
                  controls={false}
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                >
                  <source src={heroVideo2} type="video/mp4" />
                  Your browser does not support the video tag.
                </video>
 
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
 
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleWatchFullFilm();
                  }}
                  className="absolute bottom-3 left-3 z-20 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-slate-900/85 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md"
                >
                  <Play size={12} fill="currentColor" />
                  <span>Watch full film</span>
                </button>
              </div>
            </div>
          </div>
          )}
          {/* ============================================================
              BOTTOM WHITE STATS BAR
          ============================================================ */}
          <div className="w-full bg-white px-4 py-6 sm:px-8 sm:py-7">
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-y-6 text-center md:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col items-center">
                  <div className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    {s.value}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 sm:text-sm">
                    {s.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
 
 
 