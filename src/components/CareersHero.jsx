import { useEffect, useRef, useState } from "react";

/* ------------------------------------------------------------------ */
/*  Careers page hero: one water project, built by five teams.         */
/*  Everything is drawn in code (canvas). No image, no extra package.  */
/*                                                                     */
/*  Usage:  import CareersHero from "../components/CareersHero";       */
/*          <CareersHero />                                            */
/* ------------------------------------------------------------------ */

/* Edit the wording here. `person` is the tag above the figure. */
const STAGES = [
  { label: "Planning", person: "Planner", line: "Survey the land and find the right site" },
  { label: "Hydraulic design", person: "Design engineer", line: "Draw the structure, line by line" },
  { label: "Hydraulic research", person: "Researcher", line: "Test how the water will really move" },
  { label: "Site engineering", person: "Site engineer", line: "Turn the drawing into concrete" },
  { label: "Technology", person: "Software engineer", line: "Watch it live and keep it running" },
];

const STAGE_SECONDS = 5; // how long each stage plays

/* ================= Scene: small maths helpers ================= */

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const mixRgb = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

/* ================= Scene: the land and the dam ================= */

const X = 2.6; // half width of the land
const Z0 = -2.3; // back edge
const Z1 = 2.3; // front edge
const FLOOR = -0.42; // underside of the model
const CREST = 0.66; // top of the dam
const RESERVOIR = 0.52; // full water level behind the dam
const RIVER = -0.02; // river level in front of the dam
const DAM_FRONT = 0.42; // land behind this line is drawn before the dam
const BLOCKS = 9;
const DAM_HALF = 1.42;

const riverX = (z) => 0.34 * Math.sin(z * 1.35) * smooth(0.1, 1.2, Math.abs(z));

function landHeight(x, z) {
  const d = Math.abs(x - riverX(z));
  const bank = smooth(0.34, 1.75, d);
  const hills =
    0.98 + 0.24 * Math.sin(2.1 * x + 1.3 * z) + 0.2 * Math.sin(3.4 * z - 1.7 * x + 1);
  const taper = z > 0 ? mix(1, 0.3, smooth(0.2, 2.1, z)) : 1;
  const bumps = 0.035 * Math.sin(7 * x + 2) * Math.sin(6 * z);
  // higher ground on both sides, so the dam ends sit inside the hills
  const shoulder = 0.3 * Math.exp(-((z / 0.55) ** 2)) * smooth(0.95, 1.5, Math.abs(x));
  return -0.1 + bank * (hills * taper + bumps) + shoulder;
}

/* Points a survey team would mark, joined up as a triangle network */
const SURVEY = [
  [-2.1, -1.5], [-1.3, -0.7], [-2.2, 0.1], [-1.25, 0.75], [-2.0, 1.5], [-0.85, 1.75],
  [2.1, -1.6], [1.3, -0.8], [2.2, -0.1], [1.2, 0.7], [2.05, 1.25], [1.6, 1.95],
];
const SURVEY_LINKS = [
  [0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4], [3, 5], [4, 5],
  [6, 7], [6, 8], [7, 8], [7, 9], [8, 9], [8, 10], [9, 10], [9, 11], [10, 11],
  [1, 7], [3, 9], [5, 11],
];

/* Live sensors for the Technology stage */
const SENSORS = [
  [-1.25, CREST, 0], [0, CREST + 0.06, 0], [1.25, CREST, 0],
  [-1.7, null, -1.1], [1.75, null, -1.2], [-1.2, null, 1.15], [1.25, null, 1.3],
];

/* The team. Each one arrives with their own stage and stays. */
const TEAM = [
  { x: -1.55, z: 1.55, shirt: "#1d4ed8", vest: "#f97316", hat: "#ffffff", skin: "#c68a5e", prop: "tripod" },
  { x: -0.68, z: 1.9, shirt: "#e2e8f0", vest: "#c5e21b", hat: "#facc15", skin: "#d9a06f", prop: "plan" },
  { x: 1.22, z: 0.98, shirt: "#ffffff", coat: true, hair: "#1c1917", skin: "#b9794c", prop: "flask" },
  { x: 1.02, z: 0.02, crest: true, shirt: "#1d4ed8", vest: "#f97316", hat: "#facc15", skin: "#8d5a3a", prop: "wave" },
  { x: 1.95, z: 1.85, shirt: "#38bdf8", hair: "#111827", skin: "#a56a43", prop: "tablet" },
];

/* Slow to fast water, the way flow studies colour it */
const FLOW = [[37, 99, 235], [34, 211, 238], [74, 222, 128], [250, 204, 21], [249, 115, 22], [239, 68, 68]];
const flowColor = (t) => {
  const p = clamp(t) * (FLOW.length - 1);
  const i = Math.min(FLOW.length - 2, Math.floor(p));
  return mixRgb(FLOW[i], FLOW[i + 1], p - i);
};

/* ================= Scene: renderer ================= */

function createScene(canvas) {
  const ctx = canvas.getContext("2d");
  let W = 0;
  let H = 0;
  let wide = false;
  let cols = 0;
  let rows = 0;
  let land = new Float32Array(0);
  let px = new Float32Array(0);
  let py = new Float32Array(0);

  // camera
  let cx = 0;
  let cy = 0;
  let S = 1;
  let sinY = 0;
  let cosY = 1;
  let sinP = 0;
  let cosP = 1;
  const DIST = 7;

  const project = (x, y, z) => {
    const xr = x * cosY - z * sinY;
    const zr = x * sinY + z * cosY;
    const k = (S * DIST) / (DIST - (zr * cosP + y * sinP));
    return [cx + xr * k, cy - (y * cosP - zr * sinP) * k, k];
  };

  const particles = Array.from({ length: 170 }, (_, i) => ({
    s: Math.random(),
    u: Math.random() * 2 - 1,
    v: 0.75 + Math.random() * 0.5,
    back: i % 5 === 0,
  }));

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return false;
    W = box.width;
    H = box.height;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    wide = W >= 1024;
    S = wide ? Math.min(W * 0.092, H * 0.214) : Math.min(W * 0.158, H * 0.23);
    cx = wide ? W * 0.712 : W * 0.5;
    cy = wide ? H * 0.465 : H * 0.47;

    cols = W < 640 ? 34 : 52;
    rows = W < 640 ? 30 : 46;
    const n = (cols + 1) * (rows + 1);
    land = new Float32Array(n);
    px = new Float32Array(n);
    py = new Float32Array(n);
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= cols; i++)
        land[j * (cols + 1) + i] = landHeight(mix(-X, X, i / cols), mix(Z0, Z1, j / rows));
    return true;
  }

  const poly = (pts) => {
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
  };
  const line = (a, b, t = 1) => {
    ctx.beginPath();
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(mix(a[0], b[0], t), mix(a[1], b[1], t));
    ctx.stroke();
  };

  /* ---------- land and water ---------- */

  function drawLand(from, to, v) {
    const n = cols + 1;
    const solid = v.solid;
    for (let j = from; j < to; j++) {
      const z = mix(Z0, Z1, (j + 0.5) / rows);
      const level = z < 0 ? mix(-0.3, RESERVOIR, v.water) : mix(-0.3, RIVER, v.water);
      for (let i = 0; i < cols; i++) {
        const a = j * n + i;
        const b = a + 1;
        const c = a + n + 1;
        const d = a + n;
        const under =
          (land[a] < level) + (land[b] < level) + (land[c] < level) + (land[d] < level);
        const slope = (land[b] - land[a]) * 3.4 - (land[d] - land[a]) * 1.4;
        const lit = clamp(0.5 - slope);
        const high = clamp((land[a] + 0.1) / 1.35);
        const plan = mixRgb([15, 38, 82], [30, 84, 158], lit * 0.6 + high * 0.4);
        const real = mixRgb(
          mixRgb([22, 84, 92], [62, 148, 116], lit),
          mixRgb([70, 128, 128], [196, 222, 206], lit),
          smooth(0.55, 1, high)
        );
        const deep = mixRgb([24, 92, 190], [56, 170, 236], 0.35 + 0.3 * lit);
        let fill = mixRgb(plan, real, solid);
        if (under === 4) fill = mixRgb(fill, deep, v.water);
        ctx.beginPath();
        ctx.moveTo(px[a], py[a]);
        ctx.lineTo(px[b], py[b]);
        ctx.lineTo(px[c], py[c]);
        ctx.lineTo(px[d], py[d]);
        ctx.closePath();
        ctx.fillStyle = css(fill);
        ctx.fill();
        const wire = mixRgb(fill, [92, 199, 255], under === 4 ? 0.1 : mix(0.42, 0.1, solid));
        ctx.strokeStyle = css(wire);
        ctx.lineWidth = 0.8;
        ctx.stroke();
        // shoreline: fill only the part of the square that is under water
        if (under && under < 4 && v.water > 0.02) {
          const ring = [a, b, c, d];
          ctx.beginPath();
          ring.forEach((p, k) => {
            const q = ring[(k + 1) % 4];
            const wet = land[p] < level;
            if (wet) ctx.lineTo(px[p], py[p]);
            if (wet !== land[q] < level) {
              const t = (level - land[p]) / (land[q] - land[p]);
              ctx.lineTo(mix(px[p], px[q], t), mix(py[p], py[q], t));
            }
          });
          ctx.closePath();
          ctx.fillStyle = css(deep, v.water);
          ctx.fill();
        }
      }
    }
  }

  function drawSkirt(v) {
    const n = cols + 1;
    const rise = v.rise;
    const front = [];
    for (let i = 0; i <= cols; i++) front.push([px[rows * n + i], py[rows * n + i]]);
    front.push(project(X, FLOOR * rise, Z1), project(-X, FLOOR * rise, Z1));
    poly(front);
    ctx.fillStyle = css(mixRgb([17, 45, 94], [30, 62, 92], v.solid));
    ctx.fill();
    // a side wall only shows when the camera has moved past it
    if (Math.abs(DIST * cosP * sinY) <= X) return;
    const side = [];
    const e = sinY > 0 ? cols : 0;
    for (let j = 0; j <= rows; j++) side.push([px[j * n + e], py[j * n + e]]);
    const sx = sinY > 0 ? X : -X;
    side.push(project(sx, FLOOR * rise, Z1), project(sx, FLOOR * rise, Z0));
    poly(side);
    ctx.fillStyle = css(mixRgb([12, 34, 74], [22, 48, 76], v.solid));
    ctx.fill();
  }

  /* ---------- survey ---------- */

  function drawSurvey(v, time) {
    const show = v.survey;
    const fade = 1 - v.solid;
    if (show < 0.01) return;
    const pts = SURVEY.map(([x, z]) => project(x, landHeight(x, z) * v.rise + 0.03, z));
    ctx.lineWidth = 1.4;
    SURVEY_LINKS.forEach(([a, b], i) => {
      const t = clamp(show * 2.2 - 0.6 - (i / SURVEY_LINKS.length) * 0.6);
      if (t <= 0) return;
      ctx.strokeStyle = `rgba(250,204,21,${0.6 * fade * (1 - 0.55 * v.wire)})`;
      line(pts[a], pts[b], t);
    });
    pts.forEach((p, i) => {
      const t = clamp(show * 2.4 - (i / pts.length) * 1.2);
      if (t <= 0) return;
      const drop = (1 - t) * (1 - t) * 60;
      const r = p[2] * 0.026;
      const ring = (time * 0.7 + i * 0.37) % 1;
      ctx.strokeStyle = `rgba(250,204,21,${(1 - ring) * 0.7 * t * fade})`;
      ctx.beginPath();
      ctx.ellipse(p[0], p[1], r * (1 + ring * 4), r * (0.5 + ring * 2), 0, 0, 7);
      ctx.stroke();
      ctx.fillStyle = `rgba(253,224,71,${t * fade})`;
      ctx.beginPath();
      ctx.arc(p[0], p[1] - drop, r, 0, 7);
      ctx.fill();
    });
  }

  /* A bright line that sweeps the land while the survey runs */
  function drawScan(v, time) {
    if (v.scan < 0.02) return;
    const x = -X + ((time * 0.42) % 1) * 2 * X;
    for (const [w, a] of [[9, 0.12], [2, 0.9]]) {
      ctx.beginPath();
      for (let j = 0; j <= 60; j++) {
        const z = mix(Z0, Z1, j / 60);
        const p = project(x, landHeight(x, z) * v.rise + 0.012, z);
        if (j) ctx.lineTo(p[0], p[1]);
        else ctx.moveTo(p[0], p[1]);
      }
      ctx.lineWidth = w;
      ctx.strokeStyle = `rgba(125,211,252,${a * v.scan})`;
      ctx.stroke();
    }
  }

  /* ---------- dam ---------- */

  const isBay = (i) => i >= 2 && i <= 6;
  const footY = (x) => {
    // where the sloping face meets the land
    let y = -0.1;
    for (let k = 0; k < 4; k++) y = landHeight(x, 0.09 + (CREST - y) * 0.42);
    return Math.min(y, CREST - 0.02);
  };
  const DAM = Array.from({ length: BLOCKS }, (_, i) => {
    const x0 = mix(-DAM_HALF, DAM_HALF, i / BLOCKS);
    const x1 = mix(-DAM_HALF, DAM_HALF, (i + 1) / BLOCKS);
    return { x0, x1, y0: footY(x0), y1: footY(x1), bay: isBay(i) };
  });
  const faceZ = (y) => 0.09 + (CREST - y) * 0.42;

  function drawDam(v, time) {
    // Drawing: lines appear block by block
    if (v.wire > 0.01) {
      ctx.lineWidth = 1.6;
      DAM.forEach((b, i) => {
        const t = clamp(v.wire * 2.4 - (i / BLOCKS) * 1.4);
        if (t <= 0) return;
        const A = project(b.x0, b.y0, faceZ(b.y0));
        const B = project(b.x1, b.y1, faceZ(b.y1));
        const C = project(b.x1, CREST, 0.09);
        const D = project(b.x0, CREST, 0.09);
        const E = project(b.x0, CREST, -0.12);
        const F = project(b.x1, CREST, -0.12);
        poly([A, B, C, D]);
        ctx.fillStyle = `rgba(92,199,255,${0.13 * t})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(186,230,253,${0.95 * (1 - v.solid * 0.9)})`;
        line(A, D, t);
        line(D, C, t);
        line(D, E, t);
        line(E, F, t);
        line(A, B, t);
        if (i === BLOCKS - 1) line(B, C, t);
        if (b.bay) {
          ctx.strokeStyle = `rgba(92,199,255,${0.6 * (1 - v.solid)})`;
          line(A, C, t);
        }
      });
      // dimension line above the crest
      const t = clamp(v.wire * 1.8 - 0.8);
      const a = 0.9 * t * (1 - v.water);
      if (a > 0.02) {
        ctx.strokeStyle = `rgba(253,224,71,${a})`;
        const L = project(-DAM_HALF, CREST + 0.3, 0);
        const R = project(DAM_HALF, CREST + 0.3, 0);
        line(L, R, t);
        line(project(-DAM_HALF, CREST + 0.38, 0), project(-DAM_HALF, CREST + 0.06, 0));
        line(project(DAM_HALF, CREST + 0.38, 0), project(DAM_HALF, CREST + 0.06, 0));
      }
    }

    // Construction: each block rises out of the ground
    if (v.solid > 0.005) {
      const order = sinY > 0 ? DAM : [...DAM].reverse();
      order.forEach((b) => {
        const i = DAM.indexOf(b);
        const raw = clamp(v.solid * 2.3 - (i / BLOCKS) * 1.3);
        if (raw <= 0) return;
        const t = 1 - Math.pow(1 - raw, 3);
        const top0 = mix(b.y0, CREST, t);
        const top1 = mix(b.y1, CREST, t);
        const A = project(b.x0, b.y0, faceZ(b.y0));
        const B = project(b.x1, b.y1, faceZ(b.y1));
        const C = project(b.x1, top1, faceZ(top1));
        const D = project(b.x0, top0, faceZ(top0));
        const E = project(b.x0, top0, -0.12);
        const F = project(b.x1, top1, -0.12);
        poly([D, C, F, E]);
        ctx.fillStyle = "#f1f5f9";
        ctx.fill();
        poly([A, B, C, D]);
        const g = ctx.createLinearGradient(0, D[1], 0, A[1]);
        g.addColorStop(0, b.bay ? "#c3d0de" : "#d6dfe9");
        g.addColorStop(1, b.bay ? "#8a9cb2" : "#9fb0c4");
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = "rgba(71,95,125,.55)";
        ctx.lineWidth = 1;
        ctx.stroke();
      });
    }

    drawSpill(v, time);

    // Piers, gates and the walkway sit on top of the spillway
    if (v.solid > 0.75) {
      const a = smooth(0.75, 0.98, v.solid);
      ctx.globalAlpha = a;
      DAM.forEach((b) => {
        if (!b.bay) return;
        const open = 0.13 * v.live;
        const m = 0.045;
        const g0 = CREST - 0.17 + open;
        const g1 = CREST + 0.02 + open;
        poly([
          project(b.x0 + m, g0, faceZ(g0) + 0.01),
          project(b.x1 - m, g0, faceZ(g0) + 0.01),
          project(b.x1 - m, g1, 0.1),
          project(b.x0 + m, g1, 0.1),
        ]);
        ctx.fillStyle = "#f59e0b";
        ctx.fill();
      });
      for (let i = 2; i <= 7; i++) {
        const x = mix(-DAM_HALF, DAM_HALF, i / BLOCKS);
        const m = 0.035;
        const y0 = 0.32;
        const y1 = CREST + 0.22;
        poly([
          project(x - m, y0, faceZ(y0) + 0.05),
          project(x + m, y0, faceZ(y0) + 0.05),
          project(x + m, y1, 0.14),
          project(x - m, y1, 0.14),
        ]);
        ctx.fillStyle = "#eef3f8";
        ctx.fill();
        ctx.strokeStyle = "rgba(71,95,125,.5)";
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }
      const l = mix(-DAM_HALF, DAM_HALF, 2 / BLOCKS) - 0.05;
      const r = -l;
      poly([
        project(l, CREST + 0.21, 0.15),
        project(r, CREST + 0.21, 0.15),
        project(r, CREST + 0.27, 0.15),
        project(l, CREST + 0.27, 0.15),
      ]);
      ctx.fillStyle = "#1d4ed8";
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  /* Water running down the spillway: test colours first, white water later */
  function drawSpill(v, time) {
    const amount = v.water * mix(1, 0.4, v.solid) + v.live * 0.6;
    if (amount < 0.05) return;
    DAM.forEach((b, bi) => {
      if (!b.bay) return;
      if (v.live > 0.02) {
        const m = 0.045;
        poly([
          project(b.x0 + m, b.y0, faceZ(b.y0) + 0.02),
          project(b.x1 - m, b.y1, faceZ(b.y1) + 0.02),
          project(b.x1 - m, CREST - 0.05, faceZ(CREST - 0.05) + 0.02),
          project(b.x0 + m, CREST - 0.05, faceZ(CREST - 0.05) + 0.02),
        ]);
        ctx.fillStyle = `rgba(125,211,252,${0.85 * v.live})`;
        ctx.fill();
      }
      for (let k = 0; k < 6; k++) {
        const x = mix(b.x0 + 0.06, b.x1 - 0.06, k / 5);
        const foot = mix(b.y0, b.y1, k / 5);
        const s = (time * 1.1 + ((k * 7 + bi * 3) % 10) / 10) % 1;
        const y0 = mix(CREST - 0.06, foot, s * s);
        const y1 = mix(CREST - 0.06, foot, Math.min(1, s + 0.24) ** 2);
        const c = mixRgb(flowColor(0.25 + s * 0.75), [255, 255, 255], v.solid);
        ctx.strokeStyle = css(c, 0.9 * clamp(amount));
        ctx.lineWidth = 2.2;
        line(project(x, y0, faceZ(y0) + 0.03), project(x, y1, faceZ(y1) + 0.03));
      }
    });
  }

  /* Streaks of water moving through the reservoir and down the river */
  function drawFlow(v, time) {
    if (v.water < 0.05) return;
    ctx.lineCap = "round";
    particles.forEach((p) => {
      const s = (p.s + time * p.v * (p.back ? 0.05 : 0.17)) % 1;
      const pts = [];
      for (let k = 0; k < 4; k++) {
        const q = s - k * (p.back ? 0.012 : 0.018);
        if (q < 0) break;
        const z = p.back ? mix(Z0 + 0.05, -0.2, q) : mix(0.42, Z1, q);
        const x = riverX(z) + p.u * (p.back ? 0.55 : mix(0.42, 0.3, smooth(0, 0.3, q)));
        const y = p.back ? RESERVOIR * v.water + 0.01 : RIVER + 0.02;
        pts.push(project(x, y, z));
      }
      if (pts.length < 2) return;
      const speed = p.back ? 0.05 + s * 0.2 : clamp(1.02 - s * 1.05 - Math.abs(p.u) * 0.28);
      const c = mixRgb(flowColor(speed), [224, 242, 254], v.solid * 0.85);
      ctx.strokeStyle = css(c, 0.9 * v.water * Math.sin(Math.PI * clamp(s * 1.04)) ** 0.4);
      ctx.lineWidth = p.back ? 1.4 : mix(2.6, 1.8, v.solid);
      ctx.beginPath();
      pts.forEach((q, i) => (i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])));
      ctx.stroke();
    });
    // spray at the foot of the dam
    if (v.live > 0.05) {
      for (let i = 0; i < 26; i++) {
        const t = (time * 0.8 + i * 0.137) % 1;
        const p = project(-0.72 + (i / 25) * 1.44, 0.02 + t * 0.2, 0.46 + (i % 3) * 0.05);
        ctx.fillStyle = `rgba(240,249,255,${(1 - t) * 0.5 * v.live})`;
        ctx.beginPath();
        ctx.arc(p[0], p[1], p[2] * (0.025 + t * 0.06), 0, 7);
        ctx.fill();
      }
    }
  }

  /* ---------- live monitoring ---------- */

  function drawLive(v, time) {
    const a = v.live;
    if (a < 0.02) return;
    const hub = project(0, 1.62 + 0.03 * Math.sin(time * 1.6), 0);
    const w = S * 0.92;
    const h = w * 0.5;
    const pts = SENSORS.map(([x, y, z]) => project(x, (y ?? landHeight(x, z)) + 0.05, z));
    pts.forEach((p, i) => {
      const end = [hub[0], hub[1] + h * 0.5];
      const mid = [mix(p[0], end[0], 0.5), Math.min(p[1], end[1]) - S * 0.12];
      ctx.strokeStyle = `rgba(125,211,252,${0.6 * a})`;
      ctx.lineWidth = 1.3;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.moveTo(p[0], p[1]);
      ctx.quadraticCurveTo(mid[0], mid[1], end[0], end[1]);
      ctx.stroke();
      ctx.setLineDash([]);
      const t = (time * 0.55 + i * 0.31) % 1;
      const u = 1 - t;
      ctx.fillStyle = `rgba(255,255,255,${a})`;
      ctx.beginPath();
      ctx.arc(
        u * u * p[0] + 2 * u * t * mid[0] + t * t * end[0],
        u * u * p[1] + 2 * u * t * mid[1] + t * t * end[1],
        2.8, 0, 7
      );
      ctx.fill();
      const ring = (time * 0.9 + i * 0.2) % 1;
      ctx.strokeStyle = `rgba(74,222,128,${(1 - ring) * a})`;
      ctx.beginPath();
      ctx.arc(p[0], p[1], 4 + ring * 12, 0, 7);
      ctx.stroke();
      ctx.fillStyle = `rgba(74,222,128,${a})`;
      ctx.beginPath();
      ctx.arc(p[0], p[1], 4, 0, 7);
      ctx.fill();
    });
    // floating screen with a moving chart
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(hub[0], hub[1]);
    ctx.scale(mix(0.7, 1, a), mix(0.7, 1, a));
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, 8);
    ctx.fillStyle = "rgba(10,27,62,.94)";
    ctx.fill();
    ctx.strokeStyle = "#5cc7ff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const q = i / 40;
      const y = 0.55 * Math.sin(q * 9 + time * 2.4) + 0.3 * Math.sin(q * 21 + time * 3.1);
      const X0 = -w * 0.42 + q * w * 0.52;
      if (i) ctx.lineTo(X0, y * h * 0.28);
      else ctx.moveTo(X0, y * h * 0.28);
    }
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 2;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const bar = h * (0.3 + 0.26 * (1 + Math.sin(time * 1.7 + i * 1.4)) * 0.8);
      ctx.fillStyle = i === 2 ? "#facc15" : "#38bdf8";
      ctx.fillRect(w * (0.17 + i * 0.075), h * 0.36 - bar, w * 0.045, bar);
    }
    ctx.restore();
  }

  /* ---------- people ---------- */

  function drawPerson(m, show, active, label, time, k) {
    const y = m.crest ? CREST : landHeight(m.x, m.z);
    const p = project(m.x, y, m.z);
    const pop = show < 1 ? show * (1 + 0.5 * Math.sin(show * Math.PI)) : 1;
    const h = p[2] * (m.crest ? 0.42 : 0.5) * pop;
    if (h < 3) return;
    const u = h / 100; // figure is 100 units tall
    const breathe = Math.sin(time * 2.2 + k) * 0.8;
    const L = (x0, y0, x1, y1, w, color) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    };
    ctx.save();
    ctx.translate(p[0], p[1]);
    ctx.scale(u, u);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.fillStyle = "rgba(4,14,34,.38)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 7, 0, 0, 7);
    ctx.fill();

    if (m.prop === "tripod") {
      L(36, -44, 26, 0, 3.5, "#facc15");
      L(36, -44, 37, 3, 3.5, "#facc15");
      L(36, -44, 47, 0, 3.5, "#facc15");
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(28, -58, 17, 13);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(43, -55, 6, 7);
    }

    // legs and body
    L(-6, -36, -7, -4, 11, "#24324d");
    L(6, -36, 7, -4, 11, "#2c3c5b");
    L(-9, -1, -5, -1, 7, "#0b1220");
    L(6, -1, 11, -1, 7, "#0b1220");
    ctx.translate(0, breathe);
    const arm = m.shirt === "#ffffff" ? "#dbe5f0" : m.shirt;
    let hand = [-19, -40];
    L(-13, -64, -19, -50, 8, arm);
    L(-19, -50, hand[0], hand[1], 7, arm);
    ctx.fillStyle = m.shirt;
    ctx.beginPath();
    ctx.roundRect(-15, -71, 30, m.coat ? 46 : 38, 9);
    ctx.fill();
    if (m.vest) {
      ctx.fillStyle = m.vest;
      ctx.beginPath();
      ctx.roundRect(-15, -69, 30, 35, 6);
      ctx.fill();
      ctx.fillStyle = m.shirt;
      ctx.beginPath();
      ctx.moveTo(-6, -71);
      ctx.lineTo(6, -71);
      ctx.lineTo(0, -57);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(-15, -48, 30, 5);
    } else if (m.coat) {
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath();
      ctx.moveTo(-5, -71);
      ctx.lineTo(5, -71);
      ctx.lineTo(0, -55);
      ctx.fill();
      L(0, -55, 0, -28, 1.5, "#94a3b8");
    }

    // head
    L(0, -74, 0, -70, 8, m.skin);
    ctx.fillStyle = m.skin;
    ctx.beginPath();
    ctx.arc(0, -84, 10.5, 0, 7);
    ctx.fill();
    ctx.fillStyle = m.hat || m.hair;
    ctx.beginPath();
    ctx.arc(0, -86, 12, Math.PI, 0);
    ctx.fill();
    if (m.hat) ctx.fillRect(-14, -87.5, 29, 3.5);
    ctx.fillStyle = "#1e1b18";
    ctx.fillRect(2, -83, 2.4, 3);
    ctx.fillRect(7, -83, 2.4, 3);

    // working arm and tool
    const swing = Math.sin(time * 3 + k);
    if (m.prop === "tripod") {
      hand = [27, -51];
      L(13, -64, 17, -53, 8, arm);
      L(17, -53, hand[0], hand[1], 7, arm);
    } else if (m.prop === "plan") {
      hand = [17, -47 + swing];
      L(13, -64, 20, -54, 8, arm);
      ctx.save();
      ctx.translate(4, -48 + swing);
      ctx.rotate(-0.1);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(-19, -11, 38, 24);
      ctx.strokeStyle = "#1d4ed8";
      ctx.lineWidth = 2;
      ctx.strokeRect(-14, -6, 12, 9);
      ctx.beginPath();
      ctx.moveTo(2, 8);
      ctx.lineTo(8, -5);
      ctx.lineTo(14, 8);
      ctx.stroke();
      ctx.restore();
      hand = [22, -44 + swing];
    } else if (m.prop === "flask") {
      hand = [25, -58 + swing * 2];
      L(13, -64, 19, -52, 8, arm);
      L(19, -52, hand[0], hand[1], 7, arm);
      ctx.save();
      ctx.translate(hand[0] + 1, hand[1] - 6);
      ctx.rotate(swing * 0.14);
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.moveTo(-3, -16);
      ctx.lineTo(3, -16);
      ctx.lineTo(3, -7);
      ctx.lineTo(11, 6);
      ctx.lineTo(-11, 6);
      ctx.lineTo(-3, -7);
      ctx.fill();
      ctx.fillStyle = "#d946ef";
      ctx.beginPath();
      ctx.moveTo(-6, -2);
      ctx.lineTo(6, -2);
      ctx.lineTo(11, 6);
      ctx.lineTo(-11, 6);
      ctx.fill();
      ctx.restore();
    } else if (m.prop === "wave") {
      hand = [27 + swing * 4, -88];
      L(13, -64, 24, -70, 8, arm);
      L(24, -70, hand[0], hand[1], 7, arm);
    } else {
      hand = [17, -49];
      L(13, -64, 21, -53, 8, arm);
      L(21, -53, hand[0], hand[1], 7, arm);
      ctx.save();
      ctx.translate(6, -53);
      ctx.rotate(-0.16);
      ctx.fillStyle = "#0b1b3e";
      ctx.beginPath();
      ctx.roundRect(-13, -9, 27, 18, 3);
      ctx.fill();
      ctx.fillStyle = "#4ade80";
      for (let i = 0; i < 4; i++) {
        const bar = 5 + 3.5 * Math.sin(time * 4 + i * 1.3);
        ctx.fillRect(-9 + i * 5, 6 - bar, 3, bar);
      }
      ctx.restore();
    }
    ctx.fillStyle = m.skin;
    ctx.beginPath();
    ctx.arc(hand[0], hand[1], 4.5, 0, 7);
    ctx.fill();
    ctx.restore();

    // name tag for the team at work
    if (active > 0.02) {
      const size = wide ? 14 : 12;
      ctx.font = `600 ${size}px Inter, system-ui, sans-serif`;
      const tw = ctx.measureText(label).width + 20;
      const tx = clamp(p[0], tw / 2 + 6, W - tw / 2 - 6);
      const ty = p[1] - h * 1.05 - 20 - (1 - active) * 8 - (m.crest ? h * 0.06 : 0);
      ctx.globalAlpha = active;
      ctx.fillStyle = "#1d4ed8";
      ctx.beginPath();
      ctx.roundRect(tx - tw / 2, ty - 13, tw, 26, 7);
      ctx.moveTo(p[0] - 6, ty + 12);
      ctx.lineTo(p[0] + 6, ty + 12);
      ctx.lineTo(p[0], ty + 19);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, tx, ty + 1);
      ctx.globalAlpha = 1;
    }
  }

  /* ---------- one frame ---------- */

  function render(v, time, view) {
    if (!W) return;
    ctx.clearRect(0, 0, W, H);
    const yaw = 0.29 + 0.11 * Math.sin(time * 0.22) + view.x * 0.16;
    const pitch = 0.56 + view.y * 0.07;
    sinY = Math.sin(yaw);
    cosY = Math.cos(yaw);
    sinP = Math.sin(pitch);
    cosP = Math.cos(pitch);

    const n = cols + 1;
    for (let j = 0; j <= rows; j++) {
      const z = mix(Z0, Z1, j / rows);
      const base = z < 0 ? RESERVOIR : RIVER;
      const level = mix(-0.3, base, v.water);
      for (let i = 0; i <= cols; i++) {
        const x = mix(-X, X, i / cols);
        const id = j * n + i;
        // the land rises as a wave from the river outwards
        const t = smooth(0, 1, v.rise * 1.9 - (Math.abs(x) / X) * 0.9);
        let y = land[id] * t;
        if (y < level) y = level + 0.008 * Math.sin(time * 2 + x * 6 + z * 5) * v.water;
        const p = project(x, y, z);
        px[id] = p[0];
        py[id] = p[1];
      }
    }

    const split = Math.round(((DAM_FRONT - Z0) / (Z1 - Z0)) * rows);
    drawLand(0, split, v);
    drawDam(v, time);
    drawLand(split, rows, v);
    drawSkirt(v);
    drawFlow(v, time);
    drawScan(v, time);
    drawSurvey(v, time);
    drawLive(v, time);
    TEAM.map((m, k) => ({ m, k, depth: m.x * sinY + m.z * cosY }))
      .sort((a, b) => a.depth - b.depth)
      .forEach(({ m, k }) => drawPerson(m, v.team[k], v.tag[k], STAGES[k].person, time, k));
  }

  return { resize, render };
}

/* Where every part of the scene should be at a given moment */
function targets(clock) {
  const i = Math.min(STAGES.length - 1, Math.floor(clock));
  const p = clock - i;
  const during = (k, len) => (i > k ? 1 : i === k ? clamp(p / len) : 0);
  return {
    rise: 1,
    survey: during(0, 0.7),
    scan: i === 0 ? 1 : 0,
    wire: during(1, 0.75),
    water: during(2, 0.4),
    solid: during(3, 0.8),
    live: during(4, 0.25),
    team: STAGES.map((_, k) => (i >= k ? 1 : 0)),
    tag: STAGES.map((_, k) => (i === k ? 1 : 0)),
  };
}

const START = {
  rise: 0, survey: 0, scan: 0, wire: 0, water: 0, solid: 0, live: 0,
  team: STAGES.map(() => 0),
  tag: STAGES.map(() => 0),
};

function approach(v, to, k) {
  const out = {};
  for (const key in to)
    out[key] = Array.isArray(to[key])
      ? to[key].map((t, i) => mix(v[key][i], t, k))
      : mix(v[key], to[key], key === "rise" ? k * 0.4 : k);
  return out;
}

/* ================= Styles ================= */

/* The layout lives here instead of in Tailwind classes, so it looks the
   same even if Tailwind has not picked up this file. */
const STYLES = `
.ch-hero{position:relative;isolation:isolate;width:100%;overflow:hidden;background:#10203f;color:#fff}
.ch-text{position:relative;z-index:2;padding:64px 16px 0}
.ch-text h1{margin:0;font-size:36px;line-height:1.1;font-weight:700;letter-spacing:-.025em;color:#fff}
.ch-text p{margin:24px 0 0;max-width:42rem;font-size:16px;line-height:28px;color:#e2e8f0}
.ch-cta{display:inline-flex;align-items:center;gap:8px;margin-top:32px;padding:12px 24px;border-radius:8px;background:#155dfc;color:#fff;font-size:14px;line-height:20px;font-weight:600;text-decoration:none;box-shadow:0 10px 15px -3px rgba(28,57,142,.3);transition:background .15s}
.ch-cta:hover{background:#1447e6}
.ch-cta svg{width:16px;height:16px}
.ch-scene{position:relative;z-index:0;height:360px;background:radial-gradient(circle at 50% 50%,#1f4f93 0%,#10203f 68%)}
.ch-scene canvas{display:block;width:100%;height:100%}
.ch-stages{position:relative;z-index:2;padding:0 16px 24px}
.ch-now{margin:0;text-align:center;font-size:14px;line-height:20px;color:#e2e8f0}
.ch-now strong{display:block;font-weight:600;color:#fff}
.ch-row{display:flex;align-items:flex-end;gap:8px}
.ch-stage{display:flex;flex:1 1 0;min-width:0;min-height:44px;flex-direction:column;justify-content:flex-end;margin:0;padding:0 0 16px;border:0;background:none;color:#cbd5e1;font:inherit;text-align:left;cursor:pointer}
.ch-stage:hover,.ch-stage[aria-current]{color:#fff}
.ch-name{display:none;margin-bottom:8px;font-size:13px;line-height:1.25;font-weight:600;transition:color .15s}
.ch-track{display:block;width:100%;height:4px;overflow:hidden;border-radius:4px;background:rgba(255,255,255,.25)}
.ch-fill{display:block;width:100%;height:100%;border-radius:4px;background:#5cc7ff;transform:scaleX(0);transform-origin:left}
.ch-pause{display:flex;flex:none;align-items:center;justify-content:center;width:36px;height:44px;margin:0;padding:0;border:0;background:none;color:#e2e8f0;cursor:pointer}
.ch-pause:hover{color:#fff}
.ch-pause svg{width:20px;height:20px}
.ch-hero a:focus-visible,.ch-hero button:focus-visible{outline:2px solid #5cc7ff;outline-offset:3px;border-radius:6px}
@media (min-width:640px){
.ch-text{padding:80px 24px 0}
.ch-text h1{font-size:48px}
.ch-scene{height:460px}
.ch-stages{padding:0 24px 24px}
}
@media (min-width:1024px){
.ch-hero{display:flex;align-items:center;aspect-ratio:2200/860;min-height:560px}
.ch-text{box-sizing:border-box;width:38%;padding:0 0 32px 4.3%}
.ch-text h1{font-size:60px}
.ch-scene{position:absolute;inset:0;height:auto;background:radial-gradient(circle at 70% 46%,#2360ad 0%,#17386f 30%,#10203f 58%)}
.ch-stages{position:absolute;right:2.5%;bottom:20px;width:54%;padding:0}
.ch-now{display:none}
.ch-row{gap:14px}
.ch-stage{padding-bottom:8px}
.ch-name{display:block}
}
@media (min-width:1280px){
.ch-text p{font-size:18px;line-height:32px}
.ch-name{font-size:14px}
}
`;

/* ================= Component ================= */

export default function CareersHero() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const barsRef = useRef([]);
  const apiRef = useRef(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const section = sectionRef.current;
    const scene = createScene(canvasRef.current);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let clock = 0; // 0 to 5, one unit per stage
    let time = 0; // seconds, for loops such as water and arms
    let values = START;
    let last = 0;
    let raf = 0;
    let visible = true;
    let run = !calm;
    let shown = -1;
    const mouse = { x: 0, y: 0 };
    const view = { x: 0, y: 0 };

    const paintBars = () => {
      barsRef.current.forEach((el, i) => {
        if (el) el.style.transform = `scaleX(${clamp(clock - i)})`;
      });
      const now = Math.min(STAGES.length - 1, Math.floor(clock));
      if (now !== shown) {
        shown = now;
        setActive(now);
      }
    };

    const frame = (ts) => {
      const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016);
      last = ts;
      time += dt;
      clock += dt / STAGE_SECONDS;
      if (clock >= STAGES.length) clock = 0;
      values = approach(values, targets(clock), 1 - Math.exp(-dt * 6));
      view.x += (mouse.x - view.x) * 0.05;
      view.y += (mouse.y - view.y) * 0.05;
      scene.render(values, time, view);
      paintBars();
      raf = requestAnimationFrame(frame);
    };

    // finished picture of the current stage, used when nothing is moving
    const still = () => {
      values = targets(Math.floor(Math.min(clock, STAGES.length - 0.01)) + 0.99);
      scene.render(values, time, view);
      paintBars();
    };

    const update = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (run && visible) raf = requestAnimationFrame(frame);
    };

    const resizer = new ResizeObserver(() => {
      if (scene.resize()) scene.render(values, time, view);
    });
    resizer.observe(canvasRef.current);

    const watcher = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    watcher.observe(section);

    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      const r = section.getBoundingClientRect();
      mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1;
    };
    section.addEventListener("pointermove", onMove);

    scene.resize();
    if (calm) {
      clock = STAGES.length - 0.01;
      setPlaying(false);
      still();
    }

    apiRef.current = {
      go(i) {
        clock = run ? i : i + 0.99;
        if (!run) still();
      },
      play(on) {
        run = on;
        if (on && clock >= STAGES.length - 0.05) clock = 0;
        update();
      },
    };

    return () => {
      cancelAnimationFrame(raf);
      resizer.disconnect();
      watcher.disconnect();
      section.removeEventListener("pointermove", onMove);
    };
  }, []);

  const toggle = () => {
    apiRef.current?.play(!playing);
    setPlaying(!playing);
  };

  return (
    <section
      ref={sectionRef}
      className="ch-hero"
    >
      <style>{STYLES}</style>

      {/* Text */}
      <div className="ch-text">
        <h1>
          Careers
        </h1>

        <p>
          At Infraplan, engineers, planners, researchers, and innovators work
          together to shape the future of water infrastructure, engineering,
          hydraulic research, and technology. Whether you&apos;re beginning your
          career or bringing years of experience, you&apos;ll find opportunities
          to learn, collaborate, and contribute to meaningful projects that
          strengthen communities and create a more sustainable future.
        </p>

        <a
          href="#openings"
          className="ch-cta"
        >
          Explore Opportunities
          <svg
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
        </a>
      </div>

      {/* Animation */}
      <div className="ch-scene">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Animation of a water project taking shape: a planner surveys a river valley, a design engineer draws a dam, a researcher tests the flow, a site engineer builds it, and a software engineer monitors it."
        />
      </div>

      {/* Stage controls */}
      <div className="ch-stages">
        <p className="ch-now">
          <strong>{STAGES[active].label}</strong>
          {STAGES[active].line}
        </p>
        <div className="ch-row">
          {STAGES.map((stage, i) => (
            <button
              key={stage.label}
              type="button"
              onClick={() => apiRef.current?.go(i)}
              aria-label={`Show ${stage.label}`}
              aria-current={active === i ? "step" : undefined}
              className="ch-stage"
            >
              <span className="ch-name">{stage.label}</span>
              <span className="ch-track">
                <span
                  ref={(el) => {
                    barsRef.current[i] = el;
                  }}
                  className="ch-fill"
                />
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={toggle}
            aria-label={playing ? "Pause animation" : "Play animation"}
            className="ch-pause"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" /> : <path d="M6 3.5v13l10.5-6.5z" />}
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
