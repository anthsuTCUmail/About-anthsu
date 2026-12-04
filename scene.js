// Prof. Chun-Chia Hsu — Hualien Tzu Chi University × Qingshui Cliff × Qixingtan Pop-up Campus
// Route A: 100% procedural cardstock diorama (zero personal photos / PII).
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';
import { PROFILE } from './data/profile.js';
import {
  C, cliffPts,
  buildTzuChiMainHall, buildTzuChiSideWing, campusFlags,
  buildXRStudio, buildTrafficLab, buildMedicalPavilion, buildHonorPavilion, buildAwardTrophy, buildPostKiosk,
  pebbleCairn, paintQingshuiCliff, paperCloud,
  camphorTree, coastalCypress, floweringShrubNode, grassTuft, flowerBed, coastalRock,
  miniCar, miniScooter, miniBicycle, trafficSignal, xrTotem, campusLamp, campusBench, bookLectern, postBox, directionalSign, safetyCone, xrBeaconMast,
} from './pieces.js';

const Q = new URLSearchParams(location.search);
const IS_CAPTURE = Q.has('capture') || Q.has('test') || Q.has('diag');
const IS_MOBILE = !Q.has('size') && matchMedia('(max-width: 720px)').matches;
const REDUCED_MOTION = matchMedia('(prefers-reduced-motion: reduce)').matches;

if (IS_CAPTURE) document.body.classList.add('is-capture');

// ---- 1. Sweeping Hualien Coastline (Qixingtan) & Curving Campus Research Avenue ------------------------------------
// Shoreline curves along the right side & wraps gently into a bay toward the upper right (Images #3 & #4)
const shoreX = (z) => 16.4 + z * 0.24 + Math.sin(z * 0.12 + 0.5) * 2.6;
// Curving Campus Research Avenue & Traffic Safety Test Track bending cleanly between Main Hall and coast
const roadX = (z) => 0.7 + Math.sin(z * 0.13 + 0.35) * 3.1 + Math.sin(z * 0.22 - 0.7) * 1.5;

// ---- 2. Create harness (crisp Hualien blue-sky sunshine, cool cotton stock, vivid Pacific turquoise) ---------------
const OVERVIEW = { target: [-0.8, 1.8, -5.2], dist: 65, yaw: 0, pitch: 46 };
const H = createHarness({
  ground: C.ground,
  stock: '#f3f6f8',
  bounds: { x0: -68, x1: 68, z0: -66, z1: 42 },
  view: { pitch: OVERVIEW.pitch, dist: OVERVIEW.dist, target: OVERVIEW.target, fov: 26, closer: 1.26 },
  testView: { dist: 34, target: [1.0, 1.8, -5.5] },
  subject: [-4.2, -5.5],
  rotate: true,
  roam: !IS_MOBILE,
  autoOpen: true,
  crossTurn: 26,
  light: {
    key: '#fff2df',
    keyIntensity: 3.05,
    keyDir: [-0.8, 0.96, 0.54],
    fill: '#cfe4f5',
    fillIntensity: 0.76,
    sky: '#d9eeff',
    ground: '#8f9fa8',
    skyIntensity: 0.42,
    leak: '#4a647a',
    softness: 0.24,
    maxPenumbra: 1.15,
    shadowExtent: 56,
  },
  lens: {
    haze: '#8bc0e4',
    hazeStart: 36,
    hazeEnd: 94,
    hazeAmount: 0.36,
    focusBand: 0.32,
    ramp: 0.3,
    maxBlur: 15,
    tint: [0.995, 1.0, 1.025],
    saturation: 1.06,
    greenDesat: 0.04,
    exposure: 0.85,
    contrast: 1.14,
    vignette: 0.025,
  },
});

const { flags } = H;
let RES = IS_MOBILE ? 0.76 : 1.0;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

// 6 Interactive Landmarks positioned cleanly on the campus side with unobstructed Qixingtan coast on the right
const LANDMARKS = {
  about:            { x: -5.6,  z: -6.0,  r: 5.5 }, // Tzu Chi University Main Hall
  'xr-teaching':    { x: -16.8, z: -8.6,  r: 4.8 }, // XR & Volumetric Studio
  'medical-patents':{ x: 6.2,   z: -10.8, r: 4.8 }, // Medical Digital Humanities & ECMO Pavilion
  'traffic-safety': { x: 6.2,   z: 0.4,   r: 5.2 }, // Traffic Safety Simulator Bay
  'awards-pubs':    { x: -14.2, z: 1.6,   r: 4.5 }, // National Innovation Honor Pavilion
  contact:          { x: -3.8,  z: 4.4,   r: 3.8 }, // Campus Post & Info Kiosk
};

for (const [id, L] of Object.entries(LANDMARKS)) H.spots[id] = [L.x, L.z];

// ---- 3. Printed Ground: Tzu Chi Interlocking Stone Plaza, Curving Road, Qixingtan Pebble Beach & Pacific Ocean -----
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, band, ribbon, drifts }) => {
  const { x1, z0, z1 } = H.bounds;
  washes([C.washGrass, C.washGrass, C.washSand, '#cbd6ca', '#dce2da']);

  // Helper: polygon from an x(z) shoreline out to the far-right sheet edge
  const seaPoly = (offsetFn) => {
    const pts = [];
    for (let z = z0; z <= z1; z += 0.8) pts.push([shoreX(z) + offsetFn(z), z]);
    pts.push([x1 + 2, z1], [x1 + 2, z0]);
    return pts;
  };

  // --- A. Qixingtan Pebble Beach (礫灘 — Images #2 & #3) ---
  torn(seaPoly((z) => -5.4 + Math.sin(z * 0.35) * 0.45), C.pebbleBase, 'rgba(235,238,236,0.72)');
  // Richly printed multi-tone rounded Hualien river pebbles across the beach band
  const pebbleCols = [C.pebbleDark, C.pebbleMid, '#69747c', '#aeb5b9', C.pebbleLight, '#7e8682'];
  for (let k = 0; k < 4200; k++) {
    const pz = z0 + rnd() * (z1 - z0);
    const sx = shoreX(pz);
    const px = sx - 5.2 + rnd() * 5.8;
    const rx = (0.09 + rnd() * 0.16) * ppu;
    const ry = rx * (0.55 + rnd() * 0.3);
    g.fillStyle = P2.rgba(pebbleCols[Math.floor(rnd() * pebbleCols.length)], 0.72 + rnd() * 0.24);
    g.beginPath();
    g.ellipse(X(px), Z(pz), rx, ry, rnd() * Math.PI, 0, Math.PI * 2);
    g.fill();
  }

  // --- B. Qixingtan Pacific Ocean (漸層太平洋 + 白色碎浪花 — Images #2, #3, #4) ---
  // Outer creamy white surf foam band right along the pebbles
  torn(seaPoly((z) => 0.15 + Math.sin(z * 0.7) * 0.28), C.foam, 'rgba(248,252,254,0.95)');
  // Shallow vivid Pacific turquoise
  torn(seaPoly((z) => 1.35 + Math.sin(z * 0.5 + 1.2) * 0.3), C.seaShallow, 'rgba(242,248,252,0.85)');
  // Mid cerulean Pacific blue
  torn(seaPoly((z) => 6.2 + Math.sin(z * 0.35 + 2.1) * 0.65), C.seaMid, 'rgba(190,232,244,0.42)');
  // Deep Pacific cobalt blue far offshore
  torn(seaPoly((z) => 13.5 + Math.sin(z * 0.25 + 0.8) * 0.9), C.seaDeep, 'rgba(130,192,226,0.28)');

  // Crisp lacy surf foam dashes & horizontal cut-paper wave ripples
  g.lineCap = 'round';
  for (let k = 0; k < 240; k++) {
    const pz = z0 + rnd() * (z1 - z0);
    const sx = shoreX(pz);
    const px = sx + 0.55 + rnd() * 1.6;
    const r = (0.12 + rnd() * 0.22) * ppu;
    g.fillStyle = P2.rgba(C.foam, 0.78);
    g.beginPath(); g.ellipse(X(px), Z(pz), r * 0.75, r * 1.5, 0.15, 0, Math.PI * 2); g.fill();
  }
  for (let k = 0; k < 260; k++) {
    const pz = z0 + rnd() * (z1 - z0);
    const px = shoreX(pz) + 2.2 + rnd() * 24;
    const len = (0.7 + rnd() * 1.4) * ppu;
    g.strokeStyle = px < shoreX(pz) + 9 ? P2.rgba(C.foam, 0.72) : P2.rgba('#bfe4f4', 0.55);
    g.lineWidth = (0.08 + rnd() * 0.05) * ppu;
    g.beginPath();
    g.moveTo(X(px) - len * 0.3, Z(pz));
    g.quadraticCurveTo(X(px), Z(pz) - 0.12 * ppu, X(px) + len * 0.3, Z(pz) + 0.2 * ppu);
    g.stroke();
  }

  // --- C. Tzu Chi University Interlocking Grey Stone Courtyard Pavers (Image #1!) ---
  const paverPlaza = (cx, cz, w, d) => {
    const pts = [
      [cx - w / 2, cz - d / 2], [cx + w / 2, cz - d / 2],
      [cx + w / 2, cz + d / 2], [cx - w / 2, cz + d / 2],
    ];
    torn(pts, C.paverBase, 'rgba(244,246,244,0.8)');
    g.save();
    g.beginPath();
    g.rect(X(cx - w / 2 + 0.3), Z(cz - d / 2 + 0.3), (w - 0.6) * ppu, (d - 0.6) * ppu);
    g.clip();
    const step = 0.55;
    g.strokeStyle = P2.rgba(C.paverDark, 0.42);
    g.lineWidth = 0.05 * ppu;
    for (let z = cz - d / 2; z <= cz + d / 2; z += step) {
      g.beginPath(); g.moveTo(X(cx - w / 2), Z(z)); g.lineTo(X(cx + w / 2), Z(z)); g.stroke();
    }
    for (let x = cx - w / 2; x <= cx + w / 2; x += step) {
      g.beginPath(); g.moveTo(X(x), Z(cz - d / 2)); g.lineTo(X(x), Z(cz + d / 2)); g.stroke();
    }
    g.restore();
  };

  const softPlaza = (cx, cz, rx, rz) => {
    const pts = Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      const w = 1 + 0.06 * Math.sin(a * 3 + cx);
      return [cx + Math.cos(a) * rx * w, cz + Math.sin(a) * rz * w];
    });
    torn(pts, P2.rgba('#e3e7e2', 0.88), 'rgba(248,250,248,0.75)');
  };

  if (flags.TEST) {
    paverPlaza(-2.5, -5.5, 13, 9.5);
  } else {
    // Interlocking stone courtyard in front of Tzu Chi Main Hall (Image #1)
    paverPlaza(LANDMARKS.about.x - 1.2, LANDMARKS.about.z + 1.2, 12.6, 8.2);
    softPlaza(LANDMARKS['xr-teaching'].x, LANDMARKS['xr-teaching'].z, 5.0, 4.3);
    softPlaza(LANDMARKS['traffic-safety'].x, LANDMARKS['traffic-safety'].z, 5.2, 4.6);
    softPlaza(LANDMARKS['medical-patents'].x, LANDMARKS['medical-patents'].z, 4.9, 4.2);
    softPlaza(LANDMARKS['awards-pubs'].x, LANDMARKS['awards-pubs'].z, 4.7, 4.2);
    softPlaza(LANDMARKS.contact.x, LANDMARKS.contact.z, 3.6, 3.2);
  }

  // --- D. Curving Campus Research Avenue & Traffic Safety Test Track ---
  const halfRoad = (z) => 1.75 + Math.sin(z * 0.28) * 0.12;
  torn(band((z) => roadX(z) - halfRoad(z) - 0.3, () => 0.44), P2.rgba(C.bikeLane, 0.72), 'rgba(246,246,242,0.55)');
  torn(band(roadX, (z) => halfRoad(z) + 0.25), C.laneCream, 'rgba(248,250,248,0.7)');
  torn(band(roadX, halfRoad), C.asphalt, 'rgba(240,244,246,0.35)');
  ribbon(roadX, 1.3, P2.rgba(C.asphaltEdge, 0.24), undefined, undefined, 0.14);

  g.strokeStyle = P2.rgba(C.laneCream, 0.88);
  g.lineWidth = 0.15 * ppu;
  g.setLineDash([0.85 * ppu, 0.8 * ppu]);
  g.beginPath();
  for (let z = z0; z <= z1; z += 0.5) {
    (z === z0 ? g.moveTo : g.lineTo).call(g, X(roadX(z)), Z(z));
  }
  g.stroke();
  g.setLineDash([]);

  if (!flags.TEST) {
    const drawCrosswalk = (zCross) => {
      const cx = roadX(zCross);
      const dx = roadX(zCross + 0.5) - roadX(zCross - 0.5);
      const ang = Math.atan2(dx, 1);
      g.save();
      g.translate(X(cx), Z(zCross));
      g.rotate(-ang);
      g.fillStyle = P2.rgba(C.laneCream, 0.92);
      for (let i = -3; i <= 3; i++) {
        g.fillRect((i * 0.46 - 0.13) * ppu, -0.52 * ppu, 0.26 * ppu, 1.04 * ppu);
      }
      g.restore();
    };
    drawCrosswalk(1.5);
    drawCrosswalk(-10.2);
  }

  // Campus grass ticks & blossoms ONLY on land side (keep pebbles & ocean clean!)
  drifts((x, y) => {
    const wx = x / ppu + H.bounds.x0;
    const wz = y / ppu + H.bounds.z0;
    if (wx > shoreX(wz) - 5.8) return;
    if (rnd() < 0.78) {
      g.strokeStyle = P2.rgba(rnd() < 0.5 ? '#5c8256' : '#7b9c6c', 0.62);
      g.lineWidth = 1.4;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rnd() - 0.5) * 3, y - 4.5 - rnd() * 4); g.stroke();
    } else {
      g.fillStyle = rnd() < 0.65 ? C.blossom : C.coralAccent;
      for (let q = 0; q < 5; q++) {
        const t = (q / 5) * Math.PI * 2;
        g.beginPath(); g.arc(x + Math.cos(t) * 1.9, y + Math.sin(t) * 1.9, 1.4, 0, 7); g.fill();
      }
    }
  });
});

// ---- 4. Scene Assembly ---------------------------------------------------------------------------------------------
const clickables = [];
const registerClickable = (group, chapterId) => {
  group.traverse((obj) => { if (obj.isMesh) obj.userData.chapterId = chapterId; });
  clickables.push(group);
};

const rnd = P2.rng(404);
const LIFE = { flowers: [] };
const clouds = [];

if (flags.TEST) {
  const hall = buildTzuChiMainHall({ paper: H.paper, print: H.cardOpts(-2, -6), seed: 201 });
  const h = popup(null, null, { node: hall.node, height: hall.height, x: -2, z: -6, yaw: -0.1 });
  H.glowing(h.group);
  popup(...campusFlags(), { parent: hall.node.userData.top, x: 1.5, z: -0.4, yaw: 0.1, order: h.order + 0.5 });
  popup(...pebbleCairn(rnd, 8), { x: 8.5, z: -3.5, scale: 1.3 });
  popup(...camphorTree(rnd), { x: -7.5, z: -5.5, cross: true, sway: 0.7 });
} else {
  buildWorld();
}

function buildWorld() {
  const keepOut = [];
  const sightBoxes = [];
  const mark = (x, z, r) => keepOut.push([x, z, r]);
  const clearFront = (x, z, hw = 4.2, depth = 6.8) => sightBoxes.push([x - hw, x + hw, z, z + depth]);
  const inSightCorridor = (x, z) => sightBoxes.some(([x0, x1, z0, z1]) => x > x0 && x < x1 && z > z0 && z < z1);
  const roadDist = (x, z) => {
    let d = 1e9;
    for (let s = -5; s <= 5; s += 0.3) d = Math.min(d, Math.hypot(x - roadX(z + s), s));
    return d;
  };
  const onCampusLand = (x, z) => x < shoreX(z) - 5.6;
  const free = (x, z, m = 0) =>
    onCampusLand(x, z) && roadDist(x, z) > 2.75 + m && keepOut.every(([hx, hz, r]) => Math.hypot(x - hx, z - hz) > r + m);

  for (const L of Object.values(LANDMARKS)) clearFront(L.x, L.z, L.r * 0.85, 6.8);

  // ---- A. 6 Interactive Landmarks ----

  // 1. Tzu Chi University Main Hall + Left Academic Wing + 3 Roof Flagpoles (Image #1!)
  {
    const { x, z } = LANDMARKS.about;
    const hall = buildTzuChiMainHall({ paper: H.paper, print: H.cardOpts(x, z), seed: 201 });
    const h = popup(null, null, { node: hall.node, height: hall.height, x, z, yaw: -0.08, solid: hall.solid });
    H.glowing(h.group); H.lamp(x, 2.5, z + 2.8, 1.0, 12);
    registerClickable(h.group, 'about');

    // Rooftop 3 flagpoles riding on Main Hall roof
    const flg = popup(...campusFlags(), {
      parent: hall.node.userData.top,
      x: 1.6, z: -0.4, yaw: 0.08, order: h.order + 0.55,
    });
    registerClickable(flg.group, 'about');

    // Stepped taller left academic wing (Image #1 left block!)
    const wing = buildTzuChiSideWing({ paper: H.paper, print: H.cardOpts(x - 5.1, z - 0.5), seed: 205 });
    const wh = popup(null, null, { node: wing.node, height: wing.height, x: x - 5.1, z: z - 0.5, yaw: 0.16, solid: wing.solid });
    H.glowing(wh.group);
    registerClickable(wh.group, 'about');

    // Trimmed green courtyard shrubs & stone boulder right in front-right of Main Hall (Image #1!)
    const sh1 = floweringShrubNode(rnd, H.cardOpts(x + 2.4, z + 2.5));
    popup(null, null, { node: sh1.node, height: sh1.height, x: x + 2.4, z: z + 2.5, scale: 0.82, sway: 0.4 });
    popup(...coastalRock(rnd), { x: x + 3.9, z: z + 2.8, scale: 0.65 });
    const sign = popup(...directionalSign(), { x: x - 4.4, z: z + 2.7, yaw: 0.22 });
    registerClickable(sign.group, 'about');
    const lm = popup(...campusLamp(), { x: x + 4.2, z: z + 1.4, scale: 1.05 });
    H.glowing(lm.group); H.lamp(x + 4.2, 3.2, z + 1.4, 0.7, 9);
    mark(x, z, 5.4);
    mark(x - 5.1, z - 0.5, 3.5);
    mark(x, z + 2.6, 4.0);
  }

  // 2. XR & Volumetric Studio (Expertise & Teaching)
  {
    const { x, z } = LANDMARKS['xr-teaching'];
    const studio = buildXRStudio({ paper: H.paper, print: H.cardOpts(x, z), seed: 211 });
    const h = popup(null, null, { node: studio.node, height: studio.height, x, z, yaw: 0.22, solid: studio.solid });
    H.glowing(h.group); H.lamp(x, 2.4, z + 2.5, 0.9, 11);
    registerClickable(h.group, 'xr-teaching');
    const beacon = popup(...xrBeaconMast(), {
      parent: studio.node.userData.top, x: 1.3, z: -0.5, cross: true, yaw: 0.45, order: h.order + 0.6,
    });
    registerClickable(beacon.group, 'xr-teaching');
    const domePaint = (i) => (P) => {
      const col = P2.shade(C.xrSlateLight, -0.14 + i * 0.08);
      P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.14), 0.5); P.felt(0.35);
      P.marks('panel', { color: P2.shade(C.xrSlate, -0.35), alpha: 0.4, size: 0.14, light: P2.rgba(C.xrGold, 0.55) });
      P.innerShade(C.ink, { alpha: 0.26, blurPx: 6 });
    };
    const domeHandles = H.dome(x - 4.2, z + 1.0, { r: 2.2, h: 2.4, n: 4, yaw: 0.2, paint: [domePaint(0), domePaint(1), domePaint(2), domePaint(3)] });
    domeHandles.forEach((dh) => registerClickable(dh.group, 'xr-teaching'));
    const totem = popup(...xrTotem(), { x: x + 3.2, z: z + 2.1, yaw: -0.25 });
    registerClickable(totem.group, 'xr-teaching');
    mark(x, z, 5.2); mark(x - 4.2, z + 1.0, 3.1);
  }

  // 3. Traffic Safety Simulator Bay (Projects & Mobility)
  {
    const { x, z } = LANDMARKS['traffic-safety'];
    const bay = buildTrafficLab({ paper: H.paper, print: H.cardOpts(x, z), seed: 221 });
    const h = popup(null, null, { node: bay.node, height: bay.height, x, z, yaw: -0.24, solid: bay.solid });
    H.glowing(h.group); H.lamp(x - 1.5, 2.2, z + 2.5, 0.9, 11);
    registerClickable(h.group, 'traffic-safety');
    mark(x, z, 5.4);

    const car = popup(...miniCar(C.safetyAmber), { x: x - 4.0, z: z + 2.3, yaw: 0.18, scale: 1.02 });
    const scooter = popup(...miniScooter(C.awardCrimson), { x: x - 1.1, z: z + 3.3, yaw: -0.2, scale: 1.02 });
    const bike = popup(...miniBicycle(C.xrSlate), { x: x + 2.2, z: z + 2.9, yaw: -0.14, scale: 1.02 });
    const sig = popup(...trafficSignal(), {
      x: x - 4.5, z: z - 1.0, yaw: -0.15, cross: 'half-front',
      second: { pts: [[-0.5, 0], [0.5, 0], [0.18, 1.3], [-0.18, 1.3]], ymax: 1.3 },
    });
    const cone1 = popup(...safetyCone(), { x: x - 3.0, z: z + 3.5, scale: 0.92 });
    const cone2 = popup(...safetyCone(), { x: x + 0.6, z: z + 3.7, scale: 0.88 });
    [car, scooter, bike, sig, cone1, cone2].forEach((p) => registerClickable(p.group, 'traffic-safety'));
    mark(x - 1.5, z + 2.6, 4.2);
  }

  // 4. Medical Digital Humanities & ECMO Pavilion (Overlooking Qixingtan Bay)
  {
    const { x, z } = LANDMARKS['medical-patents'];
    const med = buildMedicalPavilion({ paper: H.paper, print: H.cardOpts(x, z), seed: 231 });
    const h = popup(null, null, { node: med.node, height: med.height, x, z, yaw: -0.22, solid: med.solid });
    H.glowing(h.group); H.lamp(x, 2.4, z + 2.4, 0.9, 11);
    registerClickable(h.group, 'medical-patents');
    mark(x, z, 5.0);
    popup(...campusBench(), { x: x - 3.3, z: z + 2.1, yaw: 0.22 });
    const lm = popup(...campusLamp(), { x: x + 3.2, z: z + 1.9, scale: 1.05 });
    H.glowing(lm.group); H.lamp(x + 3.2, 3.2, z + 1.9, 0.65, 9);
    popup(...flowerBed(rnd), { x: x + 2.2, z: z + 3.1, yaw: -0.2, sway: 0.45 });
    LIFE.flowers.push([x + 2.2, z + 3.1]);
    mark(x, z + 2.2, 3.6);
  }

  // 5. National Innovation Honor Pavilion + Star-Crest Trophy
  {
    const { x, z } = LANDMARKS['awards-pubs'];
    const pav = buildHonorPavilion({ paper: H.paper, print: H.cardOpts(x, z), seed: 241 });
    const h = popup(null, null, { node: pav.node, height: pav.height, x, z, yaw: 0.16, solid: pav.solid });
    H.glowing(h.group); H.lamp(x, 2.2, z + 2.2, 0.9, 10);
    registerClickable(h.group, 'awards-pubs');
    const trophy = buildAwardTrophy({ paper: H.paper, seed: 249 });
    const th = popup(null, null, { node: trophy.node, height: trophy.height, x: x + 3.4, z: z + 1.7, yaw: -0.22, scale: 1.15 });
    const lect = popup(...bookLectern(), { x: x - 3.2, z: z + 2.2, yaw: 0.24, scale: 1.05 });
    registerClickable(th.group, 'awards-pubs'); registerClickable(lect.group, 'awards-pubs');
    popup(...flowerBed(rnd), { x: x + 0.9, z: z + 3.4, yaw: 0.1, sway: 0.45 });
    LIFE.flowers.push([x + 0.9, z + 3.4]);
    mark(x, z, 5.0); mark(x + 2.0, z + 2.2, 3.0);
  }

  // 6. Campus Post & Info Kiosk
  {
    const { x, z } = LANDMARKS.contact;
    const kiosk = buildPostKiosk({ paper: H.paper, print: H.cardOpts(x, z), seed: 251 });
    const h = popup(null, null, { node: kiosk.node, height: kiosk.height, x, z, yaw: -0.08, solid: kiosk.solid });
    H.glowing(h.group); H.lamp(x, 2.0, z + 1.8, 0.75, 9);
    registerClickable(h.group, 'contact');
    const pb = popup(...postBox(), { x: x - 2.5, z: z + 1.3, yaw: 0.24, scale: 1.05 });
    registerClickable(pb.group, 'contact');
    popup(...campusBench(), { x: x + 2.6, z: z + 1.2, yaw: -0.28 });
    mark(x, z, 4.0);
  }

  // ---- B. Qixingtan Stacked Pebble Cairns (疊石 — Image #2!) right along the pebble beach ----
  const cairnSpots = [
    [shoreX(4.8) - 2.6, 4.8, 9, 1.35, -0.18],   // Hero prominent Qixingtan cairn near foreground right!
    [shoreX(3.6) - 4.1, 3.6, 6, 0.95, 0.22],    // Companion smaller cairn beside hero
    [shoreX(-3.2) - 2.4, -3.2, 8, 1.18, -0.12], // Mid-beach cairn overlooking surf
    [shoreX(-9.5) - 2.2, -9.5, 7, 1.05, 0.15],  // Upper-beach cairn near Medical Pavilion
    [shoreX(9.2) - 2.8, 9.2, 8, 1.25, -0.2],    // Foreground beach cairn
  ];
  for (const [cx, cz, stones, sc, yaw] of cairnSpots) {
    popup(...pebbleCairn(rnd, stones), { x: cx, z: cz, yaw, scale: sc });
    // Scattered smooth beach boulders beside each cairn
    popup(...coastalRock(rnd), { x: cx - 1.4, z: cz + 0.8, yaw: 0.2, scale: 0.45 * sc });
    popup(...coastalRock(rnd), { x: cx + 1.2, z: cz + 0.5, yaw: -0.25, scale: 0.36 * sc });
    mark(cx, cz, 2.2);
  }

  // ---- C. Qingshui Coastal Cliffs (清水斷崖 — Images #3 & #4!) plunging toward the Pacific bay ----
  const addQingshuiCliff = (x, z, w, h, yaw = 0) => {
    const layers = [0, 1, 2, 3].map((k) => ({
      pts: P2.roughen(cliffPts(w * (1 - k * 0.1), h * (1 - k * 0.16), 0.18 + k * 0.08), rnd),
      paint: paintQingshuiCliff(k),
      d: (k - 1.5) * 0.8,
      dx: (k - 1.5) * 0.6,
    }));
    H.stack(x, z, layers, { yaw });
    mark(x, z, w * 0.5);
  };
  addQingshuiCliff(-24, -22, 16, 12.6, 0.16);
  addQingshuiCliff(-9, -23.5, 18, 14.0, 0.06);
  addQingshuiCliff(4.5, -23.0, 15, 11.8, -0.1);
  addQingshuiCliff(-31, -8, 12, 9.2, 0.24);

  // ---- D. Fluffy Cut-Paper Cumulus Clouds floating over Qingshui Cliffs & Pacific Bay (藍天白雲!) ----
  const cloudDefs = [
    [-19, 7.6, -18.5, 8.2, 3.6, 0.32],
    [-4.5, 8.6, -19.8, 9.2, 4.1, 0.26],
    [12.5, 7.4, -18.0, 8.8, 3.9, 0.35],
    [22.0, 6.8, -11.5, 8.2, 3.6, 0.28],
    [23.5, 6.2, -2.5,  7.4, 3.3, 0.24],
  ];
  for (let i = 0; i < cloudDefs.length; i++) {
    const [cx, cy, cz, cw, ch, spd] = cloudDefs[i];
    const [pts, paint] = paperCloud(rnd, cw, ch);
    const card = makeCard(pts, {
      paint, paper: H.paper, thickness: 0.09, edgeWidth: 0.08, pxPerUnit: 30,
      seed: 900 + i * 17, back: 'mirror', folds: [], contact: { amount: 0, height: 0 },
    });
    card.castShadow = false; // high clouds don't drop harsh ground-contact box shadows
    card.position.set(cx, cy, cz);
    card.rotation.y = (i % 2 ? -0.1 : 0.1);
    H.scene.add(card);
    clouds.push({ mesh: card, baseX: cx, speed: spd, phase: i * 1.4 });
  }

  // Extra coastal mobility vehicles along the avenue
  popup(...miniBicycle(C.medTeal), { x: roadX(-3.0) - 1.7, z: -3.0, yaw: 0.32 });
  popup(...miniScooter(C.xrSlateLight), { x: roadX(8.6) + 1.3, z: 8.6, yaw: -0.26 });

  // ---- E. Campus Courtyard Clusters & Lush Hualien Groves (only on campus land, never in the sea!) ----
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
      const h = popup(...campusLamp(), { x, z, yaw, scale }); H.glowing(h.group); return h;
    },
    sign: (x, z, yaw, scale) => popup(...directionalSign(), { x, z, yaw, scale }),
    bike: (x, z, yaw, scale) => popup(...miniBicycle(rnd() < 0.5 ? C.xrSlate : C.awardCrimson), { x, z, yaw, scale }),
  };

  function placeGroup(x, z, kinds, size = 1) {
    clusterLayout(x, z, { n: kinds.length, size: size * 5.0, seed: Math.round(x * 17 + z * 11) & 1023 }).forEach((c, i) => {
      if (!free(c.x, c.z, 0.25)) return;
      PROP_GEN[kinds[i]](c.x, c.z, c.yaw, c.scale * size);
    });
  }

  const clusters = [
    [-11.8, -14.8, ['shrub', 'rock', 'flowers', 'tuft']],
    [-18.5, -14.6, ['shrub', 'flowers', 'rock', 'tuft']],
    [-4.2, -15.4,  ['shrub', 'flowers', 'bench', 'tuft']],
    [-10.8, -2.4,  ['shrub', 'flowers', 'bike', 'tuft']],
    [-22.5, -3.2,  ['shrub', 'rock', 'flowers', 'tuft', 'bench']],
    [-20.5, 6.2,   ['shrub', 'flowers', 'bench', 'tuft']],
    [-9.5, 8.2,    ['shrub', 'flowers', 'tuft', 'sign']],
    [3.8, 7.6,     ['shrub', 'rock', 'tuft', 'flowers']],
    [10.2, -5.2,   ['shrub', 'rock', 'tuft', 'bench']], // Coastal overlook bench facing Qixingtan!
  ];
  for (const [cx, cz, kinds] of clusters) {
    placeGroup(cx, cz, kinds, 0.9);
    mark(cx, cz, 2.6);
  }

  // Pre-build 6 camphor & 5 cypress variants for crisp speed + rich variety
  const camphorPool = Array.from({ length: 6 }, () => {
    const [pts, paint] = camphorTree(rnd);
    return { pts, materials: H.printed(pts, paint, { res: RES, cross: true }) };
  });
  const cypressPool = Array.from({ length: 5 }, () => {
    const [pts, paint] = coastalCypress(rnd);
    return { pts, materials: H.printed(pts, paint, { res: RES, cross: true }) };
  });

  const placedTrees = [];
  const treeOk = (x, z, minD = 3.8) =>
    free(x, z, 0.4) && !inSightCorridor(x, z) && placedTrees.every(([tx, tz]) => Math.hypot(x - tx, z - tz) > minD);

  const treeRnd = P2.rng(707);
  for (let z = -46; z <= 18; z += 3.1) {
    for (let x = -38; x <= 22; x += 3.5) {
      const px = x + (treeRnd() - 0.5) * 2.5;
      const pz = z + (treeRnd() - 0.5) * 2.1;
      if (!H.inFrame(px, pz, 0.28, 3)) continue;
      if (!onCampusLand(px, pz)) continue;
      const inCenter = px > -17 && px < 10 && pz > -13 && pz < 9;
      if (inCenter && treeRnd() < 0.56) continue;
      if (!treeOk(px, pz, inCenter ? 4.5 : 3.4)) continue;

      const isCypress = (pz < -13 && treeRnd() < 0.58) || treeRnd() < 0.34;
      const pool = isCypress ? cypressPool : camphorPool;
      const pick = pool[Math.floor(treeRnd() * pool.length)];
      const sc = 0.84 + treeRnd() * 0.3;
      popup(pick.pts, null, { materials: pick.materials, x: px, z: pz, cross: true, scale: sc, sway: 0.7 });
      placedTrees.push([px, pz]);

      if (treeRnd() < 0.52) {
        const ox = px + (treeRnd() - 0.5) * 2.7, oz = pz + 1.0 + treeRnd() * 1.2;
        if (free(ox, oz, 0.2)) {
          const kind = treeRnd() < 0.42 ? 'shrub' : treeRnd() < 0.75 ? 'tuft' : 'rock';
          PROP_GEN[kind](ox, oz, (treeRnd() - 0.5) * 0.5, 0.8 + treeRnd() * 0.32);
        }
      }
    }
  }

  // Big foreground blurred pieces overlapping bottom edge (camphors on campus left, coastal boulders/cairn on beach right)
  const fgCampus = [
    [-21, 14.5, 1.32, false],
    [-11.5, 15.6, 1.26, true],
    [-2.5, 16.0, 1.2, false],
    [6.5, 15.2, 1.25, false],
  ];
  for (const [fx, fz, sc, useCypress] of fgCampus) {
    const pool = useCypress ? cypressPool : camphorPool;
    const pick = pool[Math.floor(treeRnd() * pool.length)];
    popup(pick.pts, null, { materials: pick.materials, x: fx, z: fz, cross: true, scale: sc, sway: 0.65 });
    const sh = floweringShrubNode(rnd, H.cardOpts(fx + 2.2, fz - 0.5, 1.12, null, RES));
    popup(null, null, { node: sh.node, height: sh.height, x: fx + 2.2, z: fz - 0.5, scale: 1.12, sway: 0.5 });
  }
  // Foreground Qixingtan beach boulders & cairn framing lower-right corner
  popup(...pebbleCairn(rnd, 7), { x: 15.2, z: 14.2, yaw: -0.15, scale: 1.55 });
  popup(...coastalRock(rnd), { x: 12.6, z: 14.8, yaw: 0.2, scale: 1.25 });
}

// ---- 5. Living Hualien World (Seabirds, Camphor Leaves, Butterflies, Gentle Drifting Clouds) -----------------------
let motionPaused = REDUCED_MOTION;
let life = null;
if (!flags.TEST) {
  life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 88, wind: [0.88, 0.38] });
  life.fallers({ count: 32, cut: 'leaf', colors: [C.camphorA, C.camphorB, C.blossom], size: [0.18, 0.26], land: 8 });
  life.flock({ size: 6, height: 4.0, colors: [C.skyCloud, '#e2eef6'] }); // White coastal seabirds over Qixingtan!
  life.flyers({ count: 6, colors: [C.blossom, C.awardGold, C.coralAccent], anchors: LIFE.flowers.slice(0, 6), roam: 1.5 });
  life.cloudShadows({ count: 4 });
  life.reset(H.target);
  H.onStep((t, dt) => {
    if (!motionPaused) {
      life.update(dt, H.target);
      for (const cl of clouds) {
        cl.mesh.position.x = cl.baseX + Math.sin(t * 0.08 * cl.speed + cl.phase) * 2.2;
      }
    }
  });
  H.onRestart(() => {
    life.reset(H.target);
    for (const cl of clouds) cl.mesh.position.x = cl.baseX;
  });
}

// ---- 6. Smooth Chapter Camera Controller + 3D Raycasting -----------------------------------------------------------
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
  camState.dragYaw = 0; camState.dragPitch = 0;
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

window.__campus = {
  H,
  focusChapter,
  resetOverview,
  setOnChapterSelect: (fn) => { onChapterSelect = fn; },
  setPaused: (v) => { motionPaused = !!v; },
  isPaused: () => motionPaused,
  getActiveChapter: () => camState.activeChapter,
};
