// Build the tween timeline for short-scene.svg. The SVG is the single source of
// geometry: rail paths carry data-rail, and every ground key is placed on them.
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const SVG = fs.readFileSync(path.join(DIR, 'short-scene.svg'), 'utf8');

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
    const n = 160;
    for (let k = s.t === 'C' ? 1 : 1; k <= n; k++) {
      const u = k / n;
      const x = s.t === 'C' ? cubic(s.p0.x, s.c1.x, s.c2.x, s.p1.x, u) : s.p0.x + (s.p1.x - s.p0.x) * u;
      const y = s.t === 'C' ? cubic(s.p0.y, s.c1.y, s.c2.y, s.p1.y, u) : s.p0.y + (s.p1.y - s.p0.y) * u;
      const last = pts[pts.length - 1];
      if (!last) { pts.push({ x, y, s: 0 }); continue; }
      acc += Math.hypot(x - last.x, y - last.y);
      pts.push({ x, y, s: acc });
    }
  }
  return { pts, len: acc, start: pts[0], end: pts[pts.length - 1] };
}

const rails = {};
for (const m of SVG.matchAll(/data-rail="([a-z0-9]+)"[^>]*?d="([^"]+)"/g)) rails[m[1]] = parsePath(m[2]);
for (const k of Object.keys(rails)) console.log(`rail ${k}: ${rails[k].len.toFixed(1)} px`);

function railPoint(name, sel) {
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
  return { p, n: { x: nx, y: ny } };
}

const P = (x, y) => ({ p: { x, y }, free: true });
const R = (rail, sel) => ({ rail, sel });

// t, ref, sx, sy, roll factor to the next key
const KEYS = [
  [0, R('ledge', { x: 150 }), 1, 1, 2.2],
  [240, R('ledge', { x: 150 }), 1, 1, 2.2],
  [330, R('ledge', { x: 180 }), 1, 1, 2.2],
  [410, R('ledge', { x: 212 }), 1, 1, 2.2],
  [450, R('ledge', { x: 218 }), 1, 1, 1.4],
  [490, P(223, 108), 1, 1, 1.4],
  [530, P(232, 126), 1, 1, 1.4],
  [570, P(242, 146), 1, 1, 1.4],
  [610, R('chute1', { x: 250 }), 1.18, 0.85, 2.2],
  [650, R('chute1', { x: 254 }), 1, 1, 2.2],
  [760, R('chute1', { x: 268 }), 1, 1, 2.2],
  [870, R('chute1', { x: 288 }), 1, 1, 2.2],
  [960, R('chute1', { x: 306 }), 1, 1, 2.2],
  [1020, R('chute1', { x: 312 }), 1, 1, 2.2],
  [1150, R('scoop', { x: 340 }), 1, 1, 2.2],
  [1280, R('scoop', { x: 372 }), 1, 1, 2.2],
  [1400, R('scoop', { x: 404 }), 1, 1, 2.2],
  [1500, R('scoop', { x: 436 }), 1, 1, 2.2],
  [1570, R('scoop', { x: 458 }), 1, 1, 2.2],
  [1620, R('scoop', { x: 474 }), 1.28, 0.78, 2.2],
  [1700, R('scoop', { x: 474 }), 1.28, 0.78, 0],
  [1740, P(476, 236), 0.74, 1.35, 0.5],
  [1780, P(482, 206), 0.78, 1.28, 0.5],
  [1820, P(490, 172), 0.84, 1.19, 0.5],
  [1860, P(499, 138), 0.9, 1.11, 0.5],
  [1900, P(507, 112), 1, 1, 0.5],
  [1940, P(513, 94), 1, 1, 0.5],
  [1980, P(519, 84), 1, 1, 0.5],
  [2040, P(529, 92), 1, 1, 0.5],
  [2120, P(547, 114), 1, 1, 0.5],
  [2220, P(571, 148), 1, 1, 0.5],
  [2300, P(593, 176), 1, 1, 0.5],
  [2360, P(613, 194), 1, 1, 0.5],
  [2400, P(624, 204), 0.93, 1.07, 0.5],
  [2440, P(629, 220), 0.68, 1.47, 0],
  [2480, P(630, 238), 0.68, 1.47, 0],
  [2540, P(630, 254), 0.68, 1.47, 0],
  [2580, P(632, 268), 0.72, 1.38, 0],
  [2620, P(633, 284), 1.1, 0.93, 0.5],
  [2660, P(634, 300), 1, 1, 0.5],
  [2700, R('chute56', { u: 0 }), 1.1, 0.9, 2.2],
  [2740, R('chute56', { u: 0.04 }), 1, 1, 2.2],
  [2860, R('chute56', { u: 0.24 }), 1, 1, 2.2],
  [2980, R('chute56', { u: 0.46 }), 1, 1, 2.2],
  [3080, R('chute56', { u: 0.68 }), 1, 1, 2.2],
  [3160, R('chute56', { u: 0.86 }), 1, 1, 2.2],
  [3200, P(666, 421), 1.28, 0.78, 1.0],
  [3240, P(666, 421), 1.28, 0.78, 0],
  [3280, P(666, 421), 1.28, 0.78, 0],
  [3320, P(664, 400), 0.76, 1.32, 0.5],
  [3400, P(650, 372), 1, 1, 0.5],
  [3480, P(632, 352), 1, 1, 0.5],
  [3560, P(611, 340), 1, 1, 0.5],
  [3640, P(588, 334), 1, 1, 0.5],
  [3720, P(562, 333), 1, 1, 0.5],
  [3800, P(532, 335), 1, 1, 0.5],
  [3880, P(500, 339), 1, 1, 0.5],
  [3960, P(466, 345), 1, 1, 0.5],
  [4040, P(430, 353), 1, 1, 0.5],
  [4120, P(392, 363), 1, 1, 0.5],
  [4200, P(352, 375), 1, 1, 0.5],
  [4280, P(310, 389), 1, 1, 0.5],
  [4360, P(256, 404), 1, 1, 0.5],
  [4420, P(222, 412), 1, 1, 0.5],
  [4460, R('hill', { x: 190 }), 1.25, 0.8, 0.5],
  [4540, R('hill', { x: 190 }), 1.25, 0.8, 2.2],
  [4620, R('hill', { x: 176 }), 1, 1, 2.2],
  [4740, R('hill', { x: 156 }), 1, 1, 2.2],
  [4860, R('hill', { x: 136 }), 1, 1, 2.2],
  [4980, R('hill', { x: 118 }), 1, 1, 2.2],
  [5100, R('hill', { x: 102 }), 1, 1, 2.2],
  [5200, R('hill', { x: 96 }), 1, 1, 2.2],
  [5280, P(88, 444), 1, 1, 0],
  [5340, P(80, 444), 1, 1, 0],
  [5400, P(74, 442), 1, 1, 0],
  [5540, P(74, 424), 1, 1, 0],
  [5640, P(74, 402), 1, 1, 0],
  [5740, P(74, 376), 1, 1, 0],
  [5840, P(74, 346), 1, 1, 0],
  [5940, P(74, 314), 1, 1, 0],
  [6020, P(74, 288), 1, 1, 0],
  [6080, P(74, 266), 1, 1, 0],
  [6160, P(74, 240), 1, 1, 0],
  [6240, P(74, 210), 1, 1, 0],
  [6320, P(74, 178), 1, 1, 0],
  [6390, P(74, 150), 1, 1, 0],
  [6450, P(74, 126), 1, 1, 0],
  [6500, P(74, 108), 1, 1, 0],
  [6550, P(74, 96), 1, 1, 0],
  [6640, R('ledge', { x: 100 }), 1, 1, 2.2],
  [6720, R('ledge', { x: 126 }), 1, 1, 2.2],
  [6780, R('ledge', { x: 150 }), 1, 1, 2.2],
  [6940, R('ledge', { x: 150 }), 1, 1, 0],
];

const keys = KEYS.map(([t, ref, sx, sy, f]) => {
  let p;
  if (ref.rail) {
    const r = railPoint(ref.rail, ref.sel);
    const d = 2.5 + 11 * sy;
    p = { x: r.p.x + r.n.x * d, y: r.p.y + r.n.y * d };
  } else p = { x: ref.p.x, y: ref.p.y };
  return { t, x: p.x, y: p.y, sx, sy, f };
});

// rolling angle: signed travel per segment, then normalise the total to whole turns
let ang = 0;
for (let i = 0; i < keys.length; i++) {
  keys[i].rot = ang;
  if (i === keys.length - 1) break;
  const dx = keys[i + 1].x - keys[i].x;
  const dy = keys[i + 1].y - keys[i].y;
  const dist = Math.hypot(dx, dy);
  if (keys[i].f > 0 && Math.abs(dx) > 0.02) ang += Math.sign(dx) * dist * keys[i].f;
}
const total = ang;
const target = Math.round(total / 360) * 360 || (total < 0 ? -360 : 360);
const k = target / total;
for (const key of keys) key.rot *= k;
keys[keys.length - 1].rot = target;

let prev = -1;
for (const key of keys) {
  if (key.t <= prev) throw new Error('time not increasing at ' + key.t);
  prev = key.t;
  if (key.t % 10) throw new Error('off grid at ' + key.t);
}
const first = keys[0], last = keys[keys.length - 1];
if (Math.abs(first.x - last.x) > 0.01 || Math.abs(first.y - last.y) > 0.01) throw new Error('seam position');
if (Math.abs(last.rot % 360) > 0.001) throw new Error('seam angle');

const out = {
  version: 1,
  canvas: { w: 800, h: 512, bg: '#f7f2e7', fps: 25 },
  timing: { loop: 'cycle', rate: 1 },
  tracks: [{
    id: 'ball-run',
    kind: 'svg.transform',
    src: 'short-scene.svg#ball',
    keys: keys.map((key) => ({
      t: key.t,
      translate: [+key.x.toFixed(1), +key.y.toFixed(1)],
      rotate: +key.rot.toFixed(2),
      scale: [+key.sx.toFixed(3), +key.sy.toFixed(3)],
      easing: 'linear',
    })),
  }],
};
fs.writeFileSync(path.join(DIR, 'short-timeline.json'), JSON.stringify(out, null, 2) + '\n');

console.log('duration', last.t, 'ms  frames', Math.ceil(last.t / 40) + 1);
console.log('turns', (target / 360).toFixed(2), 'raw total', total.toFixed(1), 'scale', k.toFixed(3));
console.log('t      x      y     sx    sy    rot    gap');
let maxgap = 0, maxat = 0;
for (let i = 0; i < keys.length; i++) {
  const key = keys[i];
  const gap = i ? Math.hypot(key.x - keys[i - 1].x, key.y - keys[i - 1].y) : 0;
  if (gap > maxgap) { maxgap = gap; maxat = key.t; }
  if (i < 3 || i > keys.length - 4 || Math.abs(gap) > 30) {
    console.log(
      String(key.t).padStart(5),
      key.x.toFixed(1).padStart(6), key.y.toFixed(1).padStart(6),
      key.sx.toFixed(2), key.sy.toFixed(2),
      String(Math.round(key.rot)).padStart(5), gap.toFixed(1).padStart(5));
  }
}
console.log('largest gap', maxgap.toFixed(1), 'px at', maxat);
