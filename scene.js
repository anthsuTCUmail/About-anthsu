// Prof. Chun-Chia Hsu — Academic Pop-up Campus (3D Papercraft Scene)
// Route A: 100% procedural cardstock diorama (zero personal photos / PII).
// Interaction: Chapter / Hotspot click navigation with smooth camera glide.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { PROFILE } from './data/profile.js';
import {
  C, moundPts, ridgePts,
  buildMainHall, buildXRStudio, buildTrafficLab, buildMedicalPavilion, buildHonorPavilion, buildAwardTrophy, buildPostKiosk,
  camphorTree, coastalCypress, floweringShrubNode, grassTuft, flowerBed, coastalRock,
  miniCar, miniScooter, miniBicycle, trafficSignal, xrTotem, campusLamp, campusBench, bookLectern, postBox, directionalSign, safetyCone, xrBeaconMast, paintMountainSail,
} from './pieces.js';

const Q = new URLSearchParams(location.search);
const IS_CAPTURE = Q.has('capture') || Q.has('test') || Q.has('diag');
const IS_MOBILE = !Q.has('size') && matchMedia('(max-width: 720px)').matches;
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (IS_CAPTURE) document.body.classList.add('is-capture');

// ---- 1. Leading line: curving Campus Research Avenue & Traffic-Safety Test Track (bends twice in view) -------------
const roadX = (z) => -2.2 + Math.sin(z * 0.12 + 0.5) * 7.8 + Math.sin(z * 0.21 - 0.8) * 3.4;

// ---- 2. Create harness (custom Hualien morning daylight & teal-safe grade) -----------------------------------------
const OVERVIEW = { target: [0, 1.6, -5.5], dist: 64, yaw: 0, pitch: 47 };
const H = createHarness({
  ground: C.ground,
  stock: '#f5efe4',
  bounds: { x0: -68, x1: 68, z0: -66, z1: 42 },
  view: { pitch: OVERVIEW.pitch, dist: OVERVIEW.dist, target: OVERVIEW.target, fov: 26, closer: 1.28 },
  testView: { dist: 34, target: [1.5, 1.8, -5.5] },
  subject: [-1, -5],
  rotate: true,
  roam: !IS_MOBILE,
  autoOpen: true,
  crossTurn: 26,
  light: {
    key: '#ffe5c4',
    keyIntensity: 3.05,
    keyDir: [-0.82, 0.96, 0.52],
    fill: '#e6e0d4',
    fillIntensity: 0.72,
    sky: '#f8f2e6',
    ground: '#a39986',
    skyIntensity: 0.36,
    leak: '#6d5442',
    softness: 0.24,
    maxPenumbra: 1.2,
    shadowExtent: 54,
  },
  lens: {
    haze: '#cfc9b8',
    hazeStart: 38,
    hazeEnd: 102,
    hazeAmount: 0.26,
    focusBand: 0.31,
    ramp: 0.3,
    maxBlur: 16,
    tint: [1.015, 0.992, 0.985],
    saturation: 1.02,
    greenDesat: 0.1,
    exposure: 0.84,
    contrast: 1.16,
    vignette: 0.03,
  },
});

const { flags } = H;
let RES = IS_MOBILE ? 0.76 : 1.0;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

// Landmark coordinates (balanced arc inside the sharp-to-mid band; all 6 clearly visible in overview)
const LANDMARKS = {
  about:            { x: -1.0,  z: -5.8,  r: 5.2 }, // Main Academic Hall
  'xr-teaching':    { x: -13.8, z: -8.8,  r: 4.8 }, // XR & Volumetric Studio
  'traffic-safety': { x: 12.6,  z: 0.0,   r: 5.4 }, // Traffic Safety Simulator Bay
  'medical-patents':{ x: 12.2,  z: -11.8, r: 5.0 }, // Medical Digital Humanities & ECMO Pavilion
  'awards-pubs':    { x: -11.4, z: 0.8,   r: 4.6 }, // National Innovation Honor Pavilion
  contact:          { x: 1.4,   z: 3.8,   r: 3.8 }, // Campus Post & Info Kiosk
};

// Register named spots for capture.py QA
for (const [id, L] of Object.entries(LANDMARKS)) H.spots[id] = [L.x, L.z];

// ---- 3. Printed ground: limestone-parchment campus, curving safety track, crosswalks & plazas ----------------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  washes([C.washSage, C.washSage, C.washSand, C.washSand, '#d5cfb9']);

  // Torn-paper courtyard plazas under each landmark (soft travertine paper circles)
  const plaza = (cx, cz, rx, rz) => {
    const pts = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      const w = 1 + 0.06 * Math.sin(a * 3 + cx) + 0.04 * Math.cos(a * 5 + cz);
      return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w];
    });
    torn(pts, P2.rgba(C.plaza, 0.88), 'rgba(252,246,232,0.75)');
    // Subtle concentric courtyard paving ring
    g.strokeStyle = P2.rgba(C.stone, 0.3);
    g.lineWidth = 0.08 * ppu;
    g.beginPath();
    g.ellipse(X(cx), Z(cz), rx * 0.72 * ppu, rz * 0.72 * ppu, 0, 0, Math.PI * 2);
    g.stroke();
  };

  if (flags.TEST) {
    plaza(1.5, -5.5, 9.5, 7.2);
  } else {
    plaza(LANDMARKS.about.x, LANDMARKS.about.z + 0.4, 5.8, 4.6);
    plaza(LANDMARKS['xr-teaching'].x, LANDMARKS['xr-teaching'].z, 5.0, 4.4);
    plaza(LANDMARKS['traffic-safety'].x, LANDMARKS['traffic-safety'].z, 5.8, 5.0);
    plaza(LANDMARKS['medical-patents'].x, LANDMARKS['medical-patents'].z, 5.2, 4.4);
    plaza(LANDMARKS['awards-pubs'].x, LANDMARKS['awards-pubs'].z, 4.8, 4.3);
    plaza(LANDMARKS.contact.x, LANDMARKS.contact.z, 3.8, 3.4);
  }

  // Main curving Campus Research Avenue & Traffic-Safety Test Track
  const halfRoad = (z) => 1.85 + Math.sin(z * 0.28) * 0.14;
  // Ochre cycling shoulder along left edge of track
  torn(band((z) => roadX(z) - halfRoad(z) - 0.32, () => 0.48), P2.rgba(C.bikeLane, 0.72), 'rgba(250,242,226,0.55)');
  // Cream curb border
  torn(band(roadX, (z) => halfRoad(z) + 0.28), C.laneCream, 'rgba(252,246,234,0.65)');
  // Paper-asphalt surface
  torn(band(roadX, halfRoad), C.asphalt, 'rgba(248,242,228,0.35)');
  // Worn lighter center glaze
  ribbon(roadX, 1.4, P2.rgba(C.asphaltEdge, 0.25), undefined, undefined, 0.15);

  // Dashed cream center lane line along the track
  g.strokeStyle = P2.rgba(C.laneCream, 0.85);
  g.lineWidth = 0.16 * ppu;
  g.setLineDash([0.9 * ppu, 0.85 * ppu]);
  g.beginPath();
  for (let z = H.bounds.z0; z <= H.bounds.z1; z += 0.5) {
    (z === H.bounds.z0 ? g.moveTo : g.lineTo).call(g, X(roadX(z)), Z(z));
  }
  g.stroke();
  g.setLineDash([]);

  // Secondary branch walkway linking Main Hall <-> Traffic Lab & Medical Pavilion
  if (!flags.TEST) {
    const branchPts = [
      [LANDMARKS['xr-teaching'].x + 2.5, LANDMARKS['xr-teaching'].z + 1.5],
      [-7.2, -7.2],
      [LANDMARKS.about.x, LANDMARKS.about.z + 2.6],
      [6.5, -2.6],
      [LANDMARKS['traffic-safety'].x - 2.6, LANDMARKS['traffic-safety'].z + 0.6],
    ];
    const smoothBranch = P2.pathLine(branchPts, { step: 0.45 }).pts;
    torn(H.bounds ? smoothBranch && (() => {
      const Lf = [], Rt = [];
      smoothBranch.forEach(([x, z], i) => {
        const [ax, az] = smoothBranch[Math.max(0, i - 1)];
        const [bx, bz] = smoothBranch[Math.min(smoothBranch.length - 1, i + 1)];
        const tx = bx - ax, tz = bz - az, n = Math.hypot(tx, tz) || 1;
        Lf.push([x - (tz / n) * 0.9, z + (tx / n) * 0.9]);
        Rt.push([x + (tz / n) * 0.9, z - (tx / n) * 0.9]);
      });
      return [...Lf, ...Rt.reverse()];
    })() : [], C.plaza, 'rgba(252,246,232,0.6)');

    // Pedestrian crosswalk stripes at two key campus intersections
    const drawCrosswalk = (zCross) => {
      const cx = roadX(zCross);
      const dx = roadX(zCross + 0.5) - roadX(zCross - 0.5);
      const ang = Math.atan2(dx, 1);
      g.save();
      g.translate(X(cx), Z(zCross));
      g.rotate(-ang);
      g.fillStyle = P2.rgba(C.laneCream, 0.9);
      for (let i = -3; i <= 3; i++) {
        g.fillRect((i * 0.48 - 0.14) * ppu, -0.55 * ppu, 0.28 * ppu, 1.1 * ppu);
      }
      g.restore();
    };
    drawCrosswalk(2.2);
    drawCrosswalk(-10.8);
  }

  // Fine paper grit on the road + scattered grass & blossom ticks in drifts
  drifts((x, y) => {
    if (rnd() < 0.78) {
      g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#6e835c' : '#8a9c6d', 0.65);
      g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4.5 - rnd() * 4); g.stroke();
    } else {
      g.fillStyle = rnd() < 0.65 ? C.blossom : C.coralAccent;
      for (let q = 0; q < 5; q++) {
        const t = (q / 5) * Math.PI * 2;
        g.beginPath(); g.arc(x + Math.cos(t) * 2.0, y + Math.sin(t) * 2.0, 1.45, 0, 7); g.fill();
      }
    }
  });
});

// ---- 4. Interactive hit targets & scene construction ---------------------------------------------------------------
const clickables = [];
const registerClickable = (group, chapterId) => {
  group.traverse((obj) => {
    if (obj.isMesh) obj.userData.chapterId = chapterId;
  });
  clickables.push(group);
};

const rnd = P2.rng(404);
const LIFE = { flowers: [] };

if (flags.TEST) {
  // Workflow step 2: single-card & landmark material proof (?test)
  const hall = buildMainHall({ paper: H.paper, print: H.cardOpts(2.5, -7.5), seed: 201 });
  H.glowing(popup(null, null, { node: hall.node, height: hall.height, x: 2.5, z: -7.5, yaw: -0.22 }).group);
  popup(...camphorTree(rnd), { x: -4.2, z: -6.5, cross: true, sway: 0.7 });
  const sh = floweringShrubNode(rnd, H.cardOpts(6.2, -3.8));
  popup(null, null, { node: sh.node, height: sh.height, x: 6.2, z: -3.8, sway: 0.5 });
  popup(...miniCar(C.safetyAmber), { x: -1.8, z: -2.2, yaw: 0.25 });
  popup(...trafficSignal(), { x: -4.8, z: -2.6, cross: 'half-front', second: { pts: [[-0.5, 0], [0.5, 0], [0.18, 1.2], [-0.18, 1.2]], ymax: 1.2 } });
} else {
  buildWorld();
}

function buildWorld() {
  const keepOut = [];
  const sightBoxes = [];
  const mark = (x, z, r) => keepOut.push([x, z, r]);
  const clearFront = (x, z, hw = 4.2, depth = 6.5) => sightBoxes.push([x - hw, x + hw, z, z + depth]);
  const inSightCorridor = (x, z) => sightBoxes.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
  const roadDist = (x, z) => {
    let d = 1e9;
    for (let s = -5; s <= 5; s += 0.3) d = Math.min(d, Math.hypot(x - roadX(z + s), s));
    return d;
  };
  const free = (x, z, m = 0) =>
    roadDist(x, z) > 2.85 + m && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);
  // Reserve clear sightline corridors in front (+z) of every landmark so no tall tree blocks any facade
  for (const L of Object.values(LANDMARKS)) clearFront(L.x, L.z, L.r * 0.85, 6.8);

  // ---- A. 6 Interactive Landmarks (each clickable to glide camera & open Paper Detail Sheet) ----

  // 1. Main Academic Hall (About Me)
  {
    const { x, z } = LANDMARKS.about;
    const hall = buildMainHall({ paper: H.paper, print: H.cardOpts(x, z), seed: 201 });
    const h = popup(null, null, { node: hall.node, height: hall.height, x, z, yaw: -0.14, solid: hall.solid });
    H.glowing(h.group);
    H.lamp(x, 2.5, z + 2.8, 1.0, 12);
    registerClickable(h.group, 'about');
    mark(x, z, 5.2);
    // Entrance directional sign, bench & campus lamp
    const sign = popup(...directionalSign(), { x: x - 4.1, z: z + 2.4, yaw: 0.22 });
    registerClickable(sign.group, 'about');
    popup(...campusBench(), { x: x + 3.8, z: z + 2.4, yaw: -0.25 });
    const lm = popup(...campusLamp(), { x: x + 3.2, z: z + 3.5, scale: 1.1 });
    H.glowing(lm.group); H.lamp(x + 3.2, 3.4, z + 3.5, 0.7, 9);
    const fl = popup(...flowerBed(rnd), { x: x - 3.6, z: z + 3.4, yaw: 0.15, sway: 0.45 });
    LIFE.flowers.push([x - 3.6, z + 3.4]);
    void fl;
    mark(x, z + 2.6, 3.8);
  }

  // 2. XR & Volumetric Studio (Expertise & Teaching)
  {
    const { x, z } = LANDMARKS['xr-teaching'];
    const studio = buildXRStudio({ paper: H.paper, print: H.cardOpts(x, z), seed: 211 });
    const h = popup(null, null, { node: studio.node, height: studio.height, x, z, yaw: 0.24, solid: studio.solid });
    H.glowing(h.group);
    H.lamp(x, 2.4, z + 2.5, 0.9, 11);
    registerClickable(h.group, 'xr-teaching');
    // Slotted XR beacon antenna riding on the studio's flat roof lid
    const beacon = popup(...xrBeaconMast(), {
      parent: studio.node.userData.top,
      x: 1.35, z: -0.6, cross: true, yaw: 0.45, order: h.order + 0.6,
    });
    registerClickable(beacon.group, 'xr-teaching');
    // Volumetric dome slices right beside the studio (representing 3D/4D volumetric capture studio)
    const domePaint = (i) => (P) => {
      const col = P2.shade(C.xrSlateLight, -0.14 + i * 0.08);
      P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.14), 0.5);
      P.felt(0.35);
      P.marks('panel', { color: P2.shade(C.xrSlate, -0.35), alpha: 0.4, size: 0.14, light: P2.rgba(C.xrGold, 0.55) });
      P.innerShade(C.ink, { alpha: 0.28, blurPx: 6 });
    };
    const domeHandles = H.dome(x - 4.3, z + 1.1, {
      r: 2.3, h: 2.5, n: 4, yaw: 0.2,
      paint: [domePaint(0), domePaint(1), domePaint(2), domePaint(3)],
    });
    domeHandles.forEach((dh) => registerClickable(dh.group, 'xr-teaching'));
    // XR Wayfinding Totem at studio plaza
    const totem = popup(...xrTotem(), { x: x + 3.4, z: z + 2.2, yaw: -0.25 });
    registerClickable(totem.group, 'xr-teaching');
    mark(x, z, 5.4);
    mark(x - 4.3, z + 1.1, 3.2);
  }

  // 3. Traffic Safety Simulator Bay (Projects & Mobility Research)
  {
    const { x, z } = LANDMARKS['traffic-safety'];
    const bay = buildTrafficLab({ paper: H.paper, print: H.cardOpts(x, z), seed: 221 });
    const h = popup(null, null, { node: bay.node, height: bay.height, x, z, yaw: -0.28, solid: bay.solid });
    H.glowing(h.group);
    H.lamp(x - 1.5, 2.2, z + 2.5, 0.9, 11);
    registerClickable(h.group, 'traffic-safety');
    mark(x, z, 5.6);

    // Signature Traffic Safety props right at the test track apron
    const car = popup(...miniCar(C.safetyAmber), { x: x - 4.6, z: z + 2.2, yaw: 0.18, scale: 1.05 });
    const scooter = popup(...miniScooter(C.terracotta), { x: x - 1.5, z: z + 3.4, yaw: -0.22, scale: 1.05 });
    const bike = popup(...miniBicycle(C.xrSlate), { x: x + 2.4, z: z + 3.0, yaw: -0.15, scale: 1.05 });
    const sig = popup(...trafficSignal(), {
      x: x - 5.2, z: z - 1.2, yaw: -0.15, cross: 'half-front',
      second: { pts: [[-0.5, 0], [0.5, 0], [0.18, 1.3], [-0.18, 1.3]], ymax: 1.3 },
    });
    const cone1 = popup(...safetyCone(), { x: x - 3.6, z: z + 3.6, scale: 0.95 });
    const cone2 = popup(...safetyCone(), { x: x + 0.5, z: z + 3.8, scale: 0.9 });
    [car, scooter, bike, sig, cone1, cone2].forEach((p) => registerClickable(p.group, 'traffic-safety'));
    mark(x - 2.2, z + 2.6, 4.4);
  }

  // 4. Medical Digital Humanities & ECMO Pavilion (Medical Projects & Patents)
  {
    const { x, z } = LANDMARKS['medical-patents'];
    const med = buildMedicalPavilion({ paper: H.paper, print: H.cardOpts(x, z), seed: 231 });
    const h = popup(null, null, { node: med.node, height: med.height, x, z, yaw: -0.26, solid: med.solid });
    H.glowing(h.group);
    H.lamp(x, 2.4, z + 2.4, 0.9, 11);
    registerClickable(h.group, 'medical-patents');
    mark(x, z, 5.2);

    // Calm healing garden beside the medical pavilion
    popup(...campusBench(), { x: x - 3.6, z: z + 2.2, yaw: 0.25 });
    const lm = popup(...campusLamp(), { x: x + 3.5, z: z + 2.0, scale: 1.05 });
    H.glowing(lm.group); H.lamp(x + 3.5, 3.2, z + 2.0, 0.65, 9);
    popup(...flowerBed(rnd), { x: x + 2.8, z: z + 3.2, yaw: -0.2, sway: 0.45 });
    LIFE.flowers.push([x + 2.8, z + 3.2]);
    mark(x, z + 2.2, 3.8);
  }

  // 5. National Innovation Honor Pavilion (2025 & 2026 Awards + Full Publications)
  {
    const { x, z } = LANDMARKS['awards-pubs'];
    const pav = buildHonorPavilion({ paper: H.paper, print: H.cardOpts(x, z), seed: 241 });
    const h = popup(null, null, { node: pav.node, height: pav.height, x, z, yaw: 0.16, solid: pav.solid });
    H.glowing(h.group);
    H.lamp(x, 2.2, z + 2.2, 0.9, 10);
    registerClickable(h.group, 'awards-pubs');

    // Stepped-relief National Innovation Trophy Monument + Open Publication Lectern
    const trophy = buildAwardTrophy({ paper: H.paper, seed: 249 });
    const th = popup(null, null, { node: trophy.node, height: trophy.height, x: x + 3.6, z: z + 1.8, yaw: -0.22, scale: 1.15 });
    const lect = popup(...bookLectern(), { x: x - 3.3, z: z + 2.3, yaw: 0.26, scale: 1.05 });
    registerClickable(th.group, 'awards-pubs');
    registerClickable(lect.group, 'awards-pubs');
    popup(...flowerBed(rnd), { x: x + 1.0, z: z + 3.6, yaw: 0.1, sway: 0.45 });
    LIFE.flowers.push([x + 1.0, z + 3.6]);
    mark(x, z, 5.2);
    mark(x + 2.2, z + 2.4, 3.2);
  }

  // 6. Campus Post & Info Kiosk (Contact & Privacy)
  {
    const { x, z } = LANDMARKS.contact;
    const kiosk = buildPostKiosk({ paper: H.paper, print: H.cardOpts(x, z), seed: 251 });
    const h = popup(null, null, { node: kiosk.node, height: kiosk.height, x, z, yaw: -0.1, solid: kiosk.solid });
    H.glowing(h.group);
    H.lamp(x, 2.0, z + 1.8, 0.75, 9);
    registerClickable(h.group, 'contact');
    const pb = popup(...postBox(), { x: x - 2.6, z: z + 1.4, yaw: 0.25, scale: 1.05 });
    registerClickable(pb.group, 'contact');
    popup(...campusBench(), { x: x + 2.8, z: z + 1.2, yaw: -0.3 });
    mark(x, z, 4.2);
  }

  // ---- B. Hualien Coastal Mountain Ridges (nested curved sails via H.stack — never blocks of terrain) ----
  const addRidge = (x, z, w, h, yaw = 0) => {
    const layers = [0, 1, 2, 3].map((k) => ({
      pts: P2.roughen(ridgePts(w * (1 - k * 0.11), h * (1 - k * 0.18), 0.15 + (k % 2 ? 0.08 : -0.05)), rnd),
      paint: paintMountainSail(k === 0 ? C.hillFar : k === 1 ? C.hillMid : C.hillNear),
      d: (k - 1.5) * 0.7,
      dx: (k - 1.5) * 0.55,
    }));
    H.stack(x, z, layers, { yaw });
    mark(x, z, w * 0.52);
  };
  addRidge(-28, -22, 13, 8.8, 0.18);
  addRidge(-8, -26, 14, 9.5, -0.08);
  addRidge(16, -27, 13, 8.6, -0.18);
  addRidge(30, -18, 11, 7.6, -0.25);
  addRidge(-31, -4, 10, 6.8, 0.24);
  addRidge(29, -3, 10, 6.4, -0.22);

  // Extra traffic-safety vehicles along the curving avenue
  popup(...miniBicycle(C.medTeal), { x: roadX(-3.2) - 1.8, z: -3.2, yaw: 0.35 });
  popup(...miniScooter(C.xrSlateLight), { x: roadX(9.5) + 1.4, z: 9.5, yaw: -0.28 });

  // ---- C. Dense, Varied Campus Groups (4-8 DIFFERENT pieces per group, packed sharp band, zero stamped repeats) ----
  const PROP_GEN = {
    shrub: (x, z, yaw, scale) => {
      const sh = floweringShrubNode(rnd, H.cardOpts(x, z, scale, null, RES));
      return popup(null, null, { node: sh.node, height: sh.height, x, z, yaw, scale, sway: 0.5 });
    },
    flowers: (x, z, yaw, scale) => {
      LIFE.flowers.push([x, z]);
      return popup(...flowerBed(rnd), { x, z, yaw, scale, sway: 0.45 });
    },
    tuft: (x, z, yaw, scale) => popup(...grassTuft(rnd), { x, z, yaw, scale, sway: 0.6 }),
    rock: (x, z, yaw, scale) => popup(...coastalRock(rnd), { x, z, yaw, scale }),
    bench: (x, z, yaw, scale) => popup(...campusBench(), { x, z, yaw, scale }),
    lamp: (x, z, yaw, scale) => {
      const h = popup(...campusLamp(), { x, z, yaw, scale });
      H.glowing(h.group);
      return h;
    },
    sign: (x, z, yaw, scale) => popup(...directionalSign(), { x, z, yaw, scale }),
    bike: (x, z, yaw, scale) => popup(...miniBicycle(rnd() < 0.5 ? C.xrSlate : C.terracotta), { x, z, yaw, scale }),
  };

  function placeGroup(x, z, kinds, size = 1) {
    clusterLayout(x, z, { n: kinds.length, size: size * 5.2, seed: Math.round(x * 17 + z * 11) & 1023 }).forEach((c, i) => {
      if (!free(c.x, c.z, 0.25)) return;
      PROP_GEN[kinds[i]](c.x, c.z, c.yaw, c.scale * size);
    });
  }

  // Hand-placed campus courtyard clusters around landmarks & along avenue clearings
  const clusters = [
    [-8.5, -14.5, ['shrub', 'rock', 'flowers', 'tuft']],
    [5.5, -15.5,  ['shrub', 'flowers', 'bench', 'tuft']],
    [6.5, -6.8,   ['shrub', 'flowers', 'tuft', 'lamp']],
    [-8.2, -3.4,  ['shrub', 'flowers', 'bike', 'tuft']],
    [-21.5, -3.2, ['shrub', 'rock', 'flowers', 'tuft', 'bench']],
    [20.5, -7.8,  ['shrub', 'rock', 'flowers', 'tuft']],
    [20.5, 5.2,   ['shrub', 'flowers', 'rock', 'tuft']],
    [-19.5, 6.2,  ['shrub', 'flowers', 'bench', 'tuft']],
    [-4.5, 8.8,   ['shrub', 'flowers', 'tuft', 'sign']],
    [9.2, 8.8,    ['shrub', 'rock', 'tuft', 'flowers']],
  ];
  for (const [cx, cz, kinds] of clusters) {
    placeGroup(cx, cz, kinds, 0.92);
    mark(cx, cz, 2.8);
  }

  // ---- D. Trees & Dense Background / Foreground Fill (camphor & coastal cypress in 6+ seeded variants) ----
  // Pre-build 6 reusable tree print variants per species for snappy build time + zero stamped clones
  const camphorPool = Array.from({ length: 6 }, () => {
    const [pts, paint] = camphorTree(rnd);
    return { pts, materials: H.printed(pts, paint, { res: RES, cross: true }) };
  });
  const cypressPool = Array.from({ length: 5 }, () => {
    const [pts, paint] = coastalCypress(rnd);
    return { pts, materials: H.printed(pts, paint, { res: RES, cross: true }) };
  });

  const placedTrees = [];
  const treeOk = (x, z, minD = 3.9) =>
    free(x, z, 0.4) && !inSightCorridor(x, z) && placedTrees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > minD);

  // Structured woodland & campus grove fill covering 16:9 AND 9:16 frames (including far rows & foreground corners)
  const treeRnd = P2.rng(707);
  for (let z = -48; z <= 18; z += 3.2) {
    for (let x = -38; x <= 38; x += 3.6) {
      const px = x + (treeRnd() - 0.5) * 2.6;
      const pz = z + (treeRnd() - 0.5) * 2.2;
      if (!H.inFrame(px, pz, 0.28, 3)) continue;
      // Keep the central campus plaza breathable while packing edges & mid-ground groves
      const inCenter = Math.abs(px) < 18 && pz > -16 && pz < 10;
      if (inCenter && treeRnd() < 0.52) continue;
      if (!treeOk(px, pz, inCenter ? 4.8 : 3.6)) continue;

      const isCypress = (pz < -13 && treeRnd() < 0.58) || treeRnd() < 0.34;
      const pool = isCypress ? cypressPool : camphorPool;
      const pick = pool[Math.floor(treeRnd() * pool.length)];
      const sc = 0.84 + treeRnd() * 0.32;
      popup(pick.pts, null, { materials: pick.materials, x: px, z: pz, cross: true, scale: sc, sway: 0.72 });
      placedTrees.push([px, pz]);

      // Companion shrub/tuft/rock at tree foot (tight clusters)
      if (treeRnd() < 0.55) {
        const ox = px + (treeRnd() - 0.5) * 2.8, oz = pz + 1.1 + treeRnd() * 1.2;
        if (free(ox, oz, 0.2)) {
          const kind = treeRnd() < 0.42 ? 'shrub' : treeRnd() < 0.75 ? 'tuft' : 'rock';
          PROP_GEN[kind](ox, oz, (treeRnd() - 0.5) * 0.5, 0.8 + treeRnd() * 0.35);
        }
      }
    }
  }

  // Big foreground blurred cards overlapping the bottom edge (sells the miniature tilt-shift scale!)
  const fgSpots = [
    [-21, 14.8, 1.35, false],
    [-12, 16.0, 1.28, true],
    [-3.5, 16.5, 1.22, false],
    [10.5, 15.6, 1.32, false],
    [19.5, 14.5, 1.35, true],
  ];
  for (const [fx, fz, sc, useCypress] of fgSpots) {
    const pool = useCypress ? cypressPool : camphorPool;
    const pick = pool[Math.floor(treeRnd() * pool.length)];
    popup(pick.pts, null, { materials: pick.materials, x: fx, z: fz, cross: true, scale: sc, sway: 0.65 });
    const sh = floweringShrubNode(rnd, H.cardOpts(fx + 2.2, fz - 0.6, 1.15, null, RES));
    popup(null, null, { node: sh.node, height: sh.height, x: fx + 2.2, z: fz - 0.6, scale: 1.15, sway: 0.5 });
  }
}

// ---- 5. Living World (4 bespoke Hualien campus life elements) ------------------------------------------------------
let motionPaused = REDUCED_MOTION;
let life = null;
if (!flags.TEST) {
  life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 88, wind: [0.88, 0.38] });
  life.fallers({ count: 38, cut: 'leaf', colors: [C.camphorA, C.camphorB, C.blossom, C.coralAccent], size: [0.18, 0.28], land: 8 });
  life.flock({ size: 5, height: 3.6, colors: [C.laneCream, '#e8e0ce'] });
  life.flyers({ count: 7, colors: [C.blossom, C.awardGold, C.coralAccent], anchors: LIFE.flowers.slice(0, 7), roam: 1.5 });
  life.cloudShadows({ count: 4 });
  life.reset(H.target);
  H.onStep((t, dt) => {
    if (!motionPaused) life.update(dt, H.target);
  });
  H.onRestart(() => life.reset(H.target));
}

// ---- 6. Chapter / Hotspot Smooth Camera Controller + 3D Raycast Clicking -------------------------------------------
const camState = {
  activeChapter: null,
  goalTarget: new THREE.Vector3(...OVERVIEW.target),
  goalDist: OVERVIEW.dist,
  goalYaw: OVERVIEW.yaw,
  goalPitch: OVERVIEW.pitch,
  curTarget: new THREE.Vector3(...OVERVIEW.target),
  curDist: OVERVIEW.dist,
  curYaw: OVERVIEW.yaw,
  curPitch: OVERVIEW.pitch,
  dragYaw: 0,
  dragPitch: 0,
};

let onChapterSelect = null;

function focusChapter(chapterId) {
  const ch = PROFILE.chapters.find((c) => c.id === chapterId);
  if (!ch) return;
  camState.activeChapter = chapterId;
  camState.goalTarget.set(...ch.cam.target);
  camState.goalDist = ch.cam.dist;
  camState.goalYaw = ch.cam.yaw;
  camState.goalPitch = ch.cam.pitch;
  camState.dragYaw = 0;
  camState.dragPitch = 0;
  if (REDUCED_MOTION) {
    camState.curTarget.copy(camState.goalTarget);
    camState.curDist = camState.goalDist;
    camState.curYaw = camState.goalYaw;
    camState.curPitch = camState.goalPitch;
  }
  onChapterSelect?.(chapterId);
}

function resetOverview() {
  camState.activeChapter = null;
  camState.goalTarget.set(...OVERVIEW.target);
  camState.goalDist = OVERVIEW.dist;
  camState.goalYaw = OVERVIEW.yaw;
  camState.goalPitch = OVERVIEW.pitch;
  if (REDUCED_MOTION) {
    camState.curTarget.copy(camState.goalTarget);
    camState.curDist = camState.goalDist;
    camState.curYaw = camState.goalYaw;
    camState.curPitch = camState.goalPitch;
  }
  onChapterSelect?.(null);
}

if (!flags.TEST) {
  const DEG = Math.PI / 180;
  H.setCameraController((time, dt, { camera, target, lights, fitShadow, shadowAt, setFocus }) => {
    const k = dt > 0 ? 1 - Math.exp(-dt * 4.2) : 1;
    camState.curTarget.lerp(camState.goalTarget, k);
    camState.curDist += (camState.goalDist - camState.curDist) * k;
    const wantYaw = camState.goalYaw + (camState.activeChapter ? 0 : camState.dragYaw);
    const wantPitch = THREE.MathUtils.clamp(camState.goalPitch + (camState.activeChapter ? 0 : camState.dragPitch), 41, 54);
    camState.curYaw += (wantYaw - camState.curYaw) * k;
    camState.curPitch += (wantPitch - camState.curPitch) * k;

    const driftYaw = motionPaused || IS_CAPTURE ? 0 : Math.sin(time * 0.22) * 0.45;
    const driftPitch = motionPaused || IS_CAPTURE ? 0 : Math.sin(time * 0.16) * 0.25;
    const yaw = (camState.curYaw + driftYaw) * DEG;
    const pit = (camState.curPitch + driftPitch) * DEG;

    target.copy(camState.curTarget);
    camera.position.set(
      target.x + Math.sin(yaw) * Math.cos(pit) * camState.curDist,
      target.y + Math.sin(pit) * camState.curDist,
      target.z + Math.cos(yaw) * Math.cos(pit) * camState.curDist,
    );
    camera.lookAt(target);
    setFocus(target.x, target.y, target.z);
    if (target.distanceTo(shadowAt) > 1.5) {
      shadowAt.copy(target);
      fitShadow(lights, shadowAt);
    }
  });

  // Pointer drag-to-look + click raycast on 3D landmarks
  const ray = new THREE.Raycaster();
  const ptr = new THREE.Vector2();
  let drag = null;

  const hitChapter = (e) => {
    const r = H.renderer.domElement.getBoundingClientRect();
    ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    ray.setFromCamera(ptr, H.camera);
    const hits = ray.intersectObjects(clickables, true);
    for (const h of hits) {
      if (h.object.userData?.chapterId) return h.object.userData.chapterId;
    }
    return null;
  };

  H.renderer.domElement.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, moved: 0 };
  });
  addEventListener('pointermove', (e) => {
    if (drag) {
      drag.moved += Math.abs(e.movementX) + Math.abs(e.movementY);
      if (!camState.activeChapter) {
        camState.dragYaw = THREE.MathUtils.clamp(camState.dragYaw - e.movementX * 0.12, -10, 10);
        camState.dragPitch = THREE.MathUtils.clamp(camState.dragPitch + e.movementY * 0.1, -5, 6);
      }
      return;
    }
    if (e.target === H.renderer.domElement) {
      H.renderer.domElement.style.cursor = hitChapter(e) ? 'pointer' : 'grab';
    }
  });
  addEventListener('pointerup', (e) => {
    if (drag && drag.moved < 7 && e.target === H.renderer.domElement) {
      const ch = hitChapter(e);
      if (ch) focusChapter(ch);
    }
    drag = null;
  });

  H.onRestart(() => {
    camState.activeChapter = null;
    camState.goalTarget.set(...OVERVIEW.target);
    camState.curTarget.set(...OVERVIEW.target);
    camState.goalDist = camState.curDist = OVERVIEW.dist;
    camState.goalYaw = camState.curYaw = OVERVIEW.yaw;
    camState.goalPitch = camState.curPitch = OVERVIEW.pitch;
    camState.dragYaw = camState.dragPitch = 0;
  });
}

H.start();

// Expose clean controller bridge for Paper UI
window.__campus = {
  H,
  focusChapter,
  resetOverview,
  setOnChapterSelect: (fn) => { onChapterSelect = fn; },
  setPaused: (v) => { motionPaused = !!v; },
  isPaused: () => motionPaused,
  getActiveChapter: () => camState.activeChapter,
};
