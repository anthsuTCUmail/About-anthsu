// Bespoke procedural papercraft pieces for Prof. Chun-Chia Hsu's Hualien Campus Pop-up Diorama
// Inspired by Tzu Chi University Main Hall, Qingshui Cliffs, Qixingtan Pebble Beach & Cairns, Pacific Ocean & Clouds.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold, layeredCard, extrudedLayerStack } from 'papercraft/lib/paperkit-3d.js';

export const C = {
  // Ground: Hualien coastal campus lawn, interlocking grey stone pavers, Qixingtan pebbles & Pacific waters
  ground: '#d4dcd4',
  washGrass: '#c2d1be',
  washSand: '#dfe3dc',
  paverBase: '#c6cbcc',
  paverDark: '#8f989e',
  asphalt: '#8a9298',
  asphaltEdge: '#737c82',
  laneCream: '#f2f4f2',
  bikeLane: '#cf8e48',

  // Qixingtan Pebble Beach & Pacific Ocean (Images #2, #3, #4)
  pebbleBase: '#9fa7ac',
  pebbleMid: '#7d878e',
  pebbleDark: '#525b63',
  pebbleLight: '#dcdfd9',
  foam: '#f3f7f9',
  seaShallow: '#36acc6',
  seaMid: '#1f7fae',
  seaDeep: '#1a558c',
  skyCloud: '#f2f6fa',
  skyShade: '#bdd7ec',

  // Qingshui Coastal Cliffs (Image #4)
  cliffRock: '#6b7b86',
  cliffRockDark: '#4f5f6b',
  cliffForest: '#3b6a4d',
  cliffForestLight: '#50805c',

  // Tzu Chi University Modernist Architecture & Harmonized Landmarks (Image #1)
  stoneWhite: '#ebeae2',
  stoneWarm: '#e0dfd6',
  stoneTrim: '#b4b8b8',
  porticoShadow: '#49545e',
  lotusSlate: '#6a747c',
  xrSlate: '#2e6482',
  xrSlateLight: '#4b82a0',
  xrGold: '#e3b254',
  safetyAmber: '#cc7f3a',
  safetyRed: '#c44b38',
  safetyGreen: '#46885e',
  medTeal: '#2d7d7a',
  medTealLight: '#4e9a96',
  awardGold: '#c99438',
  awardCrimson: '#9b4a3c',
  postWalnut: '#6f5949',
  postTeal: '#3e7878',

  // Hualien Subtropical Campus Foliage
  camphorA: '#4b784e',
  camphorB: '#608c5a',
  camphorC: '#3d6647',
  cypress: '#345e4e',
  shrubA: '#4a7a5c',
  shrubB: '#6d945f',
  blossom: '#f3efe2',
  coralAccent: '#d67454',
  trunk: '#694934',
  wood: '#946c48',

  // Ink & warm window glow
  ink: '#242b32',
  window: '#ffd884',
  windowCool: '#b8d7ea',
};

const D = P2.draw2;

export const moundPts = (rnd, w, h, lobes = 7, depth = 0.16) =>
  P2.shape.mound(rnd, { w, h, lobes, depth });

// Steep dramatic coastal cliff silhouette (Qingshui Cliff - Image #4)
export const cliffPts = (w, h, lean = 0.22) => {
  const p = [[w / 2, 0]];
  for (let i = 1; i < 26; i++) {
    const t = i / 26;
    const x = w / 2 - t * w;
    // Asymmetric steep coastal drop toward the sea (+x side)
    const u = (x + w / 2) / w; // 0 left .. 1 right (sea)
    let y;
    if (u < 0.35) y = h * (0.55 + (u / 0.35) * 0.45);
    else if (u < 0.68) y = h * (1.0 - ((u - 0.35) / 0.33) * 0.18 + Math.sin(u * 22 + lean * 8) * 0.06);
    else y = h * Math.max(0.06, 0.82 * Math.pow(1 - (u - 0.68) / 0.32, 0.72));
    p.push([x, y * (0.94 + 0.06 * Math.sin(t * 15))]);
  }
  p.push([-w / 2, 0]);
  return p;
};

// ---- Shared Paint Helpers ------------------------------------------------------------------------------------------
function paintRoofTiles(base, rows = 5) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(base, 0.12), P2.shade(base, -0.15), 0.52);
    P.felt(0.36);
    P2.scallopTiles(P, box, { color: base, rows });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
  };
}

function paintModernRoof(base, trim = C.stoneTrim) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(base, 0.08), P2.shade(base, -0.1), 0.45);
    P.felt(0.32);
    P.marks('panel', { color: P2.shade(base, -0.24), alpha: 0.35, size: 0.16, light: P2.rgba(C.skyCloud, 0.5) });
    P.layer((lg) => {
      lg.fillStyle = trim;
      lg.fillRect(box.x0 + box.w * 0.08, box.y0 + box.h * 0.08, box.w * 0.84, box.h * 0.07);
      lg.fillRect(box.x0 + box.w * 0.08, box.y1 - box.h * 0.15, box.w * 0.84, box.h * 0.07);
    }, trim, { depth: 0.45, shadow: 0.6, lip: 0.75 });
    P.innerShade(C.ink, { alpha: 0.24, blurPx: 6 });
  };
}

// ---- 1. Tzu Chi University Main Academic Hall (Image #1) -----------------------------------------------------------
// Stepped minimalist pale limestone-white architectural complex: recessed portico colonnade,
// regular modern window grid, lotus-ship campus emblem on the right facade, stepped left wing & 3 roof flags.
export function buildTzuChiMainHall({ paper, print, seed = 201 }) {
  const w = 7.4, d = 3.8, h = 4.2;
  const fp = [[-w / 2, 0], [w / 2, 0], [w / 2, -d], [-w / 2, -d]];

  const paintFront = (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.stoneWhite, 0.06), P2.shade(C.stoneWarm, -0.06), 0.5);
    P.felt(0.32);
    // Subtle architectural stone cladding panel seams
    P.marks('panel', { color: P2.shade(C.stoneTrim, -0.15), alpha: 0.26, size: 0.14, light: P2.rgba(C.skyCloud, 0.45) });

    // Left-center recessed shaded colonnade portico (Image #1 signature!)
    const px0 = box.x0 + box.w * 0.04, pw = box.w * 0.54, ph = box.h * 0.46;
    P.layer((lg) => {
      // Deep shaded portico recess
      lg.fillStyle = C.porticoShadow;
      lg.fillRect(px0, box.y0, pw, ph);
      // Warm glazed entrance doors inside portico
      lg.fillStyle = C.window;
      for (let i = 0; i < 4; i++) {
        lg.fillRect(px0 + pw * (0.1 + i * 0.21), box.y0 + ph * 0.06, pw * 0.14, ph * 0.48);
      }
      // Crisp pale architectural portico lintel & columns
      lg.fillStyle = C.stoneWhite;
      lg.fillRect(px0 - 0.06, box.y0 + ph * 0.72, pw + 0.12, ph * 0.28);
      for (let i = 0; i <= 4; i++) {
        lg.fillRect(px0 + (pw - 0.14) * (i / 4), box.y0, 0.14, ph * 0.74);
      }
      // Subtle calligraphy-dots fascia above portico
      lg.fillStyle = C.lotusSlate;
      for (let i = 0; i < 5; i++) {
        lg.fillRect(px0 + pw * (0.16 + i * 0.15), box.y0 + ph * 0.81, pw * 0.07, ph * 0.1);
      }
    }, C.stoneWhite, { depth: 0.75, shadow: 0.9, lip: 0.9 });

    // Upper floor horizontal window ribbon above the portico (Image #1)
    const glows = [];
    P.layer((lg) => {
      const wy = box.y0 + box.h * 0.62, wh = box.h * 0.2;
      lg.fillStyle = C.porticoShadow;
      lg.fillRect(px0, wy - 0.05, pw, wh + 0.1);
      for (let i = 0; i < 6; i++) {
        const wx = px0 + 0.08 + i * ((pw - 0.16) / 6);
        const ww = (pw - 0.16) / 6 - 0.08;
        lg.fillStyle = i % 2 === 0 ? C.window : C.windowCool;
        lg.fillRect(wx, wy, ww, wh);
        if (i % 2 === 0) glows.push([wx, wy, ww, wh]);
      }
    }, C.porticoShadow, { depth: 0.55, shadow: 0.7, lip: 0.7 });

    // Right facade monumental limestone panel with stylized Tzu Chi Lotus-Boat Emblem relief (Image #1!)
    const rx = box.x0 + box.w * 0.62, rw = box.w * 0.34;
    P.layer((lg) => {
      lg.fillStyle = P2.shade(C.stoneWhite, 0.04);
      lg.fillRect(rx, box.y0, rw, box.h * 0.88);
      // Stylized lotus emblem (5 radiating petals + central triangle/boat)
      const cx = rx + rw * 0.5, cy = box.y0 + box.h * 0.54, er = rw * 0.28;
      lg.fillStyle = C.lotusSlate;
      for (const ang of [-0.9, -0.45, 0, 0.45, 0.9]) {
        lg.save();
        lg.translate(cx, cy - er * 0.15);
        lg.rotate(ang);
        lg.beginPath();
        lg.ellipse(0, er * 0.48, er * 0.22, er * 0.52, 0, 0, Math.PI * 2);
        lg.fill();
        lg.restore();
      }
      lg.fillStyle = C.stoneWhite;
      lg.beginPath(); lg.arc(cx, cy - er * 0.04, er * 0.34, 0, Math.PI * 2); lg.fill();
      lg.fillStyle = C.medTeal;
      lg.beginPath(); lg.arc(cx, cy - er * 0.04, er * 0.16, 0, Math.PI * 2); lg.fill();
      // Subtle English subtitle bar under emblem
      lg.fillStyle = P2.rgba(C.lotusSlate, 0.65);
      lg.fillRect(rx + rw * 0.16, box.y0 + box.h * 0.26, rw * 0.68, 0.07);
    }, C.lotusSlate, { depth: 0.8, shadow: 0.9, lip: 0.9 });

    // Top parapet cornice band
    P.layer((lg) => {
      lg.fillStyle = C.stoneTrim;
      lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.08, box.w + 0.2, box.h * 0.08);
    }, C.stoneTrim, { depth: 0.5 });

    if (glows.length) P.glow((gc) => { for (const [x, y, ww, hh] of glows) gc.fillRect(x, y, ww, hh); });
    P.innerShade(C.ink, { alpha: 0.24, blurPx: 7 });
  };

  const paintSide = (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.stoneWarm, 0.06), P2.shade(C.stoneWarm, -0.08), 0.5);
    P.felt(0.32);
    P.marks('panel', { color: P2.shade(C.stoneTrim, -0.18), alpha: 0.26, size: 0.15 });
    const glows = [];
    P.layer((lg) => {
      for (const ry of [0.22, 0.52, 0.76]) {
        const wy = box.y0 + box.h * ry, wh = box.h * 0.14;
        for (let i = 0; i < 3; i++) {
          const wx = box.x0 + box.w * (0.14 + i * 0.26), ww = box.w * 0.18;
          lg.fillStyle = C.porticoShadow; lg.fillRect(wx - 0.04, wy - 0.04, ww + 0.08, wh + 0.08);
          lg.fillStyle = (i + Math.round(ry * 10)) % 2 === 0 ? C.window : C.windowCool;
          lg.fillRect(wx, wy, ww, wh);
          if ((i + Math.round(ry * 10)) % 2 === 0) glows.push([wx, wy, ww, wh]);
        }
      }
    }, C.porticoShadow, { depth: 0.55 });
    P.glow((gc) => { for (const [x, y, ww, hh] of glows) gc.fillRect(x, y, ww, hh); });
    P.innerShade(C.ink, { alpha: 0.26, blurPx: 7 });
  };

  const node = prismFold(fp, {
    h, roof: 'flat', paper, seed, print, center: true,
    paints: { wall: [paintFront, paintSide], roof: paintModernRoof(C.stoneWarm, C.stoneTrim) },
  });
  return { node, height: h, solid: 4.2 };
}

// Stepped side academic wing matching Image #1's left stepped tower block
export function buildTzuChiSideWing({ paper, print, seed = 205 }) {
  const fp = [[-1.6, 0], [1.6, 0], [1.6, -2.8], [-1.6, -2.8]];
  const h = 5.1;
  const paintWing = (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.stoneWhite, 0.04), P2.shade(C.stoneWarm, -0.08), 0.5);
    P.felt(0.32);
    const glows = [];
    P.layer((lg) => {
      for (let r = 0; r < 4; r++) {
        const wy = box.y0 + box.h * (0.14 + r * 0.2), wh = box.h * 0.11;
        for (let c = 0; c < 3; c++) {
          const wx = box.x0 + box.w * (0.14 + c * 0.26), ww = box.w * 0.18;
          lg.fillStyle = C.porticoShadow; lg.fillRect(wx - 0.04, wy - 0.04, ww + 0.08, wh + 0.08);
          lg.fillStyle = (r + c) % 2 === 0 ? C.windowCool : C.window;
          lg.fillRect(wx, wy, ww, wh);
          if ((r + c) % 2 !== 0) glows.push([wx, wy, ww, wh]);
        }
      }
      lg.fillStyle = C.stoneTrim;
      lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.07, box.w + 0.2, box.h * 0.07);
    }, C.porticoShadow, { depth: 0.55 });
    P.glow((gc) => { for (const [x, y, ww, hh] of glows) gc.fillRect(x, y, ww, hh); });
    P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 });
  };
  const node = prismFold(fp, {
    h, roof: 'flat', paper, seed, print, center: true,
    paints: { wall: paintWing, roof: paintModernRoof(C.stoneWhite, C.stoneTrim) },
  });
  return { node, height: h, solid: 2.2 };
}

// 3 tiny campus flagpoles for Tzu Chi Main Hall roof (Image #1!)
export function campusFlags() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.stoneTrim);
    D.rect(gg, -0.9, 0, 1.8, 0.16, 0.04);
    for (const [fx, col, fh] of [[-0.65, C.medTeal, 1.55], [0, C.safetyRed, 1.85], [0.65, C.awardGold, 1.55]]) {
      gg.fillStyle = ink(C.lotusSlate);
      D.rect(gg, fx - 0.06, 0.1, 0.12, fh);
      gg.fillStyle = ink(col);
      D.poly(gg, [[fx + 0.04, fh], [fx + 0.58, fh - 0.16], [fx + 0.04, fh - 0.36]]);
    }
  }, { w: 2.3, h: 2.0, name: 'campusFlags' });
}

// ---- 2. XR & Volumetric Studio (Expertise & Teaching) --------------------------------------------------------------
export function buildXRStudio({ paper, print, seed = 211 }) {
  const fp = [[-2.7, 0], [2.7, 0], [2.7, -3.8], [-2.7, -3.8]];
  const h = 3.7;
  const paintXRWall = (withVisor) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.xrSlate, 0.12), P2.shade(C.xrSlate, -0.14), 0.5);
    P.felt(0.36);
    P.marks('panel', { color: P2.shade(C.xrSlate, -0.35), alpha: 0.45, size: 0.14, light: P2.rgba(C.skyCloud, 0.35) });
    const glows = [];
    P.layer((lg) => {
      lg.fillStyle = C.stoneWhite;
      lg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.16);
      lg.fillStyle = C.xrGold;
      lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.13, box.w + 0.2, box.h * 0.08);
    }, C.xrGold, { depth: 0.65, shadow: 0.8, lip: 0.8 });

    if (withVisor) {
      const vw = box.w * 0.58, vh = box.h * 0.32, vx = box.x0 + (box.w - vw) / 2, vy = box.y0 + box.h * 0.44;
      P.layer((lg) => {
        lg.fillStyle = C.stoneWhite;
        D.rect(lg, vx - 0.14, vy - 0.12, vw + 0.28, vh + 0.24, 0.28);
        lg.fillStyle = C.ink;
        D.rect(lg, vx - 0.05, vy - 0.04, vw + 0.1, vh + 0.08, 0.22);
        lg.fillStyle = C.window;
        D.rect(lg, vx + 0.02, vy + 0.02, vw * 0.44, vh - 0.04, 0.14);
        D.rect(lg, vx + vw * 0.54, vy + 0.02, vw * 0.44, vh - 0.04, 0.14);
      }, C.window, { depth: 0.85, shadow: 0.9, lip: 0.9 });
      glows.push([vx + 0.02, vy + 0.02, vw * 0.44, vh - 0.04], [vx + vw * 0.54, vy + 0.02, vw * 0.44, vh - 0.04]);
    } else {
      const ww = box.w * 0.24, wh = box.h * 0.32;
      P.layer((lg) => {
        for (const fx of [0.22, 0.54]) {
          const x = box.x0 + box.w * fx, y = box.y0 + box.h * 0.4;
          lg.fillStyle = C.ink; lg.fillRect(x - 0.06, y - 0.06, ww + 0.12, wh + 0.12);
          lg.fillStyle = C.window; lg.fillRect(x, y, ww, wh);
          glows.push([x, y, ww, wh]);
        }
      }, C.window, { depth: 0.6, shadow: 0.7, lip: 0.7 });
    }
    P.glow((gc) => { for (const [x, y, ww, hh] of glows) gc.fillRect(x, y, ww, hh); });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
  };
  const node = prismFold(fp, {
    h, roof: 'flat', paper, seed, print, center: true,
    paints: { wall: [paintXRWall(true), paintXRWall(false)], roof: paintModernRoof(P2.shade(C.xrSlate, 0.14), C.xrGold) },
  });
  return { node, height: h, solid: 3.2 };
}

// ---- 3. Traffic Safety Simulator Bay (Projects & Mobility) ---------------------------------------------------------
export function buildTrafficLab({ paper, print, seed = 221 }) {
  const fp = [[-2.9, 0], [2.9, 0], [2.9, -2.4], [0.4, -2.4], [0.4, -4.5], [-2.9, -4.5]];
  const h = 3.2;
  const paintBayWall = (isFront) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.stoneWhite, 0.05), P2.shade(C.stoneWarm, -0.08), 0.5);
    P.felt(0.36);
    P.layer((lg) => {
      lg.fillStyle = C.safetyAmber;
      lg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.2);
      lg.fillStyle = C.ink;
      const step = 0.52;
      for (let x = box.x0 - 0.6; x < box.x1 + 0.6; x += step) {
        lg.beginPath();
        lg.moveTo(x, box.y0); lg.lineTo(x + step * 0.42, box.y0);
        lg.lineTo(x + step * 0.68, box.y0 + box.h * 0.2); lg.lineTo(x + step * 0.26, box.y0 + box.h * 0.2);
        lg.closePath(); lg.fill();
      }
      lg.fillStyle = C.xrSlate;
      lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.14, box.w + 0.2, box.h * 0.11);
    }, C.safetyAmber, { depth: 0.6, shadow: 0.75, lip: 0.7 });

    const glows = [];
    if (isFront) {
      const bw = box.w * 0.42, bh = box.h * 0.52, bx = box.x0 + box.w * 0.1, by = box.y0 + box.h * 0.2;
      P.layer((lg) => {
        lg.fillStyle = C.xrSlate; lg.fillRect(bx - 0.08, by, bw + 0.16, bh + 0.08);
        lg.fillStyle = '#4f626e'; lg.fillRect(bx, by, bw, bh);
        lg.fillStyle = P2.rgba(C.laneCream, 0.35);
        for (let k = 1; k < 5; k++) lg.fillRect(bx + 0.08, by + bh * k / 5, bw - 0.16, 0.05);
      }, C.xrSlate, { depth: 0.75 });
      const wx = box.x0 + box.w * 0.62, wy = box.y0 + box.h * 0.36, ww = box.w * 0.28, wh = box.h * 0.34;
      P.layer((lg) => {
        lg.fillStyle = C.ink; lg.fillRect(wx - 0.06, wy - 0.06, ww + 0.12, wh + 0.12);
        lg.fillStyle = C.window; lg.fillRect(wx, wy, ww, wh);
      }, C.window, { depth: 0.65 });
      glows.push([wx, wy, ww, wh]);
    } else {
      const ww = Math.min(box.w * 0.45, 1.3), wh = box.h * 0.3;
      const wx = box.x0 + (box.w - ww) / 2, wy = box.y0 + box.h * 0.42;
      P.layer((lg) => {
        lg.fillStyle = C.ink; lg.fillRect(wx - 0.06, wy - 0.06, ww + 0.12, wh + 0.12);
        lg.fillStyle = C.window; lg.fillRect(wx, wy, ww, wh);
      }, C.window, { depth: 0.6 });
      glows.push([wx, wy, ww, wh]);
    }
    P.glow((gc) => { for (const [x, y, ww, hh] of glows) gc.fillRect(x, y, ww, hh); });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 7 });
  };
  const node = prismFold(fp, {
    h, roof: 'flat', paper, seed, print, center: true,
    paints: { wall: [paintBayWall(true), paintBayWall(false)], roof: paintModernRoof(C.safetyAmber, C.laneCream) },
  });
  return { node, height: h, solid: 3.3 };
}

// ---- 4. Medical Digital Humanities & ECMO Pavilion (Harmonized Tzu Chi Clinical Style) -----------------------------
export function buildMedicalPavilion({ paper, print, seed = 231 }) {
  const w = 5.2, d = 3.8, wallH = 3.4, roofH = 2.0;
  const paintFront = (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.stoneWhite, 0.06), P2.shade(C.stoneWarm, -0.08), 0.5);
    P.felt(0.34);
    P.marks('panel', { color: P2.shade(C.stoneTrim, -0.18), alpha: 0.24, size: 0.14 });
    P.layer((lg) => {
      lg.fillStyle = C.stoneTrim; lg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.13);
      lg.fillStyle = C.medTeal; lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.12, box.w + 0.2, box.h * 0.09);
    }, C.medTeal, { depth: 0.65 });

    // Side windows
    const glows = [];
    P.layer((lg) => {
      const ww = box.w * 0.18, wh = box.h * 0.28, wy = box.y0 + box.h * 0.34;
      for (const fx of [0.18, 0.82]) {
        const x = box.x0 + box.w * fx - ww / 2;
        lg.fillStyle = C.ink; lg.fillRect(x - 0.06, wy - 0.06, ww + 0.12, wh + 0.12);
        lg.fillStyle = C.window; lg.fillRect(x, wy, ww, wh);
        glows.push([x, wy, ww, wh]);
      }
    }, C.window, { depth: 0.6 });

    // Arched teal entrance + clinical cross emblem
    const dw = box.w * 0.21, dh = box.h * 0.42, dx = box.x0 + box.w * 0.5 - dw / 2;
    P.layer((lg) => {
      lg.fillStyle = C.medTeal;
      lg.beginPath(); lg.moveTo(dx, box.y0); lg.lineTo(dx, box.y0 + dh * 0.68);
      lg.arc(dx + dw / 2, box.y0 + dh * 0.68, dw / 2, Math.PI, 0, true);
      lg.lineTo(dx + dw, box.y0); lg.closePath(); lg.fill();
    }, C.medTeal, { depth: 0.7 });

    const cx = box.x0 + box.w * 0.5, cy = box.y0 + box.h * 0.68, r = box.w * 0.095;
    P.layer((lg) => {
      lg.fillStyle = C.medTeal; lg.beginPath(); lg.arc(cx, cy, r * 1.15, 0, Math.PI * 2); lg.fill();
      lg.fillStyle = C.skyCloud;
      lg.fillRect(cx - r * 0.24, cy - r * 0.72, r * 0.48, r * 1.44);
      lg.fillRect(cx - r * 0.72, cy - r * 0.24, r * 1.44, r * 0.48);
    }, C.medTeal, { depth: 0.8 });

    P.glow((gc) => { for (const [x, y, ww, hh] of glows) gc.fillRect(x, y, ww, hh); });
    P.innerShade(C.ink, { alpha: 0.26, blurPx: 7 });
  };
  const paintGable = (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.stoneWarm, 0.05), P2.shade(C.stoneWarm, -0.08), 0.5);
    P.felt(0.35);
    P.layer((lg) => {
      lg.fillStyle = C.medTeal; lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.45, box.w + 0.2, box.h * 0.07);
    }, C.medTeal, { depth: 0.5 });
    P.innerShade(C.ink, { alpha: 0.25, blurPx: 6 });
  };
  const node = boxFold({
    w, d, wallH, roofH, overhang: 0.25, paper, seed, print,
    paints: { front: paintFront, gable: paintGable, roof: paintRoofTiles(C.medTeal, 5) },
  });
  return { node, height: wallH + roofH, solid: 3.2 };
}

// ---- 5. National Innovation Honor Pavilion & Star-Crest Trophy -----------------------------------------------------
export function buildHonorPavilion({ paper, print, seed = 241 }) {
  const r = 2.5, h = 3.0, roofH = 2.2;
  const hex = Array.from({ length: 6 }, (_, k) => [r * Math.cos(2 * Math.PI * k / 6), r * Math.sin(2 * Math.PI * k / 6)]);
  const paintWall = (alt) => (P) => {
    const { box } = P;
    const base = alt ? C.stoneWarm : C.stoneWhite;
    P.gradient(P2.shade(base, 0.06), P2.shade(base, -0.08), 0.5);
    P.felt(0.35);
    P.layer((lg) => {
      lg.fillStyle = C.awardCrimson; lg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.15);
      lg.fillStyle = C.awardGold; lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.15, box.w + 0.2, box.h * 0.1);
      const aw = box.w * 0.44, ah = box.h * 0.52, ax = box.x0 + (box.w - aw) / 2, ay = box.y0 + box.h * 0.22;
      lg.fillStyle = C.ink;
      lg.beginPath(); lg.moveTo(ax - 0.06, ay); lg.lineTo(ax - 0.06, ay + ah * 0.65);
      lg.arc(ax + aw / 2, ay + ah * 0.65, aw / 2 + 0.06, Math.PI, 0, true);
      lg.lineTo(ax + aw + 0.06, ay); lg.closePath(); lg.fill();
      lg.fillStyle = C.window;
      lg.beginPath(); lg.moveTo(ax, ay + 0.04); lg.lineTo(ax, ay + ah * 0.65);
      lg.arc(ax + aw / 2, ay + ah * 0.65, aw / 2, Math.PI, 0, true);
      lg.lineTo(ax + aw, ay + 0.04); lg.closePath(); lg.fill();
    }, C.awardGold, { depth: 0.7 });
    P.glow((gc) => {
      const aw = box.w * 0.44, ah = box.h * 0.52, ax = box.x0 + (box.w - aw) / 2, ay = box.y0 + box.h * 0.22;
      gc.fillRect(ax + 0.04, ay + 0.08, aw - 0.08, ah * 0.75);
    });
    P.innerShade(C.ink, { alpha: 0.26, blurPx: 6 });
  };
  const node = prismFold(hex, {
    h, roof: 'pyramid', roofH, paper, seed, print, center: true,
    paints: { wall: [paintWall(false), paintWall(true)], roof: paintRoofTiles(C.awardGold, 5) },
  });
  return { node, height: h + roofH, solid: 2.8 };
}

export function buildAwardTrophy({ paper, seed = 249 }) {
  const starPts = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? 1.0 : 0.58;
    starPts.push([Math.cos(a) * rad, Math.sin(a) * rad + 1.35]);
  }
  const star = extrudedLayerStack(starPts, {
    paper, seed,
    layers: [
      { depth: 0.14, color: C.awardCrimson, z: -0.14 },
      { depth: 0.14, color: C.awardGold, z: 0.02 },
      { depth: 0.1, color: C.skyCloud, z: 0.17 },
    ],
  });
  const plinth = makeCard([[-0.85, 0], [0.85, 0], [0.7, 0.7], [-0.7, 0.7]], {
    paper, seed: seed + 1, thickness: 0.12, edgeWidth: 0.06, pxPerUnit: 48,
    paint: (P) => {
      P.gradient(P2.shade(C.postWalnut, 0.12), P2.shade(C.postWalnut, -0.16), 0.5);
      P.felt(0.35);
      P.layer((lg) => { lg.fillStyle = C.awardGold; lg.fillRect(-0.55, 0.22, 1.1, 0.24); }, C.awardGold, { depth: 0.5 });
      P.innerShade(C.ink, { alpha: 0.28, blurPx: 5 });
    },
  });
  const g = new THREE.Group();
  g.add(plinth, star);
  return { node: g, height: 2.5 };
}

// ---- 6. Campus Post & Info Kiosk -----------------------------------------------------------------------------------
export function buildPostKiosk({ paper, print, seed = 251 }) {
  const fp = [[-1.85, 0], [1.85, 0], [1.85, -2.4], [-1.85, -2.4]];
  const h = 2.8, roofH = 1.55;
  const paintWall = (isFront) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.stoneWhite, 0.06), P2.shade(C.stoneWarm, -0.08), 0.5);
    P.felt(0.35);
    P.layer((lg) => {
      lg.fillStyle = C.postWalnut; lg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.25);
      lg.fillStyle = C.postTeal; lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.16, box.w + 0.2, box.h * 0.16);
      lg.fillStyle = C.skyCloud;
      for (let x = box.x0; x < box.x1; x += 0.55) lg.fillRect(x, box.y1 - box.h * 0.16, 0.25, box.h * 0.16);
    }, C.postTeal, { depth: 0.65 });
    if (isFront) {
      const wx = box.x0 + box.w * 0.2, wy = box.y0 + box.h * 0.34, ww = box.w * 0.6, wh = box.h * 0.4;
      P.layer((lg) => {
        lg.fillStyle = C.ink; lg.fillRect(wx - 0.07, wy - 0.07, ww + 0.14, wh + 0.14);
        lg.fillStyle = C.window; lg.fillRect(wx, wy, ww, wh);
        lg.fillStyle = C.skyCloud; lg.fillRect(wx + ww * 0.22, wy + wh * 0.22, ww * 0.56, wh * 0.48);
        lg.strokeStyle = C.postWalnut; lg.lineWidth = 0.08;
        lg.beginPath(); lg.moveTo(wx + ww * 0.22, wy + wh * 0.7); lg.lineTo(wx + ww * 0.5, wy + wh * 0.42); lg.lineTo(wx + ww * 0.78, wy + wh * 0.7); lg.stroke();
      }, C.window, { depth: 0.6 });
      P.glow((gc) => gc.fillRect(wx, wy, ww, wh));
    }
    P.innerShade(C.ink, { alpha: 0.26, blurPx: 5 });
  };
  const node = prismFold(fp, {
    h, roof: 'pyramid', roofH, paper, seed, print, center: true,
    paints: { wall: [paintWall(true), paintWall(false)], roof: paintRoofTiles(C.postTeal, 4) },
  });
  return { node, height: h + roofH, solid: 2.2 };
}

// ---- NEW HUALIEN SIGNATURE PIECES: Qixingtan Pebble Cairns, Qingshui Cliffs & Paper Clouds -------------------------

// Qixingtan Stacked Pebble Cairn (疊石 — Image #2!)
export function pebbleCairn(rnd, count = 7) {
  const stones = [];
  let curY = 0;
  const maxRx = 1.08 + rnd() * 0.24;
  for (let i = 0; i < count; i++) {
    const t = i / (count - 1);
    const rx = maxRx * (1 - t * 0.78) * (0.9 + rnd() * 0.2);
    const ry = Math.max(0.14, rx * (0.34 + rnd() * 0.12));
    const cx = (rnd() - 0.5) * 0.14 * (1 - t * 0.5);
    const cy = i === 0 ? ry * 1.04 : curY + ry * 0.88;
    const tone = i === count - 1
      ? C.pebbleLight
      : i === 0
      ? '#c8c8be'
      : [C.pebbleBase, C.pebbleMid, '#8a949b', '#b8bec0', C.pebbleDark][Math.floor(rnd() * 5)];
    stones.push({ cx, cy, rx, ry, tone, vein: i <= 2 && rnd() < 0.7 });
    curY += ry * 1.48; // overlapping ellipses so fromDrawing traces ONE solid silhouette!
  }
  const totalH = curY + 0.55;
  return P2.drawnPiece((gg, ink) => {
    for (const s of stones) {
      gg.fillStyle = ink(s.tone);
      D.ell(gg, s.cx, s.cy, s.rx, s.ry);
      if (s.vein) {
        gg.fillStyle = ink(C.pebbleLight, 'print');
        D.rect(gg, s.cx - s.rx * 0.55, s.cy - s.ry * 0.12, s.rx * 1.1, s.ry * 0.18, 0.04);
      }
    }
  }, { w: maxRx * 2.9, h: totalH, name: 'pebbleCairn' });
}

// Qingshui Coastal Cliff Sail Paint (Image #4: dramatic slate-grey marble cliff + lush subtropical forest + cliff road)
export function paintQingshuiCliff(depthStep = 0) {
  return (P) => {
    const { box, r } = P;
    const rock = P2.shade(C.cliffRock, -0.14 + depthStep * 0.09);
    const green = P2.shade(C.cliffForest, -0.08 + depthStep * 0.09);
    P.gradient(P2.shade(rock, 0.14), P2.shade(rock, -0.18), 0.55);
    P.felt(0.42);
    // Vertical cliff rock striations & shaded facets
    P.layer((lg) => {
      lg.fillStyle = P2.shade(rock, -0.22);
      for (let i = 0; i < 6; i++) {
        const fx = box.x0 + box.w * (0.12 + i * 0.15);
        lg.beginPath();
        lg.moveTo(fx, box.y1);
        lg.lineTo(fx + box.w * 0.09, box.y0);
        lg.lineTo(fx - box.w * 0.03, box.y0);
        lg.closePath(); lg.fill();
      }
    }, P2.shade(rock, -0.22), { depth: 0.75, lip: 0.85, shadow: 0.7 });

    // Lush subtropical vegetation draping over the upper cliff shoulders
    P.layer((lg) => {
      lg.fillStyle = green;
      lg.beginPath();
      lg.moveTo(box.x0 - 0.2, box.y1 + 0.2);
      lg.lineTo(box.x1 + 0.2, box.y1 + 0.2);
      lg.lineTo(box.x1 + 0.2, box.y0 + box.h * 0.42);
      for (let i = 10; i >= 0; i--) {
        const px = box.x0 + box.w * (i / 10);
        const py = box.y0 + box.h * (0.36 + (1 - i / 10) * 0.16 + Math.sin(i * 1.9 + depthStep) * 0.08);
        lg.lineTo(px, py);
      }
      lg.closePath(); lg.fill();
    }, green, { depth: 0.85, shadow: 0.9, lip: 0.85 });

    // Subtle Su-Hua cliffside road band etched along front cliff face
    if (depthStep >= 2) {
      P.layer((lg) => {
        lg.fillStyle = C.stoneWhite;
        lg.beginPath();
        lg.moveTo(box.x0, box.y0 + box.h * 0.34);
        lg.lineTo(box.x1 * 0.65, box.y0 + box.h * 0.25);
        lg.lineTo(box.x1 * 0.65, box.y0 + box.h * 0.29);
        lg.lineTo(box.x0, box.y0 + box.h * 0.38);
        lg.closePath(); lg.fill();
      }, C.stoneWhite, { depth: 0.45, shadow: 0.7, lip: 0.6 });
    }
    // Fine foliage & rock texture dots
    P.marks('tick', { color: P2.shade(green, -0.35), alpha: 0.3, size: 0.07 });
    void r;
    P.innerShade(C.ink, { alpha: 0.26, blurPx: 8 });
  };
}

// Fluffy Cut-Paper Cumulus Cloud (藍天白雲 — Images #1, #2, #3!)
export function paperCloud(rnd, w = 8.5, h = 4.2) {
  const outline = P2.roughen(
    P2.fromDrawing((gg) => {
      D.rect(gg, -w * 0.38, 0, w * 0.76, h * 0.36, h * 0.18);
      D.ell(gg, -w * 0.28, h * 0.4, w * 0.22, h * 0.28);
      D.ell(gg, -w * 0.04, h * 0.56, w * 0.28, h * 0.38);
      D.ell(gg, w * 0.22, h * 0.44, w * 0.24, h * 0.31);
      D.ell(gg, w * 0.36, h * 0.28, w * 0.16, h * 0.22);
    }, { w: w * 1.12, h: h * 1.05, name: 'paperCloud' }),
    rnd,
  );
  const paint = (P) => {
    const { box } = P;
    P.gradient(C.skyCloud, C.skyShade, 0.55);
    P.felt(0.28);
    P.layer((lg) => {
      lg.fillStyle = '#fafcfd';
      D.ell(lg, -box.w * 0.06, box.y0 + box.h * 0.58, box.w * 0.26, box.h * 0.32);
      D.ell(lg, -box.w * 0.26, box.y0 + box.h * 0.46, box.w * 0.19, box.h * 0.23);
      D.ell(lg, box.w * 0.2, box.y0 + box.h * 0.48, box.w * 0.21, box.h * 0.26);
    }, '#fafcfd', { depth: 0.7, shadow: 0.55, lip: 0.9, shadowColor: 'rgba(65,105,140,0.28)' });
    P.innerShade(C.seaMid, { alpha: 0.18, blurPx: 8 });
  };
  return [outline, paint];
}

// ---- Campus Trees, Hedges & Props ----------------------------------------------------------------------------------

export function camphorTree(rnd) {
  const h = 6.4 + rnd() * 2.1;
  const w = h * (0.76 + rnd() * 0.12);
  const lobes = 7 + Math.floor(rnd() * 3);
  const outline = P2.roughen(
    P2.shape.radial(rnd, {
      rx: w * 0.48, ry: h * 0.39, cy: h * 0.6,
      lobes, depth: 0.16,
      stalk: { w: w * 0.24, base: w * 0.3, top: h * 0.3 },
    }),
    rnd,
  );
  const baseLeaf = [C.camphorA, C.camphorB, C.camphorC][Math.floor(rnd() * 3)];
  const hasBlossom = rnd() < 0.38;

  const paint = (P) => {
    const { box, r } = P;
    const trunkTop = box.y0 + box.h * 0.28;
    P.gradient(P2.shade(baseLeaf, 0.14), P2.shade(baseLeaf, -0.15), 0.45);
    P.felt(0.42);
    P.layer((lg) => {
      lg.fillStyle = C.trunk;
      const tw = box.w * 0.16;
      lg.beginPath();
      lg.moveTo(-tw * 0.65, box.y0 - 0.1); lg.lineTo(tw * 0.65, box.y0 - 0.1);
      lg.lineTo(tw * 0.42, trunkTop + box.h * 0.18); lg.lineTo(-tw * 0.42, trunkTop + box.h * 0.18);
      lg.closePath(); lg.fill();
      for (const [ang, len] of [[-0.65, 0.28], [0.55, 0.26], [-0.15, 0.3]]) {
        const bx = Math.sin(ang) * box.w * len, by = trunkTop + box.h * 0.14 + Math.cos(ang) * box.h * len;
        P2.fillLimb(lg, 0, trunkTop + box.h * 0.08, bx * 0.5, trunkTop + box.h * 0.2, bx, by, tw * 0.45, tw * 0.14);
      }
    }, C.trunk, { depth: 0.8 });
    P.layer((lg) => {
      const n = 18 + Math.floor(r() * 6);
      const leafL = box.w * 0.16;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.35;
        const rad = 0.15 + Math.sqrt(r()) * 0.76;
        const lx = Math.cos(a) * box.w * 0.42 * rad;
        const ly = box.y0 + box.h * 0.6 + Math.sin(a) * box.h * 0.32 * rad;
        lg.fillStyle = i % 5 === 0 ? C.blossom : i % 3 === 0 ? P2.shade(baseLeaf, -0.24) : P2.shade(baseLeaf, 0.18);
        P2.fillLeaf(lg, lx, ly, leafL * (0.8 + r() * 0.35), a + (r() - 0.5) * 0.7, 0.42);
      }
    }, baseLeaf, { depth: 0.65 });
    if (hasBlossom) {
      P.layer((lg) => {
        for (let i = 0; i < 6; i++) {
          const bx = (r() - 0.5) * box.w * 0.62, by = box.y0 + box.h * (0.45 + r() * 0.36);
          lg.fillStyle = C.coralAccent; lg.beginPath(); lg.arc(bx, by, box.w * 0.044, 0, Math.PI * 2); lg.fill();
        }
      }, C.coralAccent, { depth: 0.5 });
    }
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 });
  };
  return [outline, paint];
}

export function coastalCypress(rnd) {
  const h = 7.2 + rnd() * 2.2;
  const w = h * 0.52;
  const outline = P2.roughen(
    P2.fromDrawing((gg) => {
      D.rect(gg, -w * 0.12, 0, w * 0.24, h * 0.25);
      for (let t = 0; t < 4; t++) {
        const y0 = h * (0.16 + t * 0.19);
        const tw = w * (1 - t * 0.18), th = h * 0.29;
        D.poly(gg, [[-tw / 2, y0], [tw / 2, y0], [0, y0 + th]]);
        D.ell(gg, 0, y0 + th * 0.25, tw * 0.46, th * 0.28);
      }
    }, { w: w * 1.05, h: h * 1.02, name: 'cypress' }),
    rnd,
  );
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.cypress, 0.12), P2.shade(C.cypress, -0.18), 0.5);
    P.felt(0.42);
    P.layer((lg) => { lg.fillStyle = C.trunk; lg.fillRect(-box.w * 0.11, box.y0 - 0.1, box.w * 0.22, box.h * 0.22); }, C.trunk, { depth: 0.6 });
    for (let t = 0; t < 4; t++) {
      const y = box.y0 + box.h * (0.18 + t * 0.19), tw = box.w * (0.96 - t * 0.18);
      const col = P2.shade(C.cypress, -0.06 + t * 0.08);
      P.layer((lg) => {
        lg.fillStyle = col;
        lg.beginPath(); lg.moveTo(-tw / 2, y); lg.lineTo(0, y + box.h * 0.24); lg.lineTo(tw / 2, y); lg.closePath(); lg.fill();
      }, col, { depth: 0.75, rim: 0.6 });
    }
    P.innerShade(C.ink, { alpha: 0.32, blurPx: 8 });
  };
  return [outline, paint];
}

export function floweringShrubNode(rnd, cardOpts) {
  const w = 4.4 + rnd() * 1.7;
  const col = rnd() < 0.55 ? C.shrubA : C.shrubB;
  const inner = P2.mix(col, C.blossom, 0.34);
  const paintBack = (P) => {
    P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.18), 0.5);
    P.felt(0.42);
    P.marks('leaf', { color: P2.shade(col, -0.32), alpha: 0.55, size: 0.14 });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
  };
  const paintFront = (P) => {
    const { box, r } = P;
    P.gradient(P2.shade(inner, 0.1), P2.shade(inner, -0.14), 0.5);
    P.felt(0.38);
    P.layer((lg) => {
      for (let i = 0; i < 8; i++) {
        const fx = box.x0 + box.w * (0.14 + r() * 0.72), fy = box.y0 + box.h * (0.28 + r() * 0.5);
        lg.fillStyle = i % 3 === 0 ? C.coralAccent : C.blossom;
        lg.beginPath(); lg.arc(fx, fy, box.w * 0.048, 0, Math.PI * 2); lg.fill();
      }
    }, C.blossom, { depth: 0.5 });
    P.innerShade(C.ink, { alpha: 0.24, blurPx: 6 });
  };
  const node = layeredCard([
    { pts: P2.roughen(moundPts(rnd, w, w * 0.44, 6, 0.18), rnd), paint: paintBack },
    { pts: P2.roughen(moundPts(rnd, w * 0.74, w * 0.31, 5, 0.14), rnd), paint: paintFront, z: 0.34 },
  ], cardOpts);
  return { node, height: w * 0.44 };
}

export function grassTuft(rnd) {
  const w = 2.7 + rnd() * 0.9, h = 1.5 + rnd() * 0.6;
  const col = rnd() < 0.5 ? C.shrubB : C.camphorB;
  return [
    moundPts(rnd, w, h, 7, 0.34),
    (P) => {
      P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.14), 0.5);
      P.felt(0.38);
      P.marks('tick', { color: P2.shade(col, -0.35), alpha: 0.45, size: 0.12 });
      P.innerShade(C.ink, { alpha: 0.24, blurPx: 5 });
    },
  ];
}

export function flowerBed(rnd) {
  const w = 4.4 + rnd() * 1.2, h = 1.65 + rnd() * 0.35;
  return [
    P2.roughen(moundPts(rnd, w, h, 9, 0.22), rnd),
    (P) => {
      const { box, r } = P;
      P.gradient(P2.shade(C.camphorB, 0.1), P2.shade(C.camphorA, -0.12), 0.5);
      P.felt(0.38);
      P.layer((lg) => {
        for (let i = 0; i < 11; i++) {
          const x = box.x0 + box.w * (0.1 + r() * 0.8), y = box.y0 + box.h * (0.3 + r() * 0.52);
          lg.fillStyle = i % 3 === 0 ? C.coralAccent : i % 3 === 1 ? C.awardGold : C.blossom;
          lg.beginPath(); lg.arc(x, y, box.h * 0.13, 0, Math.PI * 2); lg.fill();
        }
      }, C.blossom, { depth: 0.5 });
      P.innerShade(C.ink, { alpha: 0.24, blurPx: 5 });
    },
  ];
}

export function coastalRock(rnd) {
  const w = 3.0 + rnd() * 1.5, h = w * 0.5;
  const col = P2.shade(C.pebbleBase, (rnd() - 0.5) * 0.12);
  return [
    P2.roughen(moundPts(rnd, w, h, 4, 0.12), rnd),
    (P) => {
      const { box } = P;
      P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.16), 0.5);
      P.felt(0.42);
      P.layer((lg) => {
        lg.fillStyle = P2.shade(col, -0.22);
        lg.beginPath(); lg.moveTo(box.x0 + box.w * 0.52, box.y1); lg.lineTo(box.x1 + 0.1, box.y0); lg.lineTo(box.x0 + box.w * 0.42, box.y0); lg.closePath(); lg.fill();
      }, P2.shade(col, -0.22), { depth: 0.6 });
      // White marble vein (Hualien marble pebble signature!)
      P.layer((lg) => {
        lg.fillStyle = P2.rgba(C.pebbleLight, 0.72);
        lg.fillRect(box.x0 + box.w * 0.22, box.y0 + box.h * 0.42, box.w * 0.52, box.h * 0.1);
      }, C.pebbleLight, { depth: 0.3, shadow: 0.3 });
      P.innerShade(C.ink, { alpha: 0.28, blurPx: 6 });
    },
  ];
}

// Traffic Safety & Campus Props
export function miniCar(bodyColor = C.safetyAmber) {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(bodyColor);
    D.rect(gg, -1.45, 0.32, 2.9, 0.74, 0.22);
    D.poly(gg, [[-0.88, 1.02], [-0.52, 1.56], [0.58, 1.56], [0.95, 1.02]]);
    gg.fillStyle = ink(C.skyCloud);
    D.rect(gg, -0.58, 1.08, 0.5, 0.38, 0.08); D.rect(gg, 0.06, 1.08, 0.58, 0.38, 0.08);
    gg.fillStyle = ink(C.window, 'print'); D.rect(gg, 1.24, 0.62, 0.18, 0.2, 0.05);
    gg.fillStyle = ink(C.ink); D.ell(gg, -0.82, 0.32, 0.34, 0.34); D.ell(gg, 0.84, 0.32, 0.34, 0.34);
    gg.fillStyle = ink(C.skyCloud, 'print'); D.ell(gg, -0.82, 0.32, 0.14, 0.14); D.ell(gg, 0.84, 0.32, 0.14, 0.14);
  }, { w: 3.1, h: 1.75, name: 'miniCar' });
}

export function miniScooter(color = C.awardCrimson) {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(color);
    D.rect(gg, -0.95, 0.34, 1.45, 0.52, 0.18); D.rect(gg, 0.28, 0.36, 0.38, 1.05, 0.12);
    gg.fillStyle = ink(C.postWalnut); D.rect(gg, -0.78, 0.82, 0.82, 0.2, 0.08);
    gg.fillStyle = ink(C.window); D.ell(gg, 0.62, 1.22, 0.18, 0.18);
    gg.fillStyle = ink(C.ink); D.ell(gg, -0.62, 0.3, 0.3, 0.3); D.ell(gg, 0.62, 0.3, 0.3, 0.3);
    gg.fillStyle = ink(C.skyCloud, 'print'); D.ell(gg, -0.62, 0.3, 0.12, 0.12); D.ell(gg, 0.62, 0.3, 0.12, 0.12);
  }, { w: 2.05, h: 1.55, name: 'miniScooter' });
}

export function miniBicycle(color = C.xrSlate) {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.ink); D.ell(gg, -0.72, 0.42, 0.42, 0.42); D.ell(gg, 0.72, 0.42, 0.42, 0.42);
    gg.fillStyle = ink(C.skyCloud, 'print'); D.ell(gg, -0.72, 0.42, 0.24, 0.24); D.ell(gg, 0.72, 0.42, 0.24, 0.24);
    gg.fillStyle = ink(color);
    D.rect(gg, -0.74, 0.38, 1.48, 0.16, 0.07);
    D.rect(gg, -0.35, 0.46, 0.2, 0.68, 0.08); D.rect(gg, 0.42, 0.46, 0.2, 0.76, 0.08);
    D.rect(gg, -0.45, 0.94, 1.05, 0.16, 0.07);
    gg.fillStyle = ink(C.safetyAmber); D.rect(gg, 0.56, 0.94, 0.42, 0.32, 0.08);
  }, { w: 2.25, h: 1.38, name: 'miniBicycle' });
}

export function trafficSignal() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#5a656e'); D.rect(gg, -0.34, 0, 0.68, 0.24, 0.06); D.rect(gg, -0.14, 0.18, 0.28, 3.15, 0.08);
    gg.fillStyle = ink(C.ink); D.rect(gg, -0.44, 1.95, 0.88, 1.82, 0.18);
    gg.fillStyle = ink(C.safetyRed); D.ell(gg, 0, 3.38, 0.24, 0.24);
    gg.fillStyle = ink(C.window); D.ell(gg, 0, 2.86, 0.24, 0.24);
    gg.fillStyle = ink(C.safetyGreen); D.ell(gg, 0, 2.34, 0.24, 0.24);
  }, { w: 1.1, h: 3.9, name: 'trafficSignal' });
}

export function xrTotem() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.xrSlate); D.rect(gg, -0.68, 0, 1.36, 2.65, 0.22);
    gg.fillStyle = ink(C.stoneWhite); D.rect(gg, -0.5, 1.35, 1.0, 0.85, 0.12);
    gg.fillStyle = ink(C.xrGold); D.rect(gg, -0.36, 1.56, 0.72, 0.36, 0.12);
    gg.fillStyle = ink(C.xrSlateLight, 'print'); D.rect(gg, -0.42, 0.55, 0.84, 0.14, 0.05); D.rect(gg, -0.42, 0.84, 0.62, 0.14, 0.05);
  }, { w: 1.55, h: 2.8, name: 'xrTotem' });
}

export function campusLamp() {
  return [
    P2.fromDrawing((gg) => {
      D.rect(gg, -0.28, 0, 0.56, 0.2, 0.06); D.rect(gg, -0.1, 0.16, 0.2, 2.45);
      D.rect(gg, -0.3, 2.45, 0.6, 0.64, 0.08); D.poly(gg, [[-0.4, 3.04], [0, 3.36], [0.4, 3.04]]);
    }, { w: 0.9, h: 3.45, name: 'campusLamp' }),
    (P) => {
      const { box } = P;
      P.gradient('#535c64', '#373e44', 0.5); P.felt(0.3);
      P.layer((lg) => { lg.fillStyle = C.window; lg.fillRect(box.x0 + box.w * 0.24, box.y0 + box.h * 0.72, box.w * 0.52, box.h * 0.16); }, C.window, { depth: 0.45 });
      P.glow((gc) => gc.fillRect(box.x0 + box.w * 0.24, box.y0 + box.h * 0.72, box.w * 0.52, box.h * 0.16));
      P.innerShade(C.ink, { alpha: 0.35, blurPx: 4 });
    },
  ];
}

export function campusBench() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.postWalnut); D.rect(gg, -1.05, 0, 0.26, 1.18, 0.06); D.rect(gg, 0.79, 0, 0.26, 1.18, 0.06);
    gg.fillStyle = ink(C.wood); D.rect(gg, -1.25, 0.44, 2.5, 0.28, 0.07); D.rect(gg, -1.22, 0.82, 2.44, 0.42, 0.08);
  }, { w: 2.65, h: 1.35, name: 'campusBench' });
}

export function bookLectern() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.postWalnut); D.rect(gg, -0.45, 0, 0.9, 0.22, 0.05); D.rect(gg, -0.18, 0.18, 0.36, 1.1, 0.05);
    gg.fillStyle = ink(C.awardCrimson); D.poly(gg, [[-0.85, 1.15], [0, 1.05], [0.85, 1.15], [0.78, 1.85], [0, 1.72], [-0.78, 1.85]]);
    gg.fillStyle = ink(C.skyCloud);
    D.poly(gg, [[-0.72, 1.24], [-0.05, 1.16], [-0.05, 1.76], [-0.66, 1.82]]);
    D.poly(gg, [[0.05, 1.16], [0.72, 1.24], [0.66, 1.82], [0.05, 1.76]]);
  }, { w: 1.85, h: 1.98, name: 'bookLectern' });
}

export function postBox() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.postWalnut); D.rect(gg, -0.16, 0, 0.32, 0.9, 0.05);
    gg.fillStyle = ink(C.postTeal); D.rect(gg, -0.52, 0.78, 1.04, 1.28, 0.22);
    gg.fillStyle = ink(C.awardGold); D.rect(gg, -0.34, 1.54, 0.68, 0.14, 0.05);
    gg.fillStyle = ink(C.skyCloud, 'print'); D.rect(gg, -0.32, 1.02, 0.64, 0.34, 0.06);
  }, { w: 1.2, h: 2.18, name: 'postBox' });
}

export function directionalSign() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.postWalnut); D.rect(gg, -0.14, 0, 0.28, 2.55, 0.06);
    gg.fillStyle = ink(C.stoneWhite); D.poly(gg, [[-0.85, 1.88], [0.78, 1.88], [1.08, 2.14], [0.78, 2.4], [-0.85, 2.4]]);
    gg.fillStyle = ink(C.xrSlate); D.poly(gg, [[-1.02, 1.48], [-0.72, 1.22], [0.82, 1.22], [0.82, 1.74], [-0.72, 1.74]]);
  }, { w: 2.3, h: 2.65, name: 'directionalSign' });
}

export function safetyCone() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.safetyAmber); D.rect(gg, -0.48, 0, 0.96, 0.2, 0.06);
    D.poly(gg, [[-0.36, 0.16], [0.36, 0.16], [0.12, 1.15], [-0.12, 1.15]]);
    gg.fillStyle = ink(C.skyCloud); D.poly(gg, [[-0.26, 0.48], [0.26, 0.48], [0.2, 0.72], [-0.2, 0.72]]);
  }, { w: 1.05, h: 1.25, name: 'safetyCone' });
}

export function xrBeaconMast() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.xrSlate); D.rect(gg, -0.22, 0, 0.44, 1.75, 0.08);
    gg.fillStyle = ink(C.xrGold); D.ell(gg, 0, 2.05, 0.56, 0.56);
    gg.fillStyle = ink(C.skyCloud); D.ell(gg, 0, 2.05, 0.28, 0.28);
  }, { w: 1.3, h: 2.75, name: 'xrBeacon' });
}
