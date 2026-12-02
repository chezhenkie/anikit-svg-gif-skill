'use strict';
// Rebuild of the run-3 ramp clip as a pure simulation: one launch height,
// gravity, a surface restitution at each throat corner and rolling resistance.
// The ball is a rolling sphere (5/7 g). No keyed easing, no authored holds.

const fs = require('fs');
const path = require('path');

// --- scene numbers measured from the extracted base frames -----------------
const W = 480, H = 270;
const S = [[0, 107], [185, 212], [305, 212], [480, 108]]; // selected surface
const R = 14.0;                 // ball radius (stroke 2 gives a 15 px outline)
const FPS = 25;
const G = Number(process.env.G || 900);                  // px/s^2, plausible at 100 px/m
const ROLL = 5 / 7;             // solid sphere rolling without slipping
const E = Number(process.env.E || 0.80);                 // restitution at each corner impact
const MU = Number(process.env.MU || 0.012);               // rolling resistance coefficient
const H0 = 70.3;                // launch height of the contact point above the flat

const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const norm = (v) => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };

// --- centre path: each face offset by R, mitred where the faces meet --------
// A concave corner gives a kink, not an arc: the ball is pivot-free and the
// normal impulse at the kink is where the restitution acts.
const faces = S.slice(0, -1).map((a, i) => {
  const b = S[i + 1];
  const t = norm([b[0] - a[0], b[1] - a[1]]);
  return { a, b, t, n: [t[1], -t[0]] };  // n points into the air (screen y down)
});
const lineHit = (p1, t1, p2, t2) => {
  const den = t1[0] * t2[1] - t1[1] * t2[0];
  const dx = p2[0] - p1[0], dy = p2[1] - p1[1];
  const k = (dx * t2[1] - dy * t2[0]) / den;
  return [p1[0] + t1[0] * k, p1[1] + t1[1] * k];
};
const off = (f, p) => [p[0] + f.n[0] * R, p[1] + f.n[1] * R];
const nodes = [];
nodes.push({ x: off(faces[0], faces[0].a)[0], y: off(faces[0], faces[0].a)[1] });
for (let i = 1; i < faces.length; i++) {
  const p = lineHit(off(faces[i - 1], faces[i - 1].a), faces[i - 1].t, off(faces[i], faces[i].b), faces[i].t);
  nodes.push({ x: p[0], y: p[1] });
}
nodes.push({ x: off(faces[faces.length - 1], faces[faces.length - 1].b)[0], y: off(faces[faces.length - 1], faces[faces.length - 1].b)[1] });
let uu = 0;
nodes[0].u = 0;
for (let i = 1; i < nodes.length; i++) { uu += dist([nodes[i - 1].x, nodes[i - 1].y], [nodes[i].x, nodes[i].y]); nodes[i].u = uu; }
const total = uu;
const cornerU = nodes.slice(1, -1).map(n => n.u);

function segAt(u2) {
  const q = Math.min(Math.max(u2, 0), total);
  let i = 0;
  while (i < nodes.length - 2 && q > nodes[i + 1].u) i++;
  return i;
}
function sample(u2) {
  const i = segAt(u2);
  const a = nodes[i], b = nodes[i + 1];
  const f = (Math.min(Math.max(u2, 0), total) - a.u) / Math.max(1e-9, b.u - a.u);
  return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
}
function tangent(u2) {
  const i = segAt(u2);
  const a = nodes[i], b = nodes[i + 1];
  return norm([b.x - a.x, b.y - a.y]);
}
// start where the base frame 1 put the ball: centre x = 68.1
const startU = nodes[0].u + (68.1 - nodes[0].x) / faces[0].t[0];

// --- integrate --------------------------------------------------------------
const dt = 0.0005;
const states = [];
let s = startU, v = 0, theta = 0, t = 0, rest = false, restT = -1, cornered = 0, traceN = 0;
const frames = [];
let nextFrame = 0;
let apexLog = [];
const contactY = (uu) => { const p = sample(uu); const nn = tangent(uu); return p.y + R * 0; };

function atCorner(prevU, nowU) {
  for (let i = 0; i < cornerU.length; i++) {
    if (prevU < cornerU[i] && nowU >= cornerU[i]) return i;
    if (prevU > cornerU[i] && nowU <= cornerU[i]) return i;
  }
  return -1;
}

const DUR = Number(process.argv[2] || 5.44);
const lastFrame = Math.round(DUR * FPS) - 1;
const COS30 = Math.cos(Math.PI / 6);
const record = (i) => { const p = sample(s); frames[i] = { t: i * 1000 / FPS, x: p.x, y: p.y, rot: theta, v }; };
let nextF = 0;

while (true) {
  while (nextF <= lastFrame && nextF / FPS <= t + 1e-9) { record(nextF); nextF++; }
  if (nextF > lastFrame) break;
  if (rest) { t = nextF / FPS; continue; }
  const tg = tangent(s);
  let a = ROLL * G * tg[1];              // screen gravity is +y
  if (v !== 0) a -= Math.sign(v) * MU * G;
  let vn = v + a * dt;
  if (v !== 0 && Math.sign(vn) !== Math.sign(v)) {
    // a turning point is a rest only when nothing is left to climb
    vn = 0;
    const pc = sample(s);
    const onFlat = Math.abs(pc.y - 198) < 0.5;
    const h = 212 - (pc.y + (onFlat ? R : R * COS30));
    apexLog.push({ t: +t.toFixed(3), h: +h.toFixed(2) });
    if (onFlat || h < 1.5) { rest = true; restT = t; }
  }
  const prev = s;
  let sn = s + vn * dt;
  if (sn <= 0) { sn = 0; vn = Math.abs(vn); }
  if (sn >= total) { sn = total; vn = -Math.abs(vn); }
  if (atCorner(prev, sn) >= 0) vn *= E;
  theta += (sn - prev) / R * 180 / Math.PI; // clockwise for motion toward +s
  s = sn; v = vn; t += dt;
  if (process.env.TRACE && ++traceN % 400 === 0) console.log('  t=' + t.toFixed(2), 'x=' + sample(s).x.toFixed(1), 'y=' + sample(s).y.toFixed(1), 'v=' + v.toFixed(1));
}

// --- scene svg --------------------------------------------------------------
// Surface drawn with a 5 px round at each throat corner; the physics keeps the
// sharp corner, which is what the ball actually strikes.
function roundSurface(rad) {
  const pts = [];
  const push = (x, y) => { const n = pts[pts.length - 1]; if (!n || Math.hypot(n[0] - x, n[1] - y) > 0.4) pts.push([x, y]); };
  for (let i = 0; i < S.length - 1; i++) {
    const a = S[i], b = S[i + 1];
    const t = norm([b[0] - a[0], b[1] - a[1]]);
    push(a[0], a[1]);
    if (i < S.length - 2) {
      const c = S[i + 2];
      const t2 = norm([c[0] - b[0], c[1] - b[1]]);
      const p1 = [b[0] - t[0] * rad, b[1] - t[1] * rad];
      const p2 = [b[0] + t2[0] * rad, b[1] + t2[1] * rad];
      push(p1[0], p1[1]);
      for (let k = 1; k <= 8; k++) { // quadratic through the vertex, sampled
        const f = k / 8;
        const x = (1 - f) * (1 - f) * p1[0] + 2 * (1 - f) * f * b[0] + f * f * p2[0];
        const y = (1 - f) * (1 - f) * p1[1] + 2 * (1 - f) * f * b[1] + f * f * p2[1];
        push(x, y);
      }
    } else {
      push(b[0], b[1]);
    }
  }
  return pts;
}
const RS = roundSurface(5);
const fmt = (n) => Number(n.toFixed(2));
const surf = 'M' + RS.map(p => `${fmt(p[0])} ${fmt(p[1])}`).join(' L');
const bandTop = 'M' + RS.map(p => `${fmt(p[0])} ${fmt(p[1] + 4)}`).join(' L');
const bandBot = 'L' + RS.slice().reverse().map(p => `${fmt(p[0])} ${fmt(p[1] + 16)}`).join(' L');
const band = `${bandTop} ${bandBot.slice(1)} Z`;
const marker = (() => {
  const ao = 13.0, ai = 0.6, ha = 23 * Math.PI / 180;
  const P = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const [ax, ay] = P(ao, -ha), [bx, by] = P(ao, ha);
  const [cx, cy] = P(ai, ha), [dx, dy] = P(ai, -ha);
  return `M${ax.toFixed(2)} ${ay.toFixed(2)} A${ao} ${ao} 0 0 1 ${bx.toFixed(2)} ${by.toFixed(2)} L${cx.toFixed(2)} ${cy.toFixed(2)} A${ai} ${ai} 0 0 0 ${dx.toFixed(2)} ${dy.toFixed(2)} Z`;
})();
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#E9E2D2"/>
<path d="${surf} L480 270 L0 270 Z" fill="#2B323C"/>
<path d="${band}" fill="#38424F"/>
<path d="${surf}" fill="none" stroke="#E0B44C" stroke-width="4" stroke-linejoin="round"/>
<g id="ball">
<circle r="${R}" fill="#E2553D" stroke="#27262C" stroke-width="2"/>
<path d="${marker}" fill="#E9E2D2"/>
</g>
</svg>`;

// --- timeline ---------------------------------------------------------------
const keys = frames.map((f, i) => ({
  t: Math.round(f.t),
  translate: [Number(f.x.toFixed(2)), Number(f.y.toFixed(2))],
  rotate: Number(f.rot.toFixed(2)),
  easing: i < frames.length - 1 ? 'linear' : undefined,
}));
const scene = {
  version: 1,
  canvas: { w: W, h: H, bg: '#E9E2D2', fps: FPS },
  timing: { loop: 'cycle', rate: 1 },
  tracks: [{ id: 'ball-roll', kind: 'svg.transform', src: 'scene.svg#ball', keys }],
};

const dir = __dirname;
fs.writeFileSync(path.join(dir, 'scene.svg'), svg);
fs.writeFileSync(path.join(dir, 'scene.json'), JSON.stringify(scene, null, 1));
console.log('startU', startU.toFixed(1), 'total', total.toFixed(1), 'frames', frames.length);
console.log('apex', JSON.stringify(apexLog));
console.log('rest at', rest, 't', restT.toFixed(2), 'pos', JSON.stringify(sample(s)));
console.log('first', JSON.stringify(frames[0]), 'last', JSON.stringify(frames[frames.length - 1]));
