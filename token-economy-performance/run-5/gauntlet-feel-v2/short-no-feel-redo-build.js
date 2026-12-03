// Build the redo tween timeline. The stage SVG is the single source of
// geometry: rail paths carry data-rail, and every rail contact is placed on
// them. Ball squash is keyed in screen space so the contact face stays flat.
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const SVG = fs.readFileSync(path.join(DIR, 'short-no-feel-redo-scene.svg'), 'utf8');
const OUT_SVG = 'short-no-feel-redo-scene.svg';
const OUT_JSON = 'short-no-feel-redo-timeline.json';

function parsePath(d) {
  const tok = d.match(/[MLCZ]|-?\d*\.?\d+/g);
  let i = 0, cmd = null, cur = null;
  const segs = [];
  while (i < tok.length) {
    if (/^[MLCZ]$/.test(tok[i])) cmd = tok[i++];
    if (cmd === 'M') {
      cur = { x: +tok[i++], y: +tok[i++] };
      cmd = 'L';
    } else if (cmd === 'L') {
      const p = { x: +tok[i++], y: +tok[i++] };
      segs.push({ t: 'L', p0: cur, p1: p });
      cur = p;
    } else if (cmd === 'C') {
      const c1 = { x: +tok[i++], y: +tok[i++] };
      const c2 = { x: +tok[i++], y: +tok[i++] };
      const p1 = { x: +tok[i++], y: +tok[i++] };
      segs.push({ t: 'C', p0: cur, c1, c2, p1 });
      cur = p1;
    } else if (cmd === 'Z') {
      segs.push({ t: 'L', p0: cur, p1: segs[0].p0 });
      cur = segs[0].p0;
    }
  }
  const pts = [];
  let acc = 0;
  const cubic = (a, b, c, d, u) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * d;
  if (segs.length) pts.push({ x: segs[0].p0.x, y: segs[0].p0.y, s: 0 });
  for (const s of segs) {
    const n = 240;
    for (let k = 1; k <= n; k++) {
      const u = k / n;
      const x = s.t === 'C' ? cubic(s.p0.x, s.c1.x, s.c2.x, s.p1.x, u) : s.p0.x + (s.p1.x - s.p0.x) * u;
      const y = s.t === 'C' ? cubic(s.p0.y, s.c1.y, s.c2.y, s.p1.y, u) : s.p0.y + (s.p1.y - s.p0.y) * u;
      const last = pts[pts.length - 1];
      acc += Math.hypot(x - last.x, y - last.y);
      pts.push({ x, y, s: acc });
    }
  }
  return { pts, len: acc, start: pts[0], end: pts[pts.length - 1] };
}

const rails = {};
for (const m of SVG.matchAll(/data-rail="([a-z0-9]+)"[^>]*?d="([^"]+)"/g)) rails[m[1]] = parsePath(m[2]);

function railAt(name, sel) {
  const r = rails[name];
  if (!r) throw new Error('no rail ' + name);
  let p;
  if (sel.u !== undefined) {
    const target = r.len * sel.u;
    p = r.pts.reduce((a, b) => (Math.abs(b.s - target) < Math.abs(a.s - target) ? b : a));
  } else {
    p = r.pts.reduce((a, b) => (Math.abs(b.x - sel.x) < Math.abs(a.x - sel.x) ? b : a));
  }
  const i = r.pts.indexOf(p);
  const q = r.pts[Math.min(r.pts.length - 1, i + 1)];
  const o = r.pts[Math.max(0, i - 1)];
  let dx = q.x - o.x, dy = q.y - o.y;
  const l = Math.hypot(dx, dy) || 1;
  dx /= l; dy /= l;
  let nx = dy, ny = -dx;
  if (ny > 0) { nx = -nx; ny = -ny; }
  return { p, n: { x: nx, y: ny }, tangent: { x: dx, y: dy } };
}

// offset from a rail path to the ball centre, so the bottom stays on the
// visible cream surface (2.5 px proud of the path) for any squash.
function onRail(name, sel, sy) {
  const r = railAt(name, sel);
  const d = 2.5 + 11 * sy;
  return { x: r.p.x + r.n.x * d, y: r.p.y + r.n.y * d };
}

const K = [];
function push(t, x, y, sy, f, extra = 0, sx = 1 / sy) {
  K.push({ t, x, y, sx, sy, f, extra });
}
function rail(t, name, sel, sy, f, extra = 0) {
  const c = onRail(name, sel, sy);
  push(t, c.x, c.y, sy, f, extra);
}
function line(t, x, surf, sy, f, extra = 0) {
  push(t, x, surf - 11 * sy, sy, f, extra);
}
function free(t, x, y, sy, f, extra = 0, sx = 1 / sy) {
  push(t, x, y, sy, f, extra, sx);
}

// ---------------------------------------------------------------- route
// 0  rest, gate 1; a 1 px back-roll is the first push-off
rail(0, 'ledge', { x: 150 }, 1, 0);
rail(160, 'ledge', { x: 150 }, 1, 0);
rail(200, 'ledge', { x: 149 }, 0.94, 0);
rail(240, 'ledge', { x: 152 }, 1.02, 2.2);
rail(280, 'ledge', { x: 158 }, 1, 2.2);
rail(320, 'ledge', { x: 165 }, 1, 2.2);
rail(360, 'ledge', { x: 173 }, 1, 2.2);
rail(400, 'ledge', { x: 182 }, 1, 2.2);
rail(440, 'ledge', { x: 191 }, 1, 2.2);
rail(480, 'ledge', { x: 200 }, 1, 2.2);
rail(520, 'ledge', { x: 208 }, 1, 2.2);
rail(560, 'ledge', { x: 214 }, 1, 2.2);
rail(600, 'ledge', { x: 217.5 }, 1, 2.2);

// 1  hesitation on the lip: 120 ms of lean, no frozen frame
rail(640, 'ledge', { x: 218.5 }, 0.98, 0, 8);
rail(680, 'ledge', { x: 218.5 }, 0.96, 0, 14);
rail(720, 'ledge', { x: 219 }, 0.95, 0, 16);

// 2  tip over into the chute, contact already flat on it
free(760, 226, 106, 1.03, 0.5);
free(800, 234, 120, 1.06, 0.5);
free(840, 241.5, 134, 1.02, 0.5);
rail(880, 'chute1', { x: 231 }, 0.9, 2.2);
rail(920, 'chute1', { x: 233 }, 0.88, 2.2);
rail(960, 'chute1', { x: 238 }, 1, 2.2);
rail(1000, 'chute1', { x: 246 }, 1, 2.2);
rail(1040, 'chute1', { x: 256 }, 1, 2.2);
rail(1080, 'chute1', { x: 268 }, 1, 2.2);
rail(1120, 'chute1', { x: 282 }, 1, 2.2);
rail(1160, 'chute1', { x: 298 }, 1, 2.2);
rail(1200, 'chute1', { x: 312 }, 1, 2.2);

// 3  scoop swing through the low point, up to the kicker
rail(1240, 'scoop', { x: 325 }, 1, 2.2);
rail(1280, 'scoop', { x: 340 }, 1, 2.2);
rail(1320, 'scoop', { x: 356 }, 1, 2.2);
rail(1360, 'scoop', { x: 374 }, 1, 2.2);
rail(1400, 'scoop', { x: 392 }, 1, 2.2);
rail(1440, 'scoop', { x: 410 }, 1, 2.2);
rail(1480, 'scoop', { x: 428 }, 1, 2.2);
rail(1520, 'scoop', { x: 446 }, 1, 2.2);
rail(1560, 'scoop', { x: 456 }, 1, 2.2);
free(1600, 462, 264.1, 0.9, 2.2);
line(1640, 466, 274, 0.84, 0, 0);

// 4  kicker: contact, deep press, release
line(1680, 466, 274, 0.84, 0, 4);
line(1720, 466, 274, 0.76, 0, 6);
line(1760, 466, 274, 0.76, 0, 2);
free(1800, 466, 262.5, 1.06, 0.8);

// 5  launch-tube ladder: three flights, each with a press and a contact
free(1840, 470, 240, 1.12, 0.8);
free(1880, 475, 218, 1.05, 0.8);
free(1920, 478, 207, 0.98, 0.8);
line(1960, 480, 219.2, 0.84, 0.8, 0);
line(2000, 480, 219.2, 0.84, 0, 3);
line(2040, 480, 219.2, 0.76, 0, 5);
line(2080, 480, 219.2, 0.76, 0, 2);
free(2120, 480, 208, 1.06, 0.8);
free(2160, 484, 188, 1.1, 0.8);
free(2200, 488, 172, 1.03, 0.8);
free(2240, 490, 165, 0.97, 0.8);
line(2280, 491, 175.2, 0.84, 0.8, 0);
line(2320, 491, 175.2, 0.84, 0, 3);
line(2360, 491, 175.2, 0.76, 0, 5);
line(2400, 491, 175.2, 0.76, 0, 2);
free(2440, 491, 164, 1.06, 0.8);
free(2480, 495, 146, 1.1, 0.8);
free(2520, 499, 130, 1.03, 0.8);
free(2560, 502, 123, 0.97, 0.8);
line(2600, 503, 131.2, 0.84, 0.8, 0);
line(2640, 503, 131.2, 0.84, 0, 3);
line(2680, 503, 131.2, 0.76, 0, 5);
line(2720, 503, 131.2, 0.76, 0, 2);

// 6  out of the tube at 4, hang at the top on the turn, fall into the funnel
free(2760, 503, 120, 1.08, 0.8);
free(2800, 507, 102, 1.12, 0.8);
free(2840, 511, 88, 1.04, 0.8);
free(2880, 526, 93, 0.98, 0.8);
free(2920, 541, 99, 0.98, 0.8);
free(2960, 555, 107, 1.02, 0.8);
free(3000, 568, 117, 1.04, 0.8);
free(3040, 580, 129, 1.04, 0.8);
free(3080, 592, 143, 1.04, 0.8);
free(3120, 603, 158, 1.02, 0.8);
free(3160, 613, 174, 1, 0.8);
free(3200, 621, 185, 1, 0.8);
free(3240, 627, 190, 1, 0.8);

// 7  the slit top: catch on the wall tops, press, squeeze through
line(3280, 630, 205, 0.98, 0, 3);
line(3320, 630, 205, 0.98, 0, 7);
push(3360, 630, 205 - 11 * 1.06, 1.06, 0, 9);
push(3400, 630, 205 - 11 * 1.2, 1.2, 0, 11);
push(3440, 630, 205 - 11 * 1.375, 1.375, 0, 8);
push(3480, 630, 214, 1.375, 0, 0);
push(3520, 630, 234, 1.375, 0, 0);
push(3560, 630, 254, 1.375, 0, 0);
push(3600, 630, 274, 1.375, 0, 0);
push(3640, 630, 285, 1.375, 0, 0);
push(3680, 632, 294, 1.25, 0, 0);
push(3720, 636, 305, 1.11, 0.5, 0);

// 8  chute 5 to 6, landing on the little platform
rail(3760, 'chute56', { u: 0 }, 0.9, 2.2);
rail(3800, 'chute56', { u: 0 }, 0.9, 2.2, 4);
rail(3840, 'chute56', { u: 0.08 }, 1, 2.2);
rail(3880, 'chute56', { u: 0.16 }, 1, 2.2);
rail(3920, 'chute56', { u: 0.26 }, 1, 2.2);
rail(3960, 'chute56', { u: 0.38 }, 1, 2.2);
rail(4000, 'chute56', { u: 0.5 }, 1, 2.2);
rail(4040, 'chute56', { u: 0.62 }, 1, 2.2);
rail(4080, 'chute56', { u: 0.74 }, 1, 2.2);
rail(4120, 'chute56', { u: 0.84 }, 1, 2.2);
line(4160, 666, 428.75, 0.84, 0, 0);
line(4200, 666, 428.75, 0.84, 0, 3);
line(4240, 666, 428.75, 1, 0, -8);
line(4280, 666.5, 428.75, 1, 0, -16);
line(4320, 667, 428.75, 1, 0, -20);
line(4360, 666, 428.75, 0.96, 0, -12);

// 9  little platform: crouch, hop down-left onto the launch platform
line(4400, 666, 428.75, 0.88, 0, 0);
line(4440, 666, 428.75, 0.84, 0, 0);
free(4480, 664, 412, 1.08, 1);
free(4520, 650, 405, 1.04, 1);
free(4560, 632, 408, 0.98, 1);
free(4600, 614, 415, 0.94, 1);
line(4640, 600, 446.5, 0.86, 0, 0);
line(4680, 600, 446.5, 0.86, 0, 4);
line(4720, 600, 446.5, 1, 0, 0);

// 10  the decision: roll a step, look up-left, crouch, fire
line(4760, 596, 446.5, 1, 2.2, 0);
line(4800, 590, 446.5, 1, 2.2, 0);
line(4840, 585, 446.5, 0.98, 0, -8);
line(4880, 582, 446.5, 0.94, 0, -20);
line(4920, 580, 446.5, 0.9, 0, -30);
line(4960, 578, 446.5, 0.86, 0, -35);
free(5000, 578, 432.75, 1.25, 0, 0);

// 11  launch: out of the top of the frame, back down onto stage 7
{
  const t0 = 5000, t1 = 6600, x0 = 578, y0 = 435.5, g = 1400;
  const x1 = 184.8, y1 = 421.7, T = (t1 - t0) / 1000;
  const vx = (x1 - x0) / T;
  const vy = (y1 - y0 - 0.5 * g * T * T) / T;
  for (let t = 5040; t <= 6560; t += 40) {
    const s = (t - t0) / 1000;
    const x = x0 + vx * s;
    const y = y0 + vy * s + 0.5 * g * s * s;
    let sy = 1;
    if (t <= 5040) sy = 1.16;
    else if (t <= 5480) sy = 1.12;
    else if (t <= 5520) sy = 1.06;
    else if (t <= 5560) sy = 1.02;
    free(t, x, y, sy, 0.5, 0, 1 / sy);
  }
  console.log('launch', { vx: vx.toFixed(1), vy: vy.toFixed(1), T });
}

// 12  landing at 7, one small settle hop, roll the hill
rail(6600, 'hill', { x: 188 }, 0.8, 0, 0);
rail(6640, 'hill', { x: 188 }, 0.8, 0, 4);
free(6680, 186, 414.5, 1.06, 0.5);
free(6720, 185, 412, 1, 0.5);
rail(6760, 'hill', { x: 185 }, 0.84, 0.5, 0);
rail(6800, 'hill', { x: 185 }, 0.84, 0, 4);
rail(6840, 'hill', { x: 184 }, 1, 2.2, 0);
rail(6880, 'hill', { x: 170 }, 1, 2.2);
rail(6920, 'hill', { x: 160 }, 1, 2.2);
rail(6960, 'hill', { x: 150 }, 1, 2.2);
rail(7000, 'hill', { x: 140 }, 1, 2.2);
rail(7040, 'hill', { x: 130 }, 1, 2.2);
rail(7080, 'hill', { x: 120 }, 1, 2.2);
rail(7120, 'hill', { x: 110 }, 1, 2.2);
rail(7160, 'hill', { x: 104 }, 1, 2.2);

// 13  the hill edge: crouch, hop onto the first return rung
rail(7200, 'hill', { x: 102 }, 0.94, 0, 2);
rail(7240, 'hill', { x: 101 }, 0.86, 0, 4);
rail(7280, 'hill', { x: 100.5 }, 0.82, 0, 6);
rail(7320, 'hill', { x: 100 }, 0.82, 0, 2);
free(7360, 94, 432, 1.1, 0.8);
free(7400, 86, 424, 1.05, 0.8);
free(7440, 79, 420, 0.98, 0.8);
line(7480, 74, 429.2, 0.84, 0.8, 0);

// 14  left return ladder: six hops through 8 to the ledge
line(7520, 74, 429.2, 0.84, 0, 3);
line(7560, 74, 429.2, 0.76, 0, 5);
line(7600, 74, 429.2, 0.76, 0, 2);
free(7640, 74, 416, 1.08, 0.8);
free(7680, 74, 396, 1.1, 0.8);
free(7720, 74, 376, 1.04, 0.8);
free(7760, 74, 366, 0.98, 0.8);
line(7800, 74, 375.2, 0.84, 0.8, 0);
line(7840, 74, 375.2, 0.84, 0, 3);
line(7880, 74, 375.2, 0.76, 0, 5);
line(7920, 74, 375.2, 0.76, 0, 2);
free(7960, 74, 360, 1.08, 0.8);
free(8000, 74, 340, 1.1, 0.8);
free(8040, 74, 320, 1.04, 0.8);
free(8080, 74, 310, 0.98, 0.8);
line(8120, 74, 321.2, 0.84, 0.8, 0);
line(8160, 74, 321.2, 0.84, 0, 3);
line(8200, 74, 321.2, 0.76, 0, 5);
line(8240, 74, 321.2, 0.76, 0, 2);
free(8280, 74, 306, 1.08, 0.8);
free(8320, 74, 286, 1.1, 0.8);
free(8360, 74, 266, 1.04, 0.8);
free(8400, 74, 256, 0.98, 0.8);
line(8440, 74, 267.2, 0.84, 0.8, 0);
line(8480, 74, 267.2, 0.84, 0, 5);
line(8520, 74, 267.2, 0.84, 0, 12);
line(8560, 74, 267.2, 0.76, 0, 6);
line(8600, 74, 267.2, 0.76, 0, 2);
free(8640, 74, 252, 1.08, 0.8);
free(8680, 74, 232, 1.1, 0.8);
free(8720, 74, 212, 1.04, 0.8);
free(8760, 74, 202, 0.98, 0.8);
line(8800, 74, 213.2, 0.84, 0.8, 0);
line(8840, 74, 213.2, 0.84, 0, 3);
line(8880, 74, 213.2, 0.76, 0, 5);
line(8920, 74, 213.2, 0.76, 0, 2);
free(8960, 74, 198, 1.08, 0.8);
free(9000, 74, 178, 1.1, 0.8);
free(9040, 74, 158, 1.04, 0.8);
free(9080, 74, 148, 0.98, 0.8);
line(9120, 74, 159.2, 0.84, 0.8, 0);
line(9160, 74, 159.2, 0.84, 0, 3);
line(9200, 74, 159.2, 0.76, 0, 5);
line(9240, 74, 159.2, 0.76, 0, 2);

// 15  out of the ladder, onto the ledge, roll to gate 1, rest on the seam
free(9280, 76, 144, 1.1, 0.8);
free(9320, 84, 128, 1.08, 0.8);
free(9360, 92, 112, 1.02, 0.8);
free(9400, 98, 96, 0.96, 0.8);
line(9440, 100, 107.5, 0.84, 0, 0);
line(9480, 100, 107.5, 0.84, 0, 3);
line(9520, 100, 107.5, 1, 2.2, 0);
rail(9560, 'ledge', { x: 104 }, 1, 2.2);
rail(9600, 'ledge', { x: 110 }, 1, 2.2);
rail(9640, 'ledge', { x: 118 }, 1, 2.2);
rail(9680, 'ledge', { x: 128 }, 1, 2.2);
rail(9720, 'ledge', { x: 138 }, 1, 2.2);
rail(9760, 'ledge', { x: 146 }, 1, 2.2);
rail(9800, 'ledge', { x: 149 }, 1, 2.2);
rail(9840, 'ledge', { x: 150 }, 1, 0);
rail(9880, 'ledge', { x: 150 }, 1, 0);
rail(9920, 'ledge', { x: 150 }, 1, 0);
rail(9960, 'ledge', { x: 150 }, 1, 0);

// ---------------------------------------------------------------- checks
const last = K[K.length - 1];
if (Math.abs(K[0].x - last.x) > 0.01 || Math.abs(K[0].y - last.y) > 0.01) {
  throw new Error(`seam position ${K[0].x},${K[0].y} vs ${last.x},${last.y}`);
}
for (let i = 1; i < K.length; i++) {
  if (K[i].t <= K[i - 1].t) throw new Error('time not increasing at ' + K[i].t);
  if (K[i].t % 40) throw new Error('off 40 ms grid at ' + K[i].t);
}

// rolling angle: signed travel per segment, then normalise to whole turns
let ang = 0;
for (let i = 0; i < K.length; i++) {
  K[i].rot = ang + K[i].extra;
  if (i === K.length - 1) break;
  const dx = K[i + 1].x - K[i].x;
  const dy = K[i + 1].y - K[i].y;
  const dist = Math.hypot(dx, dy);
  let dir = 0;
  if (Math.abs(dx) > 0.2) dir = Math.sign(dx);
  else if (Math.abs(dy) > 0.2) dir = -Math.sign(dy);
  if (K[i].f > 0 && dir) ang += dir * dist * K[i].f;
}
const raw = ang;
const target = Math.round(raw / 360) * 360 || (raw < 0 ? -360 : 360);
const k = target / raw;
for (const key of K) key.rot = key.rot * k;
K[K.length - 1].rot = target;

// last check: 1 px gaps are allowed, 40 px flight gaps are not at rest
let maxgap = 0, maxat = 0;
for (let i = 1; i < K.length; i++) {
  const gap = Math.hypot(K[i].x - K[i - 1].x, K[i].y - K[i - 1].y);
  if (gap > maxgap) { maxgap = gap; maxat = K[i].t; }
}

const out = {
  version: 1,
  canvas: { w: 800, h: 512, bg: '#f7f2e7', fps: 25 },
  timing: { loop: 'cycle', rate: 1 },
  tracks: [
    {
      id: 'ball-pos', kind: 'svg.transform', src: `${OUT_SVG}#ball-pos`,
      keys: K.map((key) => ({
        t: key.t,
        translate: [+key.x.toFixed(2), +key.y.toFixed(2)],
        easing: 'linear',
      })),
    },
    {
      id: 'ball-squash', kind: 'svg.transform', src: `${OUT_SVG}#ball-squash`,
      keys: K.map((key) => ({
        t: key.t,
        scale: [+key.sx.toFixed(3), +key.sy.toFixed(3)],
        easing: 'linear',
      })),
    },
    {
      id: 'ball-spin', kind: 'svg.transform', src: `${OUT_SVG}#ball-spin`,
      keys: K.map((key) => ({
        t: key.t,
        rotate: +key.rot.toFixed(2),
        easing: 'linear',
      })),
    },
  ],
};
fs.writeFileSync(path.join(DIR, OUT_JSON), JSON.stringify(out, null, 2) + '\n');

console.log('duration', last.t, 'ms  frames', last.t / 40 + 1);
console.log('turns', (target / 360).toFixed(2), 'raw total', raw.toFixed(1), 'scale', k.toFixed(3));
console.log('largest gap', maxgap.toFixed(1), 'px at', maxat);
console.log('t      x      y     sx    sy    rot    gap');
for (let i = 0; i < K.length; i++) {
  const key = K[i];
  const gap = i ? Math.hypot(key.x - K[i - 1].x, key.y - K[i - 1].y) : 0;
  if (i < 20 || gap > 26 || i > K.length - 8) {
    console.log(
      String(key.t).padStart(5),
      key.x.toFixed(1).padStart(6), key.y.toFixed(1).padStart(6),
      key.sx.toFixed(2), key.sy.toFixed(2),
      String(Math.round(key.rot)).padStart(5), gap.toFixed(1).padStart(5));
  }
}
