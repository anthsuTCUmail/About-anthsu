// Bespoke procedural papercraft pieces for Prof. Chun-Chia Hsu's Academic Pop-up Campus
// Palette derived from Hualien mountain-sea daylight, Tzu Chi academic warmth, XR ocean-slate, and safety amber.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold, layeredCard, extrudedLayerStack } from 'papercraft/lib/paperkit-3d.js';

export const C = {
  // Ground & leading line (pale & muted so standing pieces carry the colour)
  ground: '#dbd5c5',
  washSage: '#cbd2bd',
  washSand: '#e4dcc9',
  plaza: '#e9e1cc',
  asphalt: '#9a9a92',
  asphaltEdge: '#83837b',
  laneCream: '#f3ebd8',
  bikeLane: '#c98842',

  // Lead architectural families
  wallCream: '#efe4cd',
  wallWarm: '#e6d8bc',
  terracotta: '#b6583e',
  terracottaDark: '#8c422e',
  xrSlate: '#38647d',
  xrSlateLight: '#528099',
  xrGold: '#e3b254',
  safetyAmber: '#c77c38',
  safetyRed: '#c44b38',
  safetyGreen: '#4a8760',
  medTeal: '#3b7c73',
  medTealLight: '#5c9a90',
  awardGold: '#ca9336',
  awardCrimson: '#964938',
  postWalnut: '#7d5b44',
  postSage: '#4f7a72',

  // Foliage & mountain ridges (muted paper greens, cream blossoms — no neon)
  camphorA: '#567a50',
  camphorB: '#6a8a5c',
  camphorC: '#486a4a',
  cypress: '#3d6252',
  shrubA: '#507a5e',
  shrubB: '#7a945e',
  blossom: '#f4ead2',
  coralAccent: '#d47452',
  hillFar: '#7d9684',
  hillMid: '#93aa95',
  hillNear: '#aabca6',
  stone: '#a89f90',
  trunk: '#6e472f',
  wood: '#9e6d43',

  // Ink & light
  ink: '#2d221a',
  window: '#ffd074',
  windowDim: '#8b7350',
};

const D = P2.draw2;

// ---- Shared outline helpers ----------------------------------------------------------------------------------------
export const moundPts = (rnd, w, h, lobes = 7, depth = 0.16) =>
  P2.shape.mound(rnd, { w, h, lobes, depth });

export const ridgePts = (w, h, lean = 0.15) => {
  const p = [[w / 2, 0]];
  for (let i = 1; i < 28; i++) {
    const t = i / 28, x = w / 2 - t * w;
    const k = Math.min(1, Math.abs(x / (w / 2) - lean));
    p.push([x, h * (1 - Math.pow(k, 1.65)) * (0.94 + 0.06 * Math.sin(t * 10 + 0.5))]);
  }
  p.push([-w / 2, 0]);
  return p;
};

// ---- Architectural paint helpers (layered collage prints, never flat fills) ----------------------------------------
function paintStuccoWall(base, { accent = C.terracotta, windows = 2, rows = 1, door = false, doorColor = C.postWalnut, badge = null } = {}) {
  return (P) => {
    const { box, g } = P;
    P.gradient(P2.shade(base, 0.08), P2.shade(base, -0.1), 0.5);
    P.felt(0.42);
    P.marks('brick', { color: P2.shade(base, -0.22), alpha: 0.25, size: 0.09, width: 1 });
    // Base stone plinth strip
    const plinthH = box.h * 0.14;
    P.layer((lg) => {
      lg.fillStyle = P2.shade(C.stone, -0.04);
      lg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, plinthH);
    }, C.stone, { depth: 0.7, shadow: 0.8, lip: 0.9 });
    // Decorative frieze band under eaves
    P.layer((lg) => {
      lg.fillStyle = accent;
      lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.11, box.w + 0.2, box.h * 0.08);
    }, accent, { depth: 0.65, shadow: 0.9, lip: 0.7 });

    // Glowing framed windows
    const glowRects = [];
    const padX = box.w * 0.13;
    const winW = Math.min(box.w * 0.17, (box.w - padX * 2) / Math.max(1, windows) * 0.56);
    const winH = rows === 2 ? box.h * 0.2 : box.h * 0.3;
    const rowYs = rows === 2 ? [box.y0 + box.h * 0.24, box.y0 + box.h * 0.56] : [box.y0 + box.h * 0.38];

    P.layer((lg) => {
      for (let r = 0; r < rowYs.length; r++) {
        const wy = rowYs[r];
        for (let i = 0; i < windows; i++) {
          const cx = windows === 1 ? box.x0 + box.w * 0.5 : box.x0 + padX + (box.w - padX * 2) * (i / (windows - 1));
          if (door && r === 0 && Math.abs(cx - (box.x0 + box.w * 0.5)) < box.w * 0.18) continue;
          if (badge && r === rowYs.length - 1 && Math.abs(cx - (box.x0 + box.w * 0.5)) < box.w * 0.18) continue;
          const x = cx - winW / 2;
          // Frame
          lg.fillStyle = C.ink;
          lg.fillRect(x - 0.07, wy - 0.07, winW + 0.14, winH + 0.14);
          // Sill
          lg.fillStyle = P2.shade(base, 0.14);
          lg.fillRect(x - 0.12, wy - 0.13, winW + 0.24, 0.09);
          // Pane
          lg.fillStyle = C.window;
          lg.fillRect(x, wy, winW, winH);
          // Mullions
          lg.fillStyle = P2.shade(C.ink, 0.15);
          lg.fillRect(x + winW * 0.47, wy, winW * 0.06, winH);
          lg.fillRect(x, wy + winH * 0.47, winW, winH * 0.06);
          glowRects.push([x, wy, winW, winH]);
        }
      }
    }, C.window, { depth: 0.6, shadow: 0.7, lip: 0.7 });

    if (door) {
      const dw = box.w * 0.2, dh = box.h * (rows === 2 ? 0.34 : 0.44);
      const dx = box.x0 + box.w * 0.5 - dw / 2, dy = box.y0;
      P.layer((lg) => {
        lg.fillStyle = P2.shade(accent, -0.15);
        lg.beginPath();
        lg.moveTo(dx - 0.09, dy);
        lg.lineTo(dx - 0.09, dy + dh * 0.7);
        lg.arc(dx + dw / 2, dy + dh * 0.7, dw / 2 + 0.09, Math.PI, 0, true);
        lg.lineTo(dx + dw + 0.09, dy);
        lg.closePath();
        lg.fill();
      }, accent, { depth: 0.85, shadow: 1, lip: 0.8 });
      P.layer((lg) => {
        lg.fillStyle = doorColor;
        lg.beginPath();
        lg.moveTo(dx, dy);
        lg.lineTo(dx, dy + dh * 0.68);
        lg.arc(dx + dw / 2, dy + dh * 0.68, dw / 2, Math.PI, 0, true);
        lg.lineTo(dx + dw, dy);
        lg.closePath();
        lg.fill();
        lg.fillStyle = C.awardGold;
        lg.beginPath();
        lg.arc(dx + dw * 0.76, dy + dh * 0.4, dw * 0.07, 0, Math.PI * 2);
        lg.fill();
      }, doorColor, { depth: 0.5, shadow: 0.7, lip: 0.5 });
    }

    if (badge) badge(P, glowRects);

    if (glowRects.length) {
      P.glow((gc) => {
        for (const [x, y, w, h] of glowRects) gc.fillRect(x, y, w, h);
      });
    }
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 });
  };
}

function paintRoofTiles(base, rows = 6) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(base, 0.14), P2.shade(base, -0.16), 0.55);
    P.felt(0.4);
    P2.scallopTiles(P, box, { color: base, rows });
    P.innerShade(P2.shade(base, -0.55), { alpha: 0.35, blurPx: 8 });
  };
}

function paintTechRoof(base, accent = C.xrGold) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(base, 0.1), P2.shade(base, -0.12), 0.45);
    P.felt(0.35);
    P.marks('panel', { color: P2.shade(base, -0.35), alpha: 0.45, size: 0.14, light: P2.rgba(C.laneCream, 0.45) });
    P.layer((lg) => {
      lg.fillStyle = accent;
      lg.fillRect(box.x0 + box.w * 0.12, box.y0 + box.h * 0.12, box.w * 0.76, box.h * 0.07);
      lg.fillRect(box.x0 + box.w * 0.12, box.y1 - box.h * 0.19, box.w * 0.76, box.h * 0.07);
    }, accent, { depth: 0.5, shadow: 0.6, lip: 0.8 });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 7 });
  };
}

// ---- 6 Landmark Buildings ------------------------------------------------------------------------------------------

// 1. Main Academic Hall (Digital Media Hall - About Me)
export function buildMainHall({ paper, print, seed = 201 }) {
  const w = 6.2, d = 4.4, wallH = 3.9, roofH = 2.4;
  const frontPaint = paintStuccoWall(C.wallCream, {
    accent: C.terracotta,
    windows: 3,
    rows: 2,
    door: true,
    doorColor: C.postWalnut,
    badge: (P, glowRects) => {
      // Clock / medallion emblem over entrance
      const cx = P.box.x0 + P.box.w * 0.5, cy = P.box.y0 + P.box.h * 0.74, r = P.box.w * 0.085;
      P.layer((lg) => {
        lg.fillStyle = C.awardGold;
        lg.beginPath(); lg.arc(cx, cy, r * 1.18, 0, Math.PI * 2); lg.fill();
        lg.fillStyle = C.laneCream;
        lg.beginPath(); lg.arc(cx, cy, r * 0.86, 0, Math.PI * 2); lg.fill();
        lg.strokeStyle = C.ink; lg.lineWidth = r * 0.18; lg.lineCap = 'round';
        lg.beginPath(); lg.moveTo(cx, cy); lg.lineTo(cx, cy + r * 0.55); lg.moveTo(cx, cy); lg.lineTo(cx + r * 0.42, cy - r * 0.1); lg.stroke();
      }, C.awardGold, { depth: 0.75, shadow: 0.9, lip: 0.9 });
      glowRects.push([cx - r * 0.5, cy - r * 0.5, r, r]);
    },
  });
  const gablePaint = paintStuccoWall(C.wallWarm, { accent: C.terracotta, windows: 2, rows: 1 });
  const node = boxFold({
    w, d, wallH, roofH, overhang: 0.28, paper, seed, print,
    paints: { front: frontPaint, gable: gablePaint, roof: paintRoofTiles(C.terracotta, 6) },
  });
  return { node, height: wallH + roofH, solid: 3.6 };
}

// 2. XR & Volumetric Studio (Expertise & Teaching)
export function buildXRStudio({ paper, print, seed = 211 }) {
  const fp = [[-2.7, 0], [2.7, 0], [2.7, -4.0], [-2.7, -4.0]];
  const h = 3.7;
  const paintXRWall = (withVisor) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.xrSlate, 0.12), P2.shade(C.xrSlate, -0.14), 0.5);
    P.felt(0.38);
    P.marks('panel', { color: P2.shade(C.xrSlate, -0.38), alpha: 0.5, size: 0.14, light: P2.rgba(C.laneCream, 0.35) });
    P.marks('rivet', { color: P2.shade(C.xrSlate, -0.45), alpha: 0.45, size: 0.08, light: P2.rgba(C.xrGold, 0.65) });
    const glows = [];
    // Cream horizontal architectural band
    P.layer((lg) => {
      lg.fillStyle = C.wallCream;
      lg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.16);
      lg.fillStyle = C.xrGold;
      lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.14, box.w + 0.2, box.h * 0.08);
    }, C.xrGold, { depth: 0.65, shadow: 0.8, lip: 0.8 });

    if (withVisor) {
      // Stylized XR Headset panoramic window emblem
      const vw = box.w * 0.58, vh = box.h * 0.32, vx = box.x0 + (box.w - vw) / 2, vy = box.y0 + box.h * 0.44;
      P.layer((lg) => {
        lg.fillStyle = C.laneCream;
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
    P.glow((gc) => { for (const [x, y, w, h2] of glows) gc.fillRect(x, y, w, h2); });
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 8 });
  };

  const node = prismFold(fp, {
    h, roof: 'flat', paper, seed, print, center: true,
    paints: { wall: [paintXRWall(true), paintXRWall(false)], roof: paintTechRoof(P2.shade(C.xrSlate, 0.14), C.xrGold) },
  });
  return { node, height: h, solid: 3.2 };
}

// 3. Traffic Safety Simulator Bay (L-shaped prism - Projects & Mobility Research)
export function buildTrafficLab({ paper, print, seed = 221 }) {
  const fp = [[-3.1, 0], [3.1, 0], [3.1, -2.5], [0.4, -2.5], [0.4, -4.8], [-3.1, -4.8]];
  const h = 3.3;
  const paintBayWall = (isFront) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.wallWarm, 0.08), P2.shade(C.wallWarm, -0.1), 0.5);
    P.felt(0.4);
    P.marks('brick', { color: P2.shade(C.wallWarm, -0.25), alpha: 0.25, size: 0.09 });
    // Safety amber & charcoal hazard stripe along base
    P.layer((lg) => {
      lg.fillStyle = C.safetyAmber;
      lg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.2);
      lg.fillStyle = C.ink;
      const step = 0.55;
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
      // Wide simulator garage roller bay + glowing control window
      const bw = box.w * 0.42, bh = box.h * 0.52, bx = box.x0 + box.w * 0.1, by = box.y0 + box.h * 0.2;
      P.layer((lg) => {
        lg.fillStyle = C.xrSlate;
        lg.fillRect(bx - 0.08, by, bw + 0.16, bh + 0.08);
        lg.fillStyle = '#4f626e';
        lg.fillRect(bx, by, bw, bh);
        lg.fillStyle = P2.rgba(C.laneCream, 0.35);
        for (let k = 1; k < 5; k++) lg.fillRect(bx + 0.08, by + bh * k / 5, bw - 0.16, 0.05);
      }, C.xrSlate, { depth: 0.75, shadow: 0.85, lip: 0.8 });

      const wx = box.x0 + box.w * 0.62, wy = box.y0 + box.h * 0.36, ww = box.w * 0.28, wh = box.h * 0.34;
      P.layer((lg) => {
        lg.fillStyle = C.ink; lg.fillRect(wx - 0.06, wy - 0.06, ww + 0.12, wh + 0.12);
        lg.fillStyle = C.window; lg.fillRect(wx, wy, ww, wh);
      }, C.window, { depth: 0.65, shadow: 0.7, lip: 0.8 });
      glows.push([wx, wy, ww, wh]);
    } else {
      const ww = Math.min(box.w * 0.45, 1.3), wh = box.h * 0.3;
      const wx = box.x0 + (box.w - ww) / 2, wy = box.y0 + box.h * 0.42;
      P.layer((lg) => {
        lg.fillStyle = C.ink; lg.fillRect(wx - 0.06, wy - 0.06, ww + 0.12, wh + 0.12);
        lg.fillStyle = C.window; lg.fillRect(wx, wy, ww, wh);
      }, C.window, { depth: 0.6, shadow: 0.7, lip: 0.7 });
      glows.push([wx, wy, ww, wh]);
    }
    P.glow((gc) => { for (const [x, y, w, h2] of glows) gc.fillRect(x, y, w, h2); });
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 });
  };

  const node = prismFold(fp, {
    h, roof: 'flat', paper, seed, print, center: true,
    paints: { wall: [paintBayWall(true), paintBayWall(false)], roof: paintTechRoof(C.safetyAmber, C.laneCream) },
  });
  return { node, height: h, solid: 3.4 };
}

// 4. Medical Digital Humanities & ECMO Pavilion (boxFold in clinical sage-teal)
export function buildMedicalPavilion({ paper, print, seed = 231 }) {
  const w = 5.4, d = 4.0, wallH = 3.5, roofH = 2.2;
  const frontPaint = paintStuccoWall(C.wallCream, {
    accent: C.medTeal,
    windows: 2,
    rows: 1,
    door: true,
    doorColor: C.medTeal,
    badge: (P) => {
      // Clinical cross + warm gold medallion above entrance
      const cx = P.box.x0 + P.box.w * 0.5, cy = P.box.y0 + P.box.h * 0.68, r = P.box.w * 0.095;
      P.layer((lg) => {
        lg.fillStyle = C.medTeal;
        lg.beginPath(); lg.arc(cx, cy, r * 1.15, 0, Math.PI * 2); lg.fill();
        lg.fillStyle = C.laneCream;
        lg.fillRect(cx - r * 0.24, cy - r * 0.72, r * 0.48, r * 1.44);
        lg.fillRect(cx - r * 0.72, cy - r * 0.24, r * 1.44, r * 0.48);
      }, C.medTeal, { depth: 0.8, shadow: 0.9, lip: 0.9 });
    },
  });
  const gablePaint = paintStuccoWall(C.wallWarm, { accent: C.medTeal, windows: 2, rows: 1 });
  const node = boxFold({
    w, d, wallH, roofH, overhang: 0.25, paper, seed, print,
    paints: { front: frontPaint, gable: gablePaint, roof: paintRoofTiles(C.medTeal, 5) },
  });
  return { node, height: wallH + roofH, solid: 3.3 };
}

// 5. National Innovation Honor Pavilion (Hexagonal prism + stepped trophy monument)
export function buildHonorPavilion({ paper, print, seed = 241 }) {
  const r = 2.6, h = 3.1, roofH = 2.3;
  const hex = Array.from({ length: 6 }, (_, k) => [r * Math.cos(2 * Math.PI * k / 6), r * Math.sin(2 * Math.PI * k / 6)]);
  const paintWall = (alt) => (P) => {
    const { box } = P;
    const base = alt ? C.wallWarm : C.wallCream;
    P.gradient(P2.shade(base, 0.08), P2.shade(base, -0.1), 0.5);
    P.felt(0.4);
    P.layer((lg) => {
      lg.fillStyle = C.awardCrimson;
      lg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.16);
      lg.fillStyle = C.awardGold;
      lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.16, box.w + 0.2, box.h * 0.11);
      // Tall ceremonial arch window
      const aw = box.w * 0.44, ah = box.h * 0.54, ax = box.x0 + (box.w - aw) / 2, ay = box.y0 + box.h * 0.22;
      lg.fillStyle = C.ink;
      lg.beginPath(); lg.moveTo(ax - 0.06, ay); lg.lineTo(ax - 0.06, ay + ah * 0.65);
      lg.arc(ax + aw / 2, ay + ah * 0.65, aw / 2 + 0.06, Math.PI, 0, true);
      lg.lineTo(ax + aw + 0.06, ay); lg.closePath(); lg.fill();
      lg.fillStyle = C.window;
      lg.beginPath(); lg.moveTo(ax, ay + 0.04); lg.lineTo(ax, ay + ah * 0.65);
      lg.arc(ax + aw / 2, ay + ah * 0.65, aw / 2, Math.PI, 0, true);
      lg.lineTo(ax + aw, ay + 0.04); lg.closePath(); lg.fill();
    }, C.awardGold, { depth: 0.7, shadow: 0.8, lip: 0.85 });
    P.glow((gc) => {
      const aw = box.w * 0.44, ah = box.h * 0.54, ax = box.x0 + (box.w - aw) / 2, ay = box.y0 + box.h * 0.22;
      gc.fillRect(ax + 0.04, ay + 0.08, aw - 0.08, ah * 0.75);
    });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 7 });
  };

  const node = prismFold(hex, {
    h, roof: 'pyramid', roofH, paper, seed, print, center: true,
    paints: { wall: [paintWall(false), paintWall(true)], roof: paintRoofTiles(C.awardGold, 5) },
  });
  return { node, height: h + roofH, solid: 2.9 };
}

// Stepped relief National Innovation Award Star-Crest Monument (extrudedLayerStack)
export function buildAwardTrophy({ paper, seed = 249 }) {
  const starPts = [];
  const spikes = 8;
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 === 0 ? 1.0 : 0.58;
    starPts.push([Math.cos(a) * rad, Math.sin(a) * rad + 1.35]);
  }
  const star = extrudedLayerStack(starPts, {
    paper, seed,
    layers: [
      { depth: 0.14, color: C.awardCrimson, z: -0.14 },
      { depth: 0.14, color: C.awardGold, z: 0.02 },
      { depth: 0.1, color: C.laneCream, z: 0.17 },
    ],
  });
  // Plinth base card underneath
  const plinthPts = [[-0.85, 0], [0.85, 0], [0.7, 0.7], [-0.7, 0.7]];
  const plinth = makeCard(plinthPts, {
    paper, seed: seed + 1, thickness: 0.12, edgeWidth: 0.06, pxPerUnit: 48,
    paint: (P) => {
      P.gradient(P2.shade(C.postWalnut, 0.12), P2.shade(C.postWalnut, -0.16), 0.5);
      P.felt(0.4);
      P.layer((lg) => {
        lg.fillStyle = C.awardGold;
        lg.fillRect(-0.55, 0.22, 1.1, 0.24);
      }, C.awardGold, { depth: 0.5 });
      P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
    },
  });
  const g = new THREE.Group();
  g.add(plinth, star);
  return { node: g, height: 2.5 };
}

// 6. Campus Post & Info Kiosk (Contact & Privacy)
export function buildPostKiosk({ paper, print, seed = 251 }) {
  const fp = [[-1.9, 0], [1.9, 0], [1.9, -2.5], [-1.9, -2.5]];
  const h = 2.9, roofH = 1.6;
  const paintWall = (isFront) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.wallCream, 0.08), P2.shade(C.wallCream, -0.1), 0.5);
    P.felt(0.4);
    P.layer((lg) => {
      lg.fillStyle = C.postWalnut;
      lg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.26);
      lg.fillStyle = C.postSage;
      lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.16, box.w + 0.2, box.h * 0.16);
      // Striped paper awning band
      lg.fillStyle = C.laneCream;
      for (let x = box.x0; x < box.x1; x += 0.55) lg.fillRect(x, box.y1 - box.h * 0.16, 0.25, box.h * 0.16);
    }, C.postSage, { depth: 0.65, shadow: 0.8, lip: 0.75 });
    if (isFront) {
      const wx = box.x0 + box.w * 0.2, wy = box.y0 + box.h * 0.34, ww = box.w * 0.6, wh = box.h * 0.4;
      P.layer((lg) => {
        lg.fillStyle = C.ink; lg.fillRect(wx - 0.07, wy - 0.07, ww + 0.14, wh + 0.14);
        lg.fillStyle = C.window; lg.fillRect(wx, wy, ww, wh);
        // Envelope / letter emblem printed on counter
        lg.fillStyle = C.laneCream; lg.fillRect(wx + ww * 0.22, wy + wh * 0.22, ww * 0.56, wh * 0.48);
        lg.strokeStyle = C.postWalnut; lg.lineWidth = 0.08;
        lg.beginPath(); lg.moveTo(wx + ww * 0.22, wy + wh * 0.7); lg.lineTo(wx + ww * 0.5, wy + wh * 0.42); lg.lineTo(wx + ww * 0.78, wy + wh * 0.7); lg.stroke();
      }, C.window, { depth: 0.6, shadow: 0.7, lip: 0.7 });
      P.glow((gc) => gc.fillRect(wx, wy, ww, wh));
    }
    P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
  };

  const node = prismFold(fp, {
    h, roof: 'pyramid', roofH, paper, seed, print, center: true,
    paints: { wall: [paintWall(true), paintWall(false)], roof: paintRoofTiles(C.postSage, 4) },
  });
  return { node, height: h + roofH, solid: 2.3 };
}

// ---- Natural & Campus Props (Chunky Silhouettes + Layered Collage Prints) ------------------------------------------

export function camphorTree(rnd) {
  const h = 6.6 + rnd() * 2.2;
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
  const accentA = C.blossom;
  const accentB = P2.shade(baseLeaf, -0.25);
  const hasBlossom = rnd() < 0.45;

  const paint = (P) => {
    const { box, r } = P;
    const trunkTop = box.y0 + box.h * 0.28;
    // Crown base gradient + quiet paper fibre
    P.gradient(P2.shade(baseLeaf, 0.14), P2.shade(baseLeaf, -0.15), 0.45);
    P.felt(0.45);
    // Fat tapered trunk + branches reaching into crown
    P.layer((lg) => {
      lg.fillStyle = C.trunk;
      const tw = box.w * 0.16;
      lg.beginPath();
      lg.moveTo(-tw * 0.65, box.y0 - 0.1);
      lg.lineTo(tw * 0.65, box.y0 - 0.1);
      lg.lineTo(tw * 0.42, trunkTop + box.h * 0.18);
      lg.lineTo(-tw * 0.42, trunkTop + box.h * 0.18);
      lg.closePath(); lg.fill();
      for (const [ang, len] of [[-0.65, 0.28], [0.55, 0.26], [-0.15, 0.3]]) {
        const bx = Math.sin(ang) * box.w * len, by = trunkTop + box.h * 0.14 + Math.cos(ang) * box.h * len;
        P2.fillLimb(lg, 0, trunkTop + box.h * 0.08, bx * 0.5, trunkTop + box.h * 0.2, bx, by, tw * 0.45, tw * 0.14);
      }
    }, C.trunk, { depth: 0.8, shadow: 0.9, lip: 0.7 });

    // Countable bold almond leaves (18-24 leaves, ~1/7 of crown width)
    P.layer((lg) => {
      const n = 18 + Math.floor(r() * 6);
      const leafL = box.w * 0.16;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + (r() - 0.5) * 0.35;
        const rad = (0.15 + Math.sqrt(r()) * 0.76);
        const lx = Math.cos(a) * box.w * 0.42 * rad;
        const ly = box.y0 + box.h * 0.6 + Math.sin(a) * box.h * 0.32 * rad;
        lg.fillStyle = i % 5 === 0 ? accentA : i % 3 === 0 ? accentB : P2.shade(baseLeaf, 0.18);
        P2.fillLeaf(lg, lx, ly, leafL * (0.8 + r() * 0.35), a + (r() - 0.5) * 0.7, 0.42);
      }
    }, baseLeaf, { depth: 0.65, shadow: 0.75, lip: 0.9 });

    if (hasBlossom) {
      P.layer((lg) => {
        for (let i = 0; i < 6; i++) {
          const bx = (r() - 0.5) * box.w * 0.62, by = box.y0 + box.h * (0.45 + r() * 0.36);
          lg.fillStyle = C.coralAccent;
          lg.beginPath(); lg.arc(bx, by, box.w * 0.045, 0, Math.PI * 2); lg.fill();
          lg.fillStyle = C.blossom;
          lg.beginPath(); lg.arc(bx - box.w * 0.015, by + box.w * 0.015, box.w * 0.022, 0, Math.PI * 2); lg.fill();
        }
      }, C.coralAccent, { depth: 0.5, shadow: 0.6, lip: 0.8 });
    }
    P.innerShade(C.ink, { alpha: 0.32, blurPx: 9 });
  };
  return [outline, paint];
}

export function coastalCypress(rnd) {
  const h = 7.4 + rnd() * 2.4;
  const w = h * 0.54;
  const outline = P2.roughen(
    P2.fromDrawing((gg) => {
      D.rect(gg, -w * 0.12, 0, w * 0.24, h * 0.25);
      for (let t = 0; t < 4; t++) {
        const y0 = h * (0.16 + t * 0.19);
        const tw = w * (1 - t * 0.18);
        const th = h * 0.29;
        D.poly(gg, [[-tw / 2, y0], [tw / 2, y0], [0, y0 + th]]);
        D.ell(gg, 0, y0 + th * 0.25, tw * 0.46, th * 0.28);
      }
    }, { w: w * 1.05, h: h * 1.02, name: 'cypress' }),
    rnd,
  );
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(C.cypress, 0.12), P2.shade(C.cypress, -0.18), 0.5);
    P.felt(0.45);
    // Trunk base
    P.layer((lg) => {
      lg.fillStyle = C.trunk;
      lg.fillRect(-box.w * 0.11, box.y0 - 0.1, box.w * 0.22, box.h * 0.22);
    }, C.trunk, { depth: 0.6 });
    // Stepped scalloped conifer tiers (each lighter toward the top)
    for (let t = 0; t < 4; t++) {
      const y = box.y0 + box.h * (0.18 + t * 0.19);
      const tw = box.w * (0.96 - t * 0.18);
      const col = P2.shade(C.cypress, -0.06 + t * 0.08);
      P.layer((lg) => {
        lg.fillStyle = col;
        lg.beginPath();
        lg.moveTo(-tw / 2, y);
        lg.lineTo(0, y + box.h * 0.24);
        lg.lineTo(tw / 2, y);
        lg.closePath(); lg.fill();
      }, col, { depth: 0.75, rim: 0.6, shadow: 0.9, lip: 0.9 });
    }
    P.innerShade(C.ink, { alpha: 0.34, blurPx: 9 });
  };
  return [outline, paint];
}

export function floweringShrubNode(rnd, cardOpts) {
  const w = 4.6 + rnd() * 1.8;
  const col = rnd() < 0.55 ? C.shrubA : C.shrubB;
  const inner = P2.mix(col, C.blossom, 0.36);
  const paintBack = (P) => {
    P.gradient(P2.shade(col, 0.08), P2.shade(col, -0.18), 0.5);
    P.felt(0.45);
    P.marks('leaf', { color: P2.shade(col, -0.32), alpha: 0.55, size: 0.14 });
    P.innerShade(C.ink, { alpha: 0.32, blurPx: 8 });
  };
  const paintFront = (P) => {
    const { box, r } = P;
    P.gradient(P2.shade(inner, 0.1), P2.shade(inner, -0.14), 0.5);
    P.felt(0.4);
    P.layer((lg) => {
      for (let i = 0; i < 9; i++) {
        const fx = box.x0 + box.w * (0.14 + r() * 0.72), fy = box.y0 + box.h * (0.28 + r() * 0.5);
        lg.fillStyle = i % 3 === 0 ? C.coralAccent : C.blossom;
        lg.beginPath(); lg.arc(fx, fy, box.w * 0.05, 0, Math.PI * 2); lg.fill();
      }
    }, C.blossom, { depth: 0.5, shadow: 0.7, lip: 0.85 });
    P.innerShade(C.ink, { alpha: 0.26, blurPx: 6 });
  };
  const node = layeredCard([
    { pts: P2.roughen(moundPts(rnd, w, w * 0.44, 6, 0.18), rnd), paint: paintBack },
    { pts: P2.roughen(moundPts(rnd, w * 0.74, w * 0.31, 5, 0.14), rnd), paint: paintFront, z: 0.36 },
  ], cardOpts);
  return { node, height: w * 0.44 };
}

export function grassTuft(rnd) {
  const w = 2.8 + rnd() * 0.9, h = 1.6 + rnd() * 0.6;
  const col = rnd() < 0.5 ? C.shrubB : C.camphorB;
  return [
    moundPts(rnd, w, h, 7, 0.34),
    (P) => {
      P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.14), 0.5);
      P.felt(0.4);
      P.marks('tick', { color: P2.shade(col, -0.35), alpha: 0.45, size: 0.12 });
      P.innerShade(C.ink, { alpha: 0.25, blurPx: 5 });
    },
  ];
}

export function flowerBed(rnd) {
  const w = 4.6 + rnd() * 1.2, h = 1.7 + rnd() * 0.4;
  return [
    P2.roughen(moundPts(rnd, w, h, 9, 0.22), rnd),
    (P) => {
      const { box, r } = P;
      P.gradient(P2.shade(C.camphorB, 0.1), P2.shade(C.camphorA, -0.12), 0.5);
      P.felt(0.4);
      P.layer((lg) => {
        for (let i = 0; i < 12; i++) {
          const x = box.x0 + box.w * (0.1 + r() * 0.8), y = box.y0 + box.h * (0.3 + r() * 0.52);
          lg.fillStyle = i % 3 === 0 ? C.coralAccent : i % 3 === 1 ? C.awardGold : C.blossom;
          lg.beginPath(); lg.arc(x, y, box.h * 0.13, 0, Math.PI * 2); lg.fill();
        }
      }, C.blossom, { depth: 0.5, shadow: 0.6, lip: 0.8 });
      P.innerShade(C.ink, { alpha: 0.25, blurPx: 5 });
    },
  ];
}

export function coastalRock(rnd) {
  const w = 3.2 + rnd() * 1.4, h = w * 0.52;
  const col = P2.shade(C.stone, (rnd() - 0.5) * 0.1);
  return [
    P2.roughen(moundPts(rnd, w, h, 4, 0.12), rnd),
    (P) => {
      const { box } = P;
      P.gradient(P2.shade(col, 0.14), P2.shade(col, -0.14), 0.5);
      P.felt(0.45);
      P.layer((lg) => {
        lg.fillStyle = P2.shade(col, -0.22);
        lg.beginPath();
        lg.moveTo(box.x0 + box.w * 0.52, box.y1);
        lg.lineTo(box.x1 + 0.1, box.y0);
        lg.lineTo(box.x0 + box.w * 0.42, box.y0);
        lg.closePath(); lg.fill();
      }, P2.shade(col, -0.22), { depth: 0.6, lip: 0.7 });
      P.marks('dot', { color: P2.shade(col, -0.45), alpha: 0.35, size: 0.06 });
      P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
    },
  ];
}

// Traffic Safety Props: Mini Car, Scooter, Bicycle, Traffic Signal, Safety Cone
export function miniCar(bodyColor = C.safetyAmber) {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(bodyColor);
    D.rect(gg, -1.45, 0.32, 2.9, 0.74, 0.22);
    D.poly(gg, [[-0.88, 1.02], [-0.52, 1.56], [0.58, 1.56], [0.95, 1.02]]);
    gg.fillStyle = ink(C.laneCream);
    D.rect(gg, -0.58, 1.08, 0.5, 0.38, 0.08);
    D.rect(gg, 0.06, 1.08, 0.58, 0.38, 0.08);
    gg.fillStyle = ink(C.window, 'print');
    D.rect(gg, 1.24, 0.62, 0.18, 0.2, 0.05);
    gg.fillStyle = ink(C.ink);
    D.ell(gg, -0.82, 0.32, 0.34, 0.34);
    D.ell(gg, 0.84, 0.32, 0.34, 0.34);
    gg.fillStyle = ink(C.laneCream, 'print');
    D.ell(gg, -0.82, 0.32, 0.14, 0.14);
    D.ell(gg, 0.84, 0.32, 0.14, 0.14);
  }, { w: 3.1, h: 1.75, name: 'miniCar' });
}

export function miniScooter(color = C.terracotta) {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(color);
    D.rect(gg, -0.95, 0.34, 1.45, 0.52, 0.18);
    D.rect(gg, 0.28, 0.36, 0.38, 1.05, 0.12);
    gg.fillStyle = ink(C.postWalnut);
    D.rect(gg, -0.78, 0.82, 0.82, 0.2, 0.08);
    gg.fillStyle = ink(C.window);
    D.ell(gg, 0.62, 1.22, 0.18, 0.18);
    gg.fillStyle = ink(C.ink);
    D.ell(gg, -0.62, 0.3, 0.3, 0.3);
    D.ell(gg, 0.62, 0.3, 0.3, 0.3);
    gg.fillStyle = ink(C.laneCream, 'print');
    D.ell(gg, -0.62, 0.3, 0.12, 0.12);
    D.ell(gg, 0.62, 0.3, 0.12, 0.12);
  }, { w: 2.05, h: 1.55, name: 'miniScooter' });
}

export function miniBicycle(color = C.xrSlate) {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.ink);
    D.ell(gg, -0.72, 0.42, 0.42, 0.42);
    D.ell(gg, 0.72, 0.42, 0.42, 0.42);
    gg.fillStyle = ink(C.laneCream, 'print');
    D.ell(gg, -0.72, 0.42, 0.24, 0.24);
    D.ell(gg, 0.72, 0.42, 0.24, 0.24);
    gg.fillStyle = ink(color);
    D.rect(gg, -0.74, 0.38, 1.48, 0.16, 0.07);
    D.rect(gg, -0.35, 0.46, 0.2, 0.68, 0.08);
    D.rect(gg, 0.42, 0.46, 0.2, 0.76, 0.08);
    D.rect(gg, -0.45, 0.94, 1.05, 0.16, 0.07);
    gg.fillStyle = ink(C.safetyAmber);
    D.rect(gg, 0.56, 0.94, 0.42, 0.32, 0.08);
  }, { w: 2.25, h: 1.38, name: 'miniBicycle' });
}

export function trafficSignal() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink('#555b60');
    D.rect(gg, -0.34, 0, 0.68, 0.24, 0.06);
    D.rect(gg, -0.14, 0.18, 0.28, 3.15, 0.08);
    gg.fillStyle = ink(C.ink);
    D.rect(gg, -0.44, 1.95, 0.88, 1.82, 0.18);
    gg.fillStyle = ink(C.safetyRed); D.ell(gg, 0, 3.38, 0.24, 0.24);
    gg.fillStyle = ink(C.window); D.ell(gg, 0, 2.86, 0.24, 0.24);
    gg.fillStyle = ink(C.safetyGreen); D.ell(gg, 0, 2.34, 0.24, 0.24);
  }, { w: 1.1, h: 3.9, name: 'trafficSignal' });
}

export function xrTotem() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.xrSlate);
    D.rect(gg, -0.68, 0, 1.36, 2.65, 0.22);
    gg.fillStyle = ink(C.laneCream);
    D.rect(gg, -0.5, 1.35, 1.0, 0.85, 0.12);
    gg.fillStyle = ink(C.xrGold);
    D.rect(gg, -0.36, 1.56, 0.72, 0.36, 0.12);
    gg.fillStyle = ink(C.xrSlateLight, 'print');
    D.rect(gg, -0.42, 0.55, 0.84, 0.14, 0.05);
    D.rect(gg, -0.42, 0.84, 0.62, 0.14, 0.05);
  }, { w: 1.55, h: 2.8, name: 'xrTotem' });
}

export function campusLamp() {
  return [
    P2.fromDrawing((gg) => {
      D.rect(gg, -0.28, 0, 0.56, 0.2, 0.06);
      D.rect(gg, -0.1, 0.16, 0.2, 2.45);
      D.rect(gg, -0.3, 2.45, 0.6, 0.64, 0.08);
      D.poly(gg, [[-0.4, 3.04], [0, 3.36], [0.4, 3.04]]);
    }, { w: 0.9, h: 3.45, name: 'campusLamp' }),
    (P) => {
      const { box } = P;
      P.gradient('#4f4238', '#342a22', 0.5);
      P.felt(0.3);
      P.layer((lg) => {
        lg.fillStyle = C.window;
        lg.fillRect(box.x0 + box.w * 0.24, box.y0 + box.h * 0.72, box.w * 0.52, box.h * 0.16);
      }, C.window, { depth: 0.45 });
      P.glow((gc) => gc.fillRect(box.x0 + box.w * 0.24, box.y0 + box.h * 0.72, box.w * 0.52, box.h * 0.16));
      P.innerShade(C.ink, { alpha: 0.35, blurPx: 4 });
    },
  ];
}

export function campusBench() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.postWalnut);
    D.rect(gg, -1.05, 0, 0.26, 1.18, 0.06);
    D.rect(gg, 0.79, 0, 0.26, 1.18, 0.06);
    gg.fillStyle = ink(C.wood);
    D.rect(gg, -1.25, 0.44, 2.5, 0.28, 0.07);
    D.rect(gg, -1.22, 0.82, 2.44, 0.42, 0.08);
  }, { w: 2.65, h: 1.35, name: 'campusBench' });
}

export function bookLectern() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.postWalnut);
    D.rect(gg, -0.45, 0, 0.9, 0.22, 0.05);
    D.rect(gg, -0.18, 0.18, 0.36, 1.1, 0.05);
    gg.fillStyle = ink(C.awardCrimson);
    D.poly(gg, [[-0.85, 1.15], [0, 1.05], [0.85, 1.15], [0.78, 1.85], [0, 1.72], [-0.78, 1.85]]);
    gg.fillStyle = ink(C.laneCream);
    D.poly(gg, [[-0.72, 1.24], [-0.05, 1.16], [-0.05, 1.76], [-0.66, 1.82]]);
    D.poly(gg, [[0.05, 1.16], [0.72, 1.24], [0.66, 1.82], [0.05, 1.76]]);
  }, { w: 1.85, h: 1.98, name: 'bookLectern' });
}

export function postBox() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.postWalnut);
    D.rect(gg, -0.16, 0, 0.32, 0.9, 0.05);
    gg.fillStyle = ink(C.postSage);
    D.rect(gg, -0.52, 0.78, 1.04, 1.28, 0.22);
    gg.fillStyle = ink(C.awardGold);
    D.rect(gg, -0.34, 1.54, 0.68, 0.14, 0.05);
    gg.fillStyle = ink(C.laneCream, 'print');
    D.rect(gg, -0.32, 1.02, 0.64, 0.34, 0.06);
  }, { w: 1.2, h: 2.18, name: 'postBox' });
}

export function directionalSign() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.postWalnut);
    D.rect(gg, -0.14, 0, 0.28, 2.55, 0.06);
    gg.fillStyle = ink(C.wallCream);
    D.poly(gg, [[-0.85, 1.88], [0.78, 1.88], [1.08, 2.14], [0.78, 2.4], [-0.85, 2.4]]);
    gg.fillStyle = ink(C.terracotta);
    D.poly(gg, [[-1.02, 1.48], [-0.72, 1.22], [0.82, 1.22], [0.82, 1.74], [-0.72, 1.74]]);
  }, { w: 2.3, h: 2.65, name: 'directionalSign' });
}

export function safetyCone() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.safetyAmber);
    D.rect(gg, -0.48, 0, 0.96, 0.2, 0.06);
    D.poly(gg, [[-0.36, 0.16], [0.36, 0.16], [0.12, 1.15], [-0.12, 1.15]]);
    gg.fillStyle = ink(C.laneCream);
    D.poly(gg, [[-0.26, 0.48], [0.26, 0.48], [0.2, 0.72], [-0.2, 0.72]]);
  }, { w: 1.05, h: 1.25, name: 'safetyCone' });
}

export function xrBeaconMast() {
  return P2.drawnPiece((gg, ink) => {
    gg.fillStyle = ink(C.xrSlate);
    D.rect(gg, -0.22, 0, 0.44, 1.75, 0.08);
    gg.fillStyle = ink(C.xrGold);
    D.ell(gg, 0, 2.05, 0.56, 0.56);
    gg.fillStyle = ink(C.laneCream);
    D.ell(gg, 0, 2.05, 0.28, 0.28);
  }, { w: 1.3, h: 2.75, name: 'xrBeacon' });
}

export function paintMountainSail(col) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.14), 0.55);
    P.felt(0.45);
    P.layer((lg) => {
      lg.fillStyle = P2.rgba(C.laneCream, 0.45);
      lg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.22, box.w + 0.2, box.h * 0.12);
    }, C.laneCream, { depth: 0.55, shadow: 0.5, lip: 0.7 });
    P.marks('tick', { color: P2.shade(col, -0.35), alpha: 0.3, size: 0.08 });
    P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 });
  };
}
