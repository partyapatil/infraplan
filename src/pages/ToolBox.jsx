"use client";

import { useEffect, useRef, useState } from "react";
import {
  Construction,
  Droplets,
  Network,
  ReceiptText,
  RotateCcw,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Launch date: change it here                                        */
/* ------------------------------------------------------------------ */

// Date and time in India. Set to null to hide the countdown.
const LAUNCH_DATE = "2027-01-26T00:00:00+05:30";

/* ------------------------------------------------------------------ */
/* Content                                                            */
/* ------------------------------------------------------------------ */

const products = [
  {
    icon: Network,
    visual: NetworkVisual,
    name: "Aquentra Network",
    tagline: "Drinking Water Network Planning, Design & Modelling",
    description:
      "Design, analyse, simulate, and optimize water distribution networks — for both new infrastructure development and the improvement of existing systems.",
    features: [
      "Drinking water network planning and design",
      "Hydraulic modelling and simulation",
      "Network performance analysis",
      "Scenario simulation and evaluation",
      "Network optimization",
      "Support for infrastructure expansion and upgrades",
      "Analysis of existing water distribution systems",
    ],
  },
  {
    icon: ReceiptText,
    visual: BillingVisual,
    name: "Aquentra Billing",
    tagline: "Water Billing & Revenue Management System",
    description:
      "A comprehensive water tax and billing management system that automates billing operations, reduces manual work, and gives organizations clear visibility into revenue.",
    features: [
      "Consumer and connection management",
      "Billing cycle management",
      "Customizable tariff configuration",
      "Meter tracking and reading management",
      "Zone-based management",
      "Flat and meter-based billing",
      "Bill generation and regeneration",
      "Online payment support",
      "Email and SMS alerts",
      "Payment and collection tracking",
      "Outstanding dues management",
      "Billing and revenue reports",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* Hooks                                                              */
/* ------------------------------------------------------------------ */

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Calls draw(dt, time) every frame, only while the element is on screen. */
function useFrame(ref, draw) {
  const drawRef = useRef(draw);
  useEffect(() => {
    drawRef.current = draw;
  });

  useEffect(() => {
    if (prefersReducedMotion() || !ref.current) return undefined;
    let raf = 0;
    let last = 0;
    let time = 0;
    const loop = (now) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      time += dt;
      drawRef.current(dt, time);
      raf = requestAnimationFrame(loop);
    };
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (entry.isIntersecting) raf = requestAnimationFrame(loop);
    });
    observer.observe(ref.current);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [ref]);
}

/** Adds the "aq-in" class the first time the element scrolls into view. */
function Reveal({ as: Tag = "div", className = "", children, ...rest }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <Tag
      ref={ref}
      className={`aq-reveal ${shown ? "aq-in" : ""} ${className}`}
      {...rest}
    >
      {children}
    </Tag>
  );
}

/* ------------------------------------------------------------------ */
/* Hero: pipes pour water into the wordmark                           */
/* ------------------------------------------------------------------ */

const COLUMNS = 80;
const STEP = 1200 / COLUMNS;
const EMPTY_Y = 372;
const FULL_Y = 196;

function surfacePath(heightAt) {
  let d = `M0 400 L0 ${heightAt(0).toFixed(1)}`;
  for (let i = 1; i <= COLUMNS; i += 1) {
    d += ` L${i * STEP} ${heightAt(i).toFixed(1)}`;
  }
  return `${d} L1200 400Z`;
}

const calmFront = surfacePath((i) => FULL_Y + Math.sin(i * 0.22) * 7);
const calmBack = surfacePath((i) => FULL_Y - 8 + Math.sin(i * 0.17 + 2) * 8);

function WaterWordmark() {
  const svgRef = useRef(null);
  const textRef = useRef(null);
  const frontRef = useRef(null);
  const backRef = useRef(null);
  const dropRefs = useRef([]);
  const streamRefs = useRef([]);
  const lastPointer = useRef(null);
  const sim = useRef({
    y: new Float32Array(COLUMNS + 1),
    v: new Float32Array(COLUMNS + 1),
    level: EMPTY_Y,
    lag: 0,
    drops: [
      { y: 0, speed: 0, wait: 0.4 },
      { y: 0, speed: 0, wait: 1.3 },
    ],
  });
  // Spouts sit above the "A" and the "t"; measured once the font is ready.
  const [spouts, setSpouts] = useState([115, 742]);

  useEffect(() => {
    let alive = true;
    const measure = () => {
      if (!alive || !textRef.current) return;
      const centre = (i) => {
        const box = textRef.current.getExtentOfChar(i);
        return Math.round(box.x + box.width / 2);
      };
      setSpouts([centre(0), centre(5)]);
    };
    measure();
    document.fonts?.ready.then(measure);
    return () => {
      alive = false;
    };
  }, []);

  const splash = (x, force) => {
    const { v } = sim.current;
    const centre = Math.round(x / STEP);
    for (let i = -3; i <= 3; i += 1) {
      const c = centre + i;
      if (c >= 0 && c <= COLUMNS) v[c] += force * (1 - Math.abs(i) / 4);
    }
  };

  useFrame(svgRef, (dt, time) => {
    const s = sim.current;
    const pouring = time > 0.9 && time < 4.4;

    if (time > 1.1) s.level += (FULL_Y - s.level) * (1 - Math.exp(-dt * 0.95));

    // Spring simulation of the surface at a fixed 60 steps per second.
    s.lag += dt;
    while (s.lag > 1 / 60) {
      s.lag -= 1 / 60;
      for (let i = 0; i <= COLUMNS; i += 1) {
        const left = s.y[Math.max(0, i - 1)];
        const right = s.y[Math.min(COLUMNS, i + 1)];
        s.v[i] += (left + right - 2 * s.y[i]) * 0.16 - s.y[i] * 0.012;
        s.v[i] *= 0.978;
      }
      for (let i = 0; i <= COLUMNS; i += 1) s.y[i] += s.v[i];
      if (pouring) spouts.forEach((x) => splash(x, Math.random() * 1.1 - 0.35));
    }

    frontRef.current.setAttribute(
      "d",
      surfacePath((i) => s.level + s.y[i] + Math.sin(i * 0.22 + time * 1.7) * 7)
    );
    backRef.current.setAttribute(
      "d",
      surfacePath(
        (i) => s.level - 8 - s.y[i] * 0.5 + Math.sin(i * 0.17 - time * 1.2 + 2) * 8
      )
    );

    s.drops.forEach((drop, i) => {
      const stream = streamRefs.current[i];
      const el = dropRefs.current[i];
      stream.style.transform = `scaleY(${pouring ? 1 : 0})`;
      if (time < 4.8) return;
      drop.wait -= dt;
      if (drop.wait > 0) {
        el.style.opacity = 0;
        return;
      }
      drop.speed += 520 * dt;
      drop.y += drop.speed * dt;
      el.style.opacity = 1;
      el.setAttribute("transform", `translate(${spouts[i]} ${92 + drop.y})`);
      if (drop.y > 44) {
        splash(spouts[i], 7);
        drop.y = 0;
        drop.speed = 0;
        drop.wait = 1.4 + Math.random() * 1.6;
      }
    });
  });

  const stir = (event) => {
    const box = svgRef.current.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 1200;
    const y = ((event.clientY - box.top) / box.height) * 380;
    const previous = lastPointer.current ?? { x, y };
    const force = Math.max(-5, Math.min(5, (y - previous.y) * 0.16));
    splash(x, force + Math.min(3, Math.abs(x - previous.x) * 0.05));
    lastPointer.current = { x, y };
  };

  const [a, t] = spouts;
  const pipes = [
    `M-1600 44 H${a - 26} Q${a} 44 ${a} 70 V84`,
    `M2800 44 H${t + 26} Q${t} 44 ${t} 70 V84`,
  ];

  return (
    <h1 className="mt-6">
      <span className="sr-only">Aquentra</span>
      <svg
        ref={svgRef}
        viewBox="0 0 1200 380"
        className="aq-wordmark"
        aria-hidden="true"
        onPointerMove={stir}
        onPointerDown={stir}
        onPointerLeave={() => {
          lastPointer.current = null;
        }}
      >
        <defs>
          <clipPath id="aq-word-clip">
            <text x="40" y="300" textLength="1120" lengthAdjust="spacingAndGlyphs">
              Aquentra
            </text>
          </clipPath>
          <linearGradient id="aq-water" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0ea5e9" />
            <stop offset="1" stopColor="#1d3fd1" />
          </linearGradient>
        </defs>

        {/* Falling water, behind the letters */}
        {spouts.map((x, i) => (
          <g key={i}>
            <rect
              ref={(el) => {
                streamRefs.current[i] = el;
              }}
              className="aq-stream"
              x={x - 5}
              y="92"
              width="10"
              height="60"
              rx="5"
            />
            <path
              ref={(el) => {
                dropRefs.current[i] = el;
              }}
              d="M0 -13 C5 -4 7 0 7 4 A7 7 0 0 1 -7 4 C-7 0 -5 -4 0 -13Z"
              fill="#0ea5e9"
              opacity="0"
            />
          </g>
        ))}

        {/* Empty glass letters */}
        <text
          ref={textRef}
          x="40"
          y="300"
          textLength="1120"
          lengthAdjust="spacingAndGlyphs"
          className="aq-glass"
        >
          Aquentra
        </text>

        {/* The water inside them */}
        <g clipPath="url(#aq-word-clip)">
          <path ref={backRef} d={calmBack} fill="#7dd3fc" />
          <path ref={frontRef} d={calmFront} fill="url(#aq-water)" />
          {[90, 255, 410, 545, 690, 780, 905, 1080].map((x, i) => (
            <circle
              key={x}
              className="aq-letter-bubble"
              cx={x}
              cy="345"
              r={3 + (i % 3) * 2}
              style={{ animationDelay: `${4 + i * 0.7}s` }}
            />
          ))}
        </g>

        {/* Supply pipes */}
        {pipes.map((d, i) => (
          <g key={i} fill="none">
            <path d={d} stroke="#b6cbe0" strokeWidth="26" />
            <path d={d} stroke="#e9f3fb" strokeWidth="19" />
            <path d={d} stroke="#38bdf8" strokeWidth="11" />
            <path d={d} className="aq-pipe-flow" stroke="#e0f5ff" strokeWidth="4" />
            <rect x={spouts[i] - 19} y="78" width="38" height="13" rx="4" fill="#8fa9c4" />
          </g>
        ))}
        {[a - 70, t + 120, t + 330].map((x) => (
          <rect key={x} x={x} y="26" width="13" height="36" rx="4" fill="#8fa9c4" />
        ))}
        {/* Valve wheel that opens the supply */}
        <g transform={`translate(${t + 225} 16)`}>
          <rect x="-5" y="0" width="10" height="18" fill="#8fa9c4" />
          <g className="aq-valve" stroke="#1d4ed8" strokeWidth="6" fill="none">
            <circle r="20" fill="#f4faff" />
            <path d="M-20 0H20M0 -20V20" />
          </g>
        </g>
      </svg>
    </h1>
  );
}

/* ------------------------------------------------------------------ */
/* Network visual: a small working hydraulic model                    */
/* ------------------------------------------------------------------ */

const NODES = {
  R: [70, 84], A: [200, 84], B: [340, 84], C: [480, 84],
  D: [200, 206], E: [340, 206], F: [480, 206],
  G: [200, 328], H: [340, 328],
};
const HOMES = ["C", "F", "G", "H"];
const PIPES = ["RA", "AB", "BC", "AD", "BE", "CF", "DE", "EF", "DG", "EH", "GH"];
const FREE = Object.keys(NODES).filter((n) => n !== "R");

/** Steady-state pressure at every junction, solved by relaxation. */
function solve(closed) {
  const head = Object.fromEntries(FREE.map((n) => [n, 0]));
  head.R = 1;
  const open = PIPES.filter((p) => !closed.includes(p));
  for (let round = 0; round < 400; round += 1) {
    FREE.forEach((n) => {
      let total = HOMES.includes(n) ? 0.12 : 0.004;
      let sum = 0;
      open.forEach((p) => {
        if (!p.includes(n)) return;
        total += 1;
        sum += head[p[0] === n ? p[1] : p[0]];
      });
      head[n] = sum / total;
    });
  }
  return head;
}

const NORMAL = solve([]);
const DEMO = [[], ["BE"], ["BE", "AD"], []];

function NetworkVisual() {
  const rootRef = useRef(null);
  const flowRefs = useRef({});
  const motion = useRef({});
  const [closed, setClosed] = useState([]);
  const [touched, setTouched] = useState(false);

  const head = solve(closed);
  const flowOf = (p) => (closed.includes(p) ? 0 : head[p[0]] - head[p[1]]);
  const level = (n) => Math.min(1, head[n] / NORMAL[n]);
  const supplied = HOMES.filter((n) => level(n) > 0.05).length;
  const lowest = Math.round(Math.min(...HOMES.map(level)) * 100);

  // Runs its own scenarios until the visitor takes over.
  useEffect(() => {
    if (touched || prefersReducedMotion()) return undefined;
    let step = 0;
    const timer = setInterval(() => {
      step = (step + 1) % DEMO.length;
      setClosed(DEMO[step]);
    }, 3200);
    return () => clearInterval(timer);
  }, [touched]);

  useFrame(rootRef, (dt) => {
    PIPES.forEach((p) => {
      const m = (motion.current[p] ??= { flow: 0, offset: 0 });
      m.flow += (flowOf(p) - m.flow) * Math.min(1, dt * 3);
      const speed = Math.sign(m.flow) * Math.sqrt(Math.abs(m.flow)) * 190;
      m.offset = (m.offset - speed * dt) % 24;
      const el = flowRefs.current[p];
      el.style.strokeDashoffset = m.offset;
      el.style.opacity = Math.min(1, Math.sqrt(Math.abs(m.flow)) * 5);
    });
  });

  const toggle = (p) => {
    setTouched(true);
    setClosed((now) =>
      now.includes(p) ? now.filter((x) => x !== p) : [...now, p]
    );
  };

  return (
    <div ref={rootRef} className="aq-stage">
      <svg viewBox="0 0 560 400" className="block w-full">
        {PIPES.map((p) => {
          const [x1, y1] = NODES[p[0]];
          const [x2, y2] = NODES[p[1]];
          const shut = closed.includes(p);
          const line = { x1, y1, x2, y2 };
          return (
            <g
              key={p}
              role="button"
              tabIndex={0}
              aria-pressed={shut}
              aria-label={`Pipe ${PIPES.indexOf(p) + 1}, ${shut ? "closed" : "open"}`}
              className="aq-pipe"
              onClick={() => toggle(p)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  toggle(p);
                }
              }}
            >
              <line {...line} stroke="transparent" strokeWidth="40" />
              <line {...line} className="aq-pipe-body" strokeWidth="14" />
              <line
                ref={(el) => {
                  flowRefs.current[p] = el;
                }}
                {...line}
                stroke="#67e8f9"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray="10 14"
              />
              <g
                className="aq-shut"
                style={{ opacity: shut ? 1 : 0 }}
                transform={`translate(${(x1 + x2) / 2} ${(y1 + y2) / 2})`}
              >
                <circle r="14" fill="#fb7185" />
                <path d="M-5 -5L5 5M5 -5L-5 5" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
              </g>
            </g>
          );
        })}

        {/* Reservoir */}
        <g transform="translate(70 84)" pointerEvents="none">
          <path d="M-34 -42H34V34Q34 42 26 42H-26Q-34 42 -34 34Z" fill="#0a2a66" stroke="#93c5fd" strokeWidth="3" />
          <path className="aq-tank" d="M-31 -16Q-15 -24 0 -16T31 -16V33Q31 39 25 39H-25Q-31 39 -31 33Z" fill="#38bdf8" />
        </g>

        {/* Junctions, sized by pressure */}
        {FREE.filter((n) => !HOMES.includes(n)).map((n) => (
          <circle
            key={n}
            cx={NODES[n][0]}
            cy={NODES[n][1]}
            r="12"
            className="aq-junction"
            pointerEvents="none"
            style={{ fill: level(n) > 0.05 ? "#e0f7ff" : "#47639a" }}
          />
        ))}

        {/* Homes that fill with the water they receive */}
        {HOMES.map((n) => (
          <g key={n} transform={`translate(${NODES[n][0]} ${NODES[n][1]})`} pointerEvents="none">
            <clipPath id={`aq-home-${n}`}>
              <path d="M0 -34L32 -6V28H-32V-6Z" />
            </clipPath>
            <path d="M0 -34L32 -6V28H-32V-6Z" fill="#0a2a66" />
            <rect
              className="aq-home-water"
              x="-32"
              y="-34"
              width="64"
              height="62"
              fill="#22d3ee"
              clipPath={`url(#aq-home-${n})`}
              style={{ transform: `scaleY(${level(n) * 0.82})` }}
            />
            <path d="M0 -34L32 -6V28H-32V-6Z" fill="none" stroke="#e0f7ff" strokeWidth="3" strokeLinejoin="round" />
          </g>
        ))}
      </svg>

      <div className="aq-stage-bar">
        <p aria-live={touched ? "polite" : "off"}>
          <strong>{supplied} of 4 areas supplied</strong>
          <span>
            {closed.length === 0
              ? "Tap any pipe to shut it"
              : `Lowest pressure: ${lowest}% of normal`}
          </span>
        </p>
        <button
          type="button"
          onClick={() => {
            setTouched(true);
            setClosed([]);
          }}
          disabled={closed.length === 0}
        >
          <RotateCcw size={16} aria-hidden="true" />
          Open all
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Billing visual: meter runs, bill prints, payment lands             */
/* ------------------------------------------------------------------ */

const UNITS = 18; // kL used per sample cycle
const RATE = 12; // sample tariff, ₹ per kL
const FIRST_READING = 1248;
const STAGES = ["Read meter", "Generate bill", "Collect payment"];

/** Offset of each odometer wheel (thousands first) for a reading. */
function wheels(reading) {
  let carry = reading % 1;
  return [1, 10, 100, 1000]
    .map((place) => {
      const digit = Math.floor(reading / place) % 10;
      const position = digit + carry;
      carry = digit === 9 ? carry : 0;
      return position;
    })
    .reverse();
}

function BillingVisual() {
  const rootRef = useRef(null);
  const wheelRefs = useRef([]);
  const needleRef = useRef(null);
  const clock = useRef(0);
  const [cycle, setCycle] = useState(0);
  const [stage, setStage] = useState(2);

  useFrame(rootRef, (dt) => {
    clock.current += dt;
    const nextCycle = Math.floor(clock.current / 9);
    const t = clock.current % 9;
    const run = Math.min(1, t / 3.4);
    const eased = run * run * (3 - 2 * run);
    const reading = FIRST_READING + (nextCycle + eased) * UNITS;

    wheels(reading).forEach((position, i) => {
      wheelRefs.current[i].setAttribute("transform", `translate(0 ${-position * 40})`);
    });
    needleRef.current.setAttribute("transform", `rotate(${(reading * 120) % 360})`);
    setCycle(nextCycle);
    setStage(t < 3.4 ? 0 : t < 5.8 ? 1 : 2);
  });

  const previous = FIRST_READING + cycle * UNITS;
  const rows = [
    ["Previous reading", previous],
    ["Current reading", previous + UNITS],
    ["Water used", `${UNITS} kL`],
    ["Rate", `₹${RATE} per kL`],
  ];

  return (
    <div ref={rootRef} className="aq-stage" data-stage={stage}>
      <svg
        viewBox="0 0 560 400"
        className="block w-full"
        role="img"
        aria-label="A water meter reading becomes a printed bill, which is then marked as paid"
      >
        <defs>
          <clipPath id="aq-odometer">
            <rect x="-68" y="-20" width="136" height="40" rx="6" />
          </clipPath>
          <clipPath id="aq-print">
            <rect x="290" y="52" width="260" height="340" />
          </clipPath>
        </defs>

        {/* Pipe through the meter */}
        <path d="M-20 206H290" stroke="#5b7fc0" strokeWidth="44" />
        <path d="M-20 206H290" stroke="#0a2a66" strokeWidth="32" />
        <path d="M-20 206H290" className="aq-meter-flow" stroke="#38bdf8" strokeWidth="14" />
        <rect x="16" y="176" width="16" height="60" rx="5" fill="#93b4e8" />
        <rect x="258" y="176" width="16" height="60" rx="5" fill="#93b4e8" />

        {/* Meter */}
        <g transform="translate(145 206)">
          <circle r="108" fill="#2563eb" />
          <circle r="92" fill="#f4faff" />
          {Array.from({ length: 40 }, (_, i) => (
            <path
              key={i}
              d={i % 4 ? "M0 -84V-79" : "M0 -84V-74"}
              stroke="#1e3a8a"
              strokeWidth={i % 4 ? 1.5 : 3}
              transform={`rotate(${i * 9})`}
            />
          ))}
          <g transform="translate(0 -22)">
            <rect x="-68" y="-20" width="136" height="40" rx="6" fill="#0b1f4d" />
            <g clipPath="url(#aq-odometer)">
              {wheels(FIRST_READING + UNITS).map((position, i) => (
                <g key={i} transform={`translate(${-51 + i * 34} 0)`}>
                  <g
                    ref={(el) => {
                      wheelRefs.current[i] = el;
                    }}
                    transform={`translate(0 ${-position * 40})`}
                  >
                    {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((digit, row) => (
                      <text key={row} y={row * 40 + 10} textAnchor="middle" className="aq-digit">
                        {digit}
                      </text>
                    ))}
                  </g>
                </g>
              ))}
            </g>
          </g>
          <text y="22" textAnchor="middle" className="aq-unit">kL</text>
          <g transform="translate(0 50)">
            <circle r="20" fill="none" stroke="#1e3a8a" strokeWidth="2" />
            <g ref={needleRef}>
              <path d="M0 -16L4 4H-4Z" fill="#f43f5e" />
            </g>
            <circle r="3.5" fill="#1e3a8a" />
          </g>
        </g>

        {/* Bill */}
        <g clipPath="url(#aq-print)">
          <g className="aq-bill">
            <path
              d={`M310 40H530V336${Array.from({ length: 11 }, (_, i) => `l-10 ${i % 2 ? 9 : -9}l-10 ${i % 2 ? -9 : 9}`).join("")}Z`}
              fill="#fff"
            />
            <text x="328" y="92" className="aq-bill-title">Water bill</text>
            <text x="328" y="112" className="aq-bill-small">Sample data</text>
            {rows.map(([label, value], i) => (
              <g key={label}>
                <text x="328" y={148 + i * 28} className="aq-bill-row">{label}</text>
                <text x="512" y={148 + i * 28} textAnchor="end" className="aq-bill-value">{value}</text>
              </g>
            ))}
            <path d="M328 252H512" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 5" />
            <text x="328" y="290" className="aq-bill-title">Total</text>
            <text x="512" y="291" textAnchor="end" className="aq-bill-total">₹{UNITS * RATE}</text>
          </g>
        </g>
        <rect x="290" y="38" width="260" height="18" rx="9" fill="#93b4e8" />
        <rect x="304" y="45" width="232" height="6" rx="3" fill="#0b1f4d" />
        <g transform="translate(476 92) rotate(-10) scale(0.68)">
          <g className="aq-paid">
            <rect x="-66" y="-30" width="132" height="60" rx="10" fill="#fff" stroke="#e11d48" strokeWidth="5" />
            <text y="12" textAnchor="middle">Paid</text>
          </g>
        </g>
      </svg>

      <ol className="aq-steps">
        {STAGES.map((label, i) => (
          <li key={label} className={i <= stage ? "aq-on" : ""}>
            {label}
          </li>
        ))}
      </ol>
    </div>
  );
}

const WAVE =
  "M0 60Q150 10 300 60T600 60T900 60T1200 60T1500 60T1800 60T2100 60T2400 60V140H0Z";

/* ------------------------------------------------------------------ */
/* Launch countdown: four tanks that drain as time runs out           */
/* ------------------------------------------------------------------ */

const pad = (n) => String(n).padStart(2, "0");

function Countdown() {
  const [now, setNow] = useState(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  if (!LAUNCH_DATE) return null;

  const target = new Date(LAUNCH_DATE);
  const left = now === null ? null : Math.max(0, target.getTime() - now);
  if (left === 0) return <p className="aq-launched">Aquentra is launching now</p>;

  const seconds = Math.floor((left ?? 0) / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor(seconds / 3600) % 24;
  const minutes = Math.floor(seconds / 60) % 60;
  const units = [
    ["Days", days, Math.min(1, days / 30)],
    ["Hours", hours, hours / 24],
    ["Minutes", minutes, minutes / 60],
    ["Seconds", seconds % 60, (seconds % 60) / 60],
  ];
  const dateText = target.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  });

  return (
    <div className="aq-rise mt-7" style={{ animationDelay: ".9s" }}>
      <div className="aq-clock" role="timer" aria-label={`Launching on ${dateText}`}>
        {units.map(([label, value, share]) => (
          <div key={label} className="aq-cell">
            <div className="aq-cell-tank">
              <span
                className="aq-cell-water"
                style={{ transform: `translateY(${88 - share * 76}%)` }}
              >
                <svg viewBox="0 0 2400 140" preserveAspectRatio="none">
                  <path d={WAVE} />
                </svg>
              </span>
              <span key={value} className="aq-cell-number">
                {left === null ? "--" : pad(value)}
              </span>
            </div>
            <span className="aq-cell-label">{label}</span>
          </div>
        ))}
      </div>
      <p className="aq-launch-date">
        Launching {dateText}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* How it works: water runs down the page from the source to the bill */
/* ------------------------------------------------------------------ */

const STORY = [
  {
    title: "Source",
    text: "Every supply begins at a river, lake or borewell. Demand forecasting shows how much water people will need from it.",
    product: products[0],
    art: SourceArt,
  },
  {
    title: "Tank",
    text: "Water is stored up high, so it flows down with pressure. Simulate different scenarios before you build or upgrade.",
    product: products[0],
    art: TankArt,
  },
  {
    title: "Pipes",
    text: "Hydraulic modelling follows the water through every pipe, so you can find weak spots and improve the network.",
    product: products[0],
    art: PipesArt,
  },
  {
    title: "Home",
    text: "Water reaches the tap and the meter counts it. Connections, meters and readings are managed together.",
    product: products[1],
    art: HomeArt,
  },
  {
    title: "Bill",
    text: "The reading becomes a bill, with alerts by email and SMS, online payment and a clear view of what is collected.",
    product: products[1],
    art: BillArt,
  },
];

const productId = (product) => product.name.toLowerCase().replace(/\s+/g, "-");

function SourceArt() {
  return (
    <>
      <rect width="240" height="240" fill="#d9f1ff" />
      <circle className="aq-sun" cx="172" cy="66" r="24" fill="#fff" />
      <path d="M-10 150L52 66L96 122L132 82L200 150Z" fill="#8bbce6" />
      <path d="M52 66L70 89L56 96L44 77Z" fill="#fff" />
      <path d="M90 156Q160 92 250 128V170H90Z" fill="#5a97d4" />
      <g className="aq-art-wave">
        <path d="M-120 150Q-90 138 -60 150T0 150T60 150T120 150T180 150T240 150T300 150T360 150V250H-120Z" fill="#38bdf8" />
      </g>
      <g className="aq-art-wave aq-art-wave-2">
        <path d="M-120 178Q-90 166 -60 178T0 178T60 178T120 178T180 178T240 178T300 178T360 178V250H-120Z" fill="#1d6fe0" />
      </g>
      {/* Intake tower */}
      <path d="M104 122H136V240H104Z" fill="#f4faff" />
      <path d="M124 122H136V240H124Z" fill="#c3d9ee" />
      <path d="M96 122L120 100L144 122Z" fill="#1d3fd1" />
      <rect x="113" y="134" width="13" height="18" rx="6" fill="#0a2a66" />
    </>
  );
}

function TankArt() {
  return (
    <>
      <rect width="240" height="240" fill="#bfe5fd" />
      <path d="M0 196Q120 176 240 196V240H0Z" fill="#4f8fd0" />
      <g stroke="#f4faff" strokeWidth="9" fill="none">
        <path d="M78 138L68 204M162 138L172 204M74 170H166" />
      </g>
      <rect x="111" y="130" width="18" height="110" fill="#c3d9ee" />
      <path d="M58 72H182V122Q182 144 120 146Q58 144 58 122Z" fill="#f4faff" />
      <clipPath id="aq-tank-art">
        <path d="M68 80H172V119Q172 134 120 136Q68 134 68 119Z" />
      </clipPath>
      <path d="M68 80H172V119Q172 134 120 136Q68 134 68 119Z" fill="#0a2a66" />
      <g clipPath="url(#aq-tank-art)">
        <g className="aq-fill" style={{ "--empty": "62px" }}>
          <g className="aq-art-wave">
            <path d="M-120 90Q-90 82 -60 90T0 90T60 90T120 90T180 90T240 90T300 90T360 90V150H-120Z" fill="#22b8f5" />
          </g>
        </g>
      </g>
      <path d="M50 74Q120 26 190 74Z" fill="#1d3fd1" />
      <path d="M120 50Q166 52 190 74H120Z" fill="#17319f" />
    </>
  );
}

function PipesArt() {
  const branches = [
    "M120 -5V245",
    "M120 82H52V142",
    "M120 82H190V126",
    "M120 166H70V205",
    "M120 166H186V198",
  ];
  return (
    <>
      <rect width="240" height="240" fill="#8a5a3c" />
      <rect width="240" height="40" fill="#5fb0ea" />
      <path d="M0 36Q60 28 120 36T240 36V52H0Z" fill="#3f9d5c" />
      {[[30, 88], [214, 70], [92, 118], [160, 112], [24, 186], [212, 168], [150, 212], [98, 206]].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="8" ry="5" fill="#744930" />
      ))}
      <g fill="none" strokeLinejoin="round">
        {branches.map((d) => <path key={d} d={d} stroke="#dcebf8" strokeWidth="21" />)}
        {branches.map((d) => <path key={d} d={d} stroke="#0a2a66" strokeWidth="12" />)}
        {branches.map((d, i) => (
          <path
            key={d}
            d={d}
            pathLength="1"
            className="aq-draw"
            stroke="#38cdf8"
            strokeWidth="12"
            style={{ transitionDelay: `${[0, 0.35, 0.35, 0.7, 0.7][i]}s` }}
          />
        ))}
      </g>
      {[82, 166].map((y) => (
        <rect key={y} x="102" y={y - 18} width="36" height="36" rx="8" fill="#1d4ed8" />
      ))}
    </>
  );
}

function HomeArt() {
  return (
    <>
      <rect width="240" height="240" fill="#17337f" />
      {[[44, 58], [186, 44], [206, 92], [70, 34], [28, 104]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.5" fill="#fff" />
      ))}
      <path d="M0 188H240V240H0Z" fill="#2c7a57" />
      <g transform="translate(-6 14) scale(.92)">
        <rect x="58" y="104" width="124" height="92" fill="#f4faff" />
        <rect x="138" y="104" width="44" height="92" fill="#cfe1f3" />
        <path d="M42 110L120 46L198 110Z" fill="#e8505b" />
        <path d="M120 46L198 110H138Z" fill="#c43c48" />
        <rect className="aq-lamp" x="74" y="122" width="38" height="34" rx="3" />
        <path d="M93 122V156M74 139H112" stroke="#f4faff" strokeWidth="4" />
        {/* Tap and bucket */}
        <path d="M182 146H204Q212 146 212 154V160" stroke="#93b4e8" strokeWidth="9" fill="none" />
        <path d="M196 134V144M188 133H204" stroke="#93b4e8" strokeWidth="5" />
        <path className="aq-tap" d="M212 162V200" stroke="#38cdf8" strokeWidth="6" />
        <path d="M194 184H230L225 214H199Z" fill="#38bdf8" stroke="#f4faff" strokeWidth="4" />
        {/* Meter */}
        <circle cx="150" cy="154" r="17" fill="#1d4ed8" />
        <circle cx="150" cy="154" r="12" fill="#fff" />
        <g transform="translate(150 154)">
          <path className="aq-needle" d="M0 3V-9" stroke="#e11d48" strokeWidth="3" strokeLinecap="round" />
        </g>
      </g>
    </>
  );
}

function BillArt() {
  return (
    <>
      <rect width="240" height="240" fill="#22c1ee" />
      <path d="M0 170L240 90V240H0Z" fill="#14a4dc" />
      <rect x="74" y="34" width="100" height="180" rx="16" fill="#0b1f4d" />
      <rect x="81" y="44" width="86" height="160" rx="9" fill="#fff" />
      <path d="M124 58C132 69 135 73 135 79A11 11 0 0 1 113 79C113 73 116 69 124 58Z" fill="#1d6fe0" />
      {[106, 120, 134].map((y, i) => (
        <path
          key={y}
          d={`M93 ${y}H${[155, 143, 150][i]}`}
          pathLength="1"
          className="aq-draw"
          stroke="#b5c9e2"
          strokeWidth="6"
          style={{ transitionDelay: `${0.2 + i * 0.15}s` }}
        />
      ))}
      <rect x="93" y="150" width="62" height="24" rx="12" fill="#1d4ed8" />
      <text x="124" y="167" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">Pay</text>
      <g transform="translate(174 176)">
        <g className="aq-tick">
          <circle r="28" fill="#fff" />
          <circle r="22" fill="#12a26b" />
          <path d="M-10 1L-3 8L11 -7" fill="none" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </>
  );
}

const STORY_DROPS = [0, 1, 2, 3, 4, 5, 6, 7];

function HowItWorks() {
  const rootRef = useRef(null);
  const waterRef = useRef(null);
  const headRef = useRef(null);
  const discRefs = useRef([]);
  const dropRefs = useRef([]);
  const run = useRef({ length: 0, total: 0, stops: [] });
  const [route, setRoute] = useState("");
  const [reached, setReached] = useState(0);

  // Route the pipe through the pictures, wherever the layout puts them.
  useEffect(() => {
    const layout = () => {
      if (!rootRef.current) return;
      const root = rootRef.current.getBoundingClientRect();
      const discs = discRefs.current.map((el) => {
        const box = el.getBoundingClientRect();
        return {
          x: box.left - root.left + box.width / 2,
          y: box.top - root.top + box.height / 2,
          r: box.height / 2,
        };
      });
      let d = `M${discs[0].x} ${discs[0].y}`;
      discs.slice(1).forEach((to, i) => {
        const from = discs[i];
        const side = Math.sign(to.x - from.x);
        const bend = Math.min(36, Math.abs(to.x - from.x) / 2);
        const middle = (from.y + from.r + to.y - to.r) / 2;
        if (bend > 1) {
          d += ` V${middle - bend} Q${from.x} ${middle} ${from.x + side * bend} ${middle}`;
          d += ` H${to.x - side * bend} Q${to.x} ${middle} ${to.x} ${middle + bend}`;
        }
        d += ` V${to.y}`;
      });
      setRoute(d);
    };
    layout();
    const observer = new ResizeObserver(layout);
    observer.observe(rootRef.current);
    return () => observer.disconnect();
  }, []);

  // Distance along the pipe at which it reaches a given height.
  const lengthAt = (y) => {
    let low = 0;
    let high = run.current.total;
    for (let i = 0; i < 16; i += 1) {
      const mid = (low + high) / 2;
      if (waterRef.current.getPointAtLength(mid).y <= y) low = mid;
      else high = mid;
    }
    return low;
  };

  useEffect(() => {
    if (!route) return;
    const total = waterRef.current.getTotalLength();
    const s = run.current;
    s.total = total;
    s.length = Math.min(s.length, total);
    const top = rootRef.current.getBoundingClientRect().top;
    s.stops = discRefs.current.map((el, i) =>
      i ? lengthAt(el.getBoundingClientRect().top - top) : 0
    );
    if (prefersReducedMotion()) {
      s.length = total;
      setReached(STORY.length);
    }
    waterRef.current.style.strokeDasharray = `${total} ${total}`;
    waterRef.current.style.strokeDashoffset = total - s.length;
  }, [route]);

  useFrame(rootRef, (dt, time) => {
    const s = run.current;
    if (!s.total) return;
    const box = rootRef.current.getBoundingClientRect();
    const goal =
      box.bottom < window.innerHeight
        ? s.total
        : lengthAt(window.innerHeight * 0.62 - box.top);
    // The water chases the scroll position, so it visibly runs round bends.
    s.length += (goal - s.length) * (1 - Math.exp(-dt * 4));
    waterRef.current.style.strokeDashoffset = s.total - s.length;

    const head = waterRef.current.getPointAtLength(s.length);
    headRef.current.setAttribute("transform", `translate(${head.x} ${head.y})`);
    dropRefs.current.forEach((el, i) => {
      const at = (time * 170 + (i * s.total) / STORY_DROPS.length) % s.total;
      const point = waterRef.current.getPointAtLength(at);
      el.setAttribute("cx", point.x);
      el.setAttribute("cy", point.y);
      el.style.opacity = at < s.length - 14 ? 1 : 0;
    });

    const started = box.top < window.innerHeight * 0.62;
    setReached(started ? s.stops.filter((stop) => s.length >= stop - 1).length : 0);
  });

  return (
    <section aria-labelledby="aq-how">
      <Reveal className="mx-auto max-w-2xl text-center">
        <h2 id="aq-how" className="aq-item text-4xl font-bold tracking-tight sm:text-5xl">
          How it works
        </h2>
        <p className="aq-item aq-soft mt-4 text-base sm:text-lg" style={{ "--i": 2 }}>
          Scroll to follow the water from its source to a paid bill.
        </p>
      </Reveal>

      <div ref={rootRef} className="aq-story relative mt-12 sm:mt-16">
        <svg className="aq-route" aria-hidden="true" fill="none">
          <path d={route} className="aq-route-shell" />
          <path d={route} className="aq-route-bore" />
          <path ref={waterRef} d={route} className="aq-route-water" />
          {STORY_DROPS.map((i) => (
            <circle
              key={i}
              ref={(el) => {
                dropRefs.current[i] = el;
              }}
              r="3"
              fill="#fff"
              opacity="0"
            />
          ))}
          <g ref={headRef} className="aq-route-head">
            <circle r="17" fill="#67e8f9" opacity=".35" />
            <circle r="9" fill="#e0fbff" />
          </g>
        </svg>

        <ol className="aq-stops">
          {STORY.map(({ title, text, product, art: Art }, i) => {
            const Icon = product.icon;
            return (
              <li key={title} className={i < reached ? "aq-on" : ""}>
                <div
                  className="aq-disc"
                  ref={(el) => {
                    discRefs.current[i] = el;
                  }}
                >
                  <svg viewBox="0 0 240 240" aria-hidden="true">
                    <Art />
                  </svg>
                </div>
                <div className="aq-stop-text">
                  <h3 className="text-2xl font-bold tracking-tight sm:text-4xl">{title}</h3>
                  <p className="mt-2 text-base leading-relaxed sm:mt-3 sm:text-lg">{text}</p>
                  <a href={`#${productId(product)}`} className="aq-chip">
                    <Icon size={16} aria-hidden="true" />
                    {product.name}
                  </a>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

// left %, size px, duration s, delay s
const BUBBLES = [
  [4, 16, 17, 0], [11, 8, 12, 5], [19, 24, 22, 9], [28, 10, 14, 2],
  [37, 14, 19, 12], [46, 7, 11, 7], [54, 20, 21, 4], [63, 9, 13, 10],
  [71, 15, 18, 1], [79, 26, 24, 14], [87, 8, 12, 6], [95, 18, 20, 3],
];

export default function ToolBox() {
  return (
    <div className="aq-page relative min-h-screen">
      <style>{styles}</style>

      {/* Hero: above the waterline */}
      <header className="aq-hero relative">
        <div className="mx-auto max-w-6xl px-4 pt-12 text-center sm:pt-16">
          <div className="aq-rise aq-badge inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium">
            <Construction size={16} aria-hidden="true" className="aq-wobble" />
            Coming Soon
          </div>

          <WaterWordmark />

          <p className="aq-tagline mx-auto max-w-3xl text-xl font-semibold sm:text-2xl">
            {"Web-Based SaaS Platform for Planning, Modelling & Managing Water Infrastructure"
              .split(" ")
              .map((word, i) => (
                <span key={i}>
                  <span
                    className="aq-rise inline-block"
                    style={{ animationDelay: `${0.35 + i * 0.06}s` }}
                  >
                    {word}
                  </span>{" "}
                </span>
              ))}
          </p>

          <Countdown />

          <p
            className="aq-rise aq-intro mx-auto mt-6 max-w-2xl text-base leading-relaxed"
            style={{ animationDelay: "1.1s" }}
          >
            A digital platform designed to optimize drinking water supply systems
            through hydraulic modelling, demand forecasting, billing support, and
            infrastructure monitoring — helping municipalities, utilities, and
            engineering professionals improve decision-making, operational
            efficiency, and the overall performance of drinking water systems.
          </p>
        </div>

        <div className="aq-waves" aria-hidden="true">
          {["#a5dcfb", "#4aa8f0", "#0f57c4"].map((fill, i) => (
            <svg
              key={fill}
              viewBox="0 0 2400 140"
              preserveAspectRatio="none"
              className={`aq-wave aq-wave-${i + 1}`}
            >
              <path d={WAVE} fill={fill} />
            </svg>
          ))}
        </div>
      </header>

      {/* Below the waterline */}
      <main className="aq-deep relative">
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {[8, 34, 62].map((left, i) => (
            <span
              key={left}
              className="aq-ray"
              style={{ left: `${left}%`, animationDelay: `${i * -3}s` }}
            />
          ))}
          {BUBBLES.map(([left, size, duration, delay], i) => (
            <span
              key={left}
              className="aq-bubble"
              style={{
                left: `${left}%`,
                bottom: `${(i * 37) % 75}%`,
                width: size,
                height: size,
                animationDuration: `${duration}s`,
                animationDelay: `${-delay}s`,
              }}
            />
          ))}
        </div>

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:pt-20">
          <HowItWorks />

          <Reveal className="mx-auto mt-24 max-w-2xl text-center sm:mt-36">
            <h2 className="aq-item text-4xl font-bold tracking-tight sm:text-5xl">
              What&apos;s coming
            </h2>
            <p className="aq-item aq-soft mt-4 text-base sm:text-lg" style={{ "--i": 2 }}>
              Two specialized solutions — one for technical infrastructure
              management, one for water billing operations.
            </p>
          </Reveal>

          {products.map((product, index) => {
            const Icon = product.icon;
            const Visual = product.visual;
            return (
              <Reveal
                as="article"
                key={product.name}
                id={productId(product)}
                className="mt-16 grid items-center gap-8 sm:mt-24 lg:grid-cols-2 lg:gap-14"
              >
                <div className={`aq-item min-w-0 ${index % 2 ? "lg:order-2" : ""}`}>
                  <Visual />
                </div>

                <div className="min-w-0">
                  <div className="aq-item flex items-center gap-4" style={{ "--i": 1 }}>
                    <span className="aq-icon flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl">
                      <Icon size={26} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        {product.name}
                      </h3>
                      <p className="aq-soft mt-1 text-sm">{product.tagline}</p>
                    </div>
                  </div>

                  <p className="aq-item mt-5 text-base leading-relaxed" style={{ "--i": 2 }}>
                    {product.description}
                  </p>

                  <ul className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-2">
                    {product.features.map((feature, i) => (
                      <li
                        key={feature}
                        className="aq-item flex items-start gap-3 text-sm"
                        style={{ "--i": 3 + i * 0.7 }}
                      >
                        <svg viewBox="0 0 20 20" className="aq-check" aria-hidden="true">
                          <circle cx="10" cy="10" r="10" />
                          <path d="M5.5 10.5L8.7 13.5L14.5 7" pathLength="1" />
                        </svg>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            );
          })}
        </div>

        <footer className="relative mx-auto flex max-w-6xl flex-col items-center gap-3 px-4 pb-14 pt-8 text-center">
          <Droplets size={32} aria-hidden="true" className="aq-bob" />
          <p className="text-base font-medium">
            This feature is currently under development.
          </p>
          <span className="aq-progress" aria-hidden="true" />
          <p className="aq-soft text-sm">
            © Aquentra — Drinking Water Infrastructure Platform
          </p>
        </footer>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Styles: every class is prefixed "aq-" so nothing leaks             */
/* ------------------------------------------------------------------ */

const styles = `
.aq-page { overflow: hidden; background: #04163d; color: #0b1f4d; }
.aq-hero { background: linear-gradient(#ffffff, #dcf1fe); }
.aq-badge { background: #1d4ed8; color: #fff; }
.aq-intro { color: #35507a; }
.aq-tagline { text-wrap: balance; }

.aq-wordmark { display: block; width: 100%; overflow: visible; touch-action: pan-y; }
.aq-wordmark text { font-size: 250px; font-weight: 800; }
.aq-glass { fill: #ffffff; stroke: #1d4ed8; stroke-width: 5; stroke-linejoin: round; paint-order: stroke; }
.aq-stream { fill: #38bdf8; transform: scaleY(0); transform-box: fill-box; transform-origin: top; transition: transform .35s ease-in; }
.aq-pipe-flow { stroke-dasharray: 26 34; stroke-linecap: round; animation: aq-flow 1s linear infinite; }
.aq-valve { animation: aq-turn 1.4s .2s cubic-bezier(.6,0,.2,1) both; }
.aq-letter-bubble { fill: #fff; opacity: 0; animation: aq-letter-bubble 5s ease-in infinite; }

.aq-waves { position: relative; height: clamp(90px, 13vw, 170px); margin-top: 24px; overflow: hidden; }
.aq-wave { position: absolute; left: 0; bottom: -1px; width: 200%; min-width: 1800px; height: 100%; animation: aq-drift 16s linear infinite; }
.aq-wave-2 { height: 82%; animation-duration: 11s; animation-direction: reverse; }
.aq-wave-3 { height: 62%; animation-duration: 8s; }

.aq-deep { background: linear-gradient(#0f57c4, #0a3a94 32%, #04163d); color: #fff; }
.aq-soft { color: #c3def9; }
.aq-ray { position: absolute; top: -10%; width: 16%; height: 900px; background: linear-gradient(rgba(186,230,253,0) 10%, rgba(186,230,253,.18) 35%, rgba(186,230,253,0)); transform: skewX(-18deg); animation: aq-ray 9s ease-in-out infinite alternate; }
.aq-bubble { position: absolute; bottom: 0; border-radius: 50%; border: 1.5px solid rgba(224,247,255,.55); background: rgba(224,247,255,.1); animation: aq-bubble linear infinite; }

.aq-clock { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(8px, 2vw, 16px); max-width: 460px; margin: 0 auto; }
.aq-cell-tank { position: relative; height: clamp(72px, 19vw, 92px); overflow: hidden; border: 3px solid #1d4ed8; border-radius: 18px; background: #fff; }
.aq-cell-water { position: absolute; inset: 0; background: linear-gradient(#8fd8fc, #56bdf6) 0 14px no-repeat; transition: transform 1s linear; }
.aq-cell-water svg { position: absolute; top: 0; left: 0; width: 400%; height: 15px; animation: aq-drift 7s linear infinite; }
.aq-cell-water path { fill: #8fd8fc; }
.aq-cell-number { position: absolute; inset: 0; display: grid; place-items: center; font-size: clamp(28px, 8vw, 42px); font-weight: 800; line-height: 1; font-variant-numeric: tabular-nums; }
.aq-cell-label { display: block; margin-top: 6px; font-size: 14px; font-weight: 600; color: #35507a; }
.aq-launch-date { margin-top: 12px; font-size: 15px; font-weight: 600; }
.aq-launched { margin-top: 28px; font-size: 24px; font-weight: 800; color: #1d4ed8; }

.aq-route { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.aq-route-shell { stroke: #8fb4ea; stroke-width: 24; }
.aq-route-bore { stroke: #08245e; stroke-width: 16; }
.aq-route-water { stroke: #38cdf8; stroke-width: 16; }
.aq-stops { position: relative; display: grid; gap: 96px; margin: 0; padding: 0; list-style: none; }
.aq-stops li { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); align-items: center; gap: 56px; }
.aq-stops li:nth-child(even) .aq-disc { order: 2; }
.aq-stops li:nth-child(even) .aq-stop-text { margin-left: auto; }
.aq-disc { width: 280px; height: 280px; margin: 0 auto; border-radius: 50%; overflow: hidden; border: 9px solid #8fb4ea; background: #08245e; transition: border-color .5s; }
.aq-disc svg { display: block; width: 100%; height: 100%; }
.aq-stop-text { max-width: 440px; }
.aq-on .aq-disc { border-color: #67e8f9; }
.aq-chip { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-top: 16px; padding: 0 18px; border-radius: 99px; background: #fff; color: #1d4ed8; font-size: 14px; font-weight: 600; text-decoration: none; }
.aq-chip:hover { background: #cdf5ff; }
.aq-chip:focus-visible { outline: 3px solid #67e8f9; outline-offset: 3px; }
.aq-page article { scroll-margin-top: 90px; }
@media (max-width: 767px) {
  .aq-stops { gap: 56px; }
  .aq-stops li { grid-template-columns: 112px minmax(0, 1fr); align-items: start; gap: 18px; }
  .aq-stops li:nth-child(even) .aq-disc { order: 0; }
  .aq-stops li:nth-child(even) .aq-stop-text { margin-left: 0; }
  .aq-disc { width: 112px; height: 112px; border-width: 5px; }
}
.aq-art-wave { animation: aq-art-wave 3.5s linear infinite; }
.aq-art-wave-2 { animation-direction: reverse; animation-duration: 5s; }
.aq-fill { transform: translateY(var(--empty)); transition: transform 2.4s cubic-bezier(.3,.7,.3,1); }
.aq-on .aq-fill { transform: none; }
.aq-draw { stroke-dasharray: 1; stroke-dashoffset: 1; transition: stroke-dashoffset .9s ease-out; }
.aq-on .aq-draw { stroke-dashoffset: 0; }
.aq-lamp { fill: #3a5290; transition: fill .6s .3s; }
.aq-on .aq-lamp { fill: #ffd766; }
.aq-tap { opacity: 0; stroke-dasharray: 14 4; transition: opacity .3s; }
.aq-on .aq-tap { opacity: 1; animation: aq-tap .4s linear infinite; }
.aq-on .aq-needle { animation: aq-spin 2s linear infinite; }
.aq-tick { transform: scale(0); transition: transform .5s .7s cubic-bezier(.3,1.7,.5,1); }
.aq-on .aq-tick { transform: scale(1); }

.aq-icon { background: #fff; color: #1d4ed8; }
.aq-stage { border-radius: 28px; overflow: hidden; background: #061f55; box-shadow: 0 30px 60px -20px rgba(2,10,35,.7); }
.aq-stage-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 20px; background: #0a2a6b; }
.aq-stage-bar strong, .aq-stage-bar span { display: block; }
.aq-stage-bar strong { font-size: 16px; }
.aq-stage-bar span { font-size: 14px; color: #c3def9; }
.aq-stage-bar button { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 18px; border: 0; border-radius: 999px; background: #fff; color: #1d4ed8; font-size: 14px; font-weight: 600; cursor: pointer; transition: opacity .3s; }
.aq-stage-bar button:disabled { opacity: .35; cursor: default; }
.aq-stage-bar button:focus-visible { outline: 3px solid #67e8f9; outline-offset: 2px; }

.aq-pipe { cursor: pointer; outline: none; }
.aq-pipe-body { stroke: #1c4a9e; transition: stroke .25s; }
.aq-pipe:hover .aq-pipe-body, .aq-pipe:focus-visible .aq-pipe-body { stroke: #4f8bf0; }
.aq-shut { transition: opacity .3s; pointer-events: none; }
.aq-junction { transition: fill .6s; }
.aq-home-water { transform-box: fill-box; transform-origin: bottom; transition: transform 1s cubic-bezier(.3,1.3,.5,1); }
.aq-tank { animation: aq-tank 3s ease-in-out infinite alternate; }

.aq-digit { fill: #fff; font-size: 28px; font-weight: 700; font-variant-numeric: tabular-nums; }
.aq-unit { fill: #1e3a8a; font-size: 16px; font-weight: 700; }
.aq-meter-flow { stroke-dasharray: 26 18; opacity: .3; transition: opacity .5s; }
[data-stage="0"] .aq-meter-flow { opacity: 1; animation: aq-meter .5s linear infinite; }
.aq-bill { transition: transform 1.3s steps(14); }
[data-stage="0"] .aq-bill { transform: translateY(-310px); transition: transform .45s ease-in; }
.aq-bill text { fill: #0b1f4d; }
.aq-bill .aq-bill-title { font-size: 20px; font-weight: 700; }
.aq-bill .aq-bill-small { font-size: 14px; fill: #52688f; }
.aq-bill .aq-bill-row { font-size: 15px; fill: #41577f; }
.aq-bill .aq-bill-value { font-size: 15px; font-weight: 600; }
.aq-bill .aq-bill-total { font-size: 28px; font-weight: 800; }
.aq-paid { opacity: 0; transform: scale(2.2); }
.aq-paid text { fill: #e11d48; font-size: 36px; font-weight: 800; }
[data-stage="2"] .aq-paid { opacity: 1; transform: scale(1); transition: transform .35s cubic-bezier(.3,1.6,.5,1), opacity .15s; }
.aq-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin: 0; padding: 16px 20px; list-style: none; background: #0a2a6b; font-size: 14px; font-weight: 600; }
.aq-steps li { padding-top: 10px; color: #a9c8ef; background: linear-gradient(#1c4a9e, #1c4a9e) top / 100% 4px no-repeat; position: relative; transition: color .4s; }
.aq-steps li::before { content: ""; position: absolute; top: 0; left: 0; width: 100%; height: 4px; background: #67e8f9; transform: scaleX(0); transform-origin: left; transition: transform .6s; }
.aq-steps .aq-on { color: #fff; }
.aq-steps .aq-on::before { transform: scaleX(1); }

.aq-check { width: 20px; height: 20px; flex: none; }
.aq-check circle { fill: #67e8f9; }
.aq-check path { fill: none; stroke: #04163d; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; }

.aq-progress { width: min(240px, 60vw); height: 6px; border-radius: 6px; overflow: hidden; background: #123a80; }
.aq-progress::before { content: ""; display: block; width: 40%; height: 100%; border-radius: 6px; background: #67e8f9; }

@media (prefers-reduced-motion: no-preference) {
  .aq-rise { animation: aq-rise .8s cubic-bezier(.2,.8,.2,1) both; }
  .aq-cell-number { animation: aq-count .35s ease-out; }
  .aq-wobble { animation: aq-wobble 2.4s ease-in-out infinite; }
  .aq-bob { animation: aq-bob 2.6s ease-in-out infinite; }
  .aq-progress::before { animation: aq-progress 1.9s ease-in-out infinite; }
  .aq-reveal .aq-item { opacity: 0; transform: translateY(36px); transition: opacity .7s, transform .9s cubic-bezier(.2,.8,.2,1); transition-delay: calc(var(--i, 0) * 90ms); }
  .aq-reveal.aq-in .aq-item { opacity: 1; transform: none; }
  .aq-reveal .aq-check path { stroke-dashoffset: 1; transition: stroke-dashoffset .5s ease-out; transition-delay: calc(var(--i, 0) * 90ms + 350ms); }
  .aq-reveal.aq-in .aq-check path { stroke-dashoffset: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .aq-page *, .aq-page *::before { animation: none !important; transition: none !important; }
  .aq-bubble, .aq-route-head { display: none; }
}

@keyframes aq-rise { from { opacity: 0; transform: translateY(28px); } }
@keyframes aq-flow { to { stroke-dashoffset: -60; } }
@keyframes aq-meter { to { stroke-dashoffset: -44; } }
@keyframes aq-turn { from { transform: rotate(-420deg); } }
@keyframes aq-letter-bubble { 0% { opacity: 0; transform: translateY(0); } 20% { opacity: .55; } 80% { opacity: .4; } 100% { opacity: 0; transform: translateY(-140px); } }
@keyframes aq-drift { to { transform: translateX(-50%); } }
@keyframes aq-ray { from { opacity: .35; transform: skewX(-18deg) translateX(-30px); } to { opacity: 1; transform: skewX(-18deg) translateX(40px); } }
@keyframes aq-bubble { 0% { transform: translate(0, 0); opacity: 0; } 8% { opacity: 1; } 50% { transform: translate(18px, -700px); } 90% { opacity: .8; } 100% { transform: translate(-8px, -1400px); opacity: 0; } }
@keyframes aq-tank { from { transform: translateY(-3px); } to { transform: translateY(5px); } }
@keyframes aq-art-wave { to { transform: translateX(120px); } }
@keyframes aq-tap { to { stroke-dashoffset: -18; } }
@keyframes aq-spin { to { transform: rotate(360deg); } }
@keyframes aq-count { from { opacity: 0; transform: translateY(-40%); } }
@keyframes aq-wobble { 0%, 100% { transform: rotate(-9deg); } 50% { transform: rotate(9deg); } }
@keyframes aq-bob { 50% { transform: translateY(-9px); } }
@keyframes aq-progress { from { transform: translateX(-110%); } to { transform: translateX(270%); } }
`;
