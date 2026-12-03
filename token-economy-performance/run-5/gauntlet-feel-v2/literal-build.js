// literal-build.js - literal route: gate 1 down the stairs, 2, 3, 4 lip,
// 5 squeeze, 6 launch, 7, bottom, 8, gate 1. Heavy read: decelerating rolls,
// held contacts, real settle, crouch before every push-off.
// One gravity 2800 units/s^2, ball R 22, 25 fps, 40 ms keys.
const fs = require('fs');
const path = require('path');

const G = 2800, R = 22;
const P = [];

function k(t, x, y, sx = 1, sy = 1, pose = null, flight = false) {
  P.push([t, +x.toFixed(2), +y.toFixed(2), sx, sy, pose, flight]);
}

function air(t0, x0, y0, t1, x1, y1, sx = 0.975, sy = 1.025) {
  // A takeoff from a plain roll gets one frame of squash at the lip.
  const prev = P[P.length - 1];
  if (prev && prev[0] === t0 && prev[5] === null && prev[3] === 1 && prev[4] === 1) {
    prev[3] = 1.12;
    prev[4] = 0.88;
  }
  const T = (t1 - t0) / 1000;
  if (T <= 0) return;
  const vx = (x1 - x0) / T;
  const vy = ((y1 - y0) - 0.5 * G * T * T) / T;
  for (let t = t0 + 40; t < t1; t += 40) {
    const s = (t - t0) / 1000;
    k(t, x0 + vx * s, y0 + vy * s + 0.5 * G * s * s, sx, sy, null, true);
  }
}

function contact(t, x, surf, sy, sx = 1) {
  k(t, x, surf - R * sy, sx, sy);
  const sy2 = 1 - (1 - sy) * 0.5;
  const sx2 = 1 - (1 - sx) * 0.5;
  k(t + 40, x, surf - R * sy2, sx2, sy2);
  return t + 40;
}

function roll(t0, x0, x1, y, n) {
  // Rest-to-rest spacing: the ends run at about a quarter of the middle gap.
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    const e = 0.2 * u + 0.8 * u * u * (3 - 2 * u);
    k(t0 + i * 40, x0 + (x1 - x0) * e, y);
  }
  return t0 + n * 40;
}

// --- ENTRY at gate 1: rest, small sink, drop.
k(0, 140, 80); k(40, 140, 80); k(80, 140, 80); k(120, 140, 80);
air(120, 140, 80, 400, 140, 188, 0.95, 1.05);
let t = contact(400, 140, 210, 0.80, 1.20);            // 440
air(t, 140, 190.2, 920, 140, 188, 0.96, 1.04);         // 920
t = contact(920, 140, 210, 0.84, 1.16);                // 960
air(t, 140, 189.6, 1240, 140, 188, 0.97, 1.03);        // 1240
t = contact(1240, 140, 210, 0.88, 1.12);               // 1280
air(t, 140, 189.3, 1400, 140, 188, 1, 1);              // 1400
t = contact(1400, 140, 210, 0.90, 1.10);               // 1440

// Stair run, gate 2: roll, slow, 3-frame anticipation, hop.
t = roll(t, 140, 330, 188, 17);                        // 2120
k(2160, 336, 188, 1.04, 0.96);
k(2200, 340, 188, 1.10, 0.90);
k(2240, 340, 188, 1.16, 0.84);
air(2240, 340, 188, 2480, 412, 263, 0.96, 1.04);
t = contact(2480, 412, 285, 0.82, 1.18);               // 2520
t = roll(t, 412, 460, 263, 4);                         // 2680
k(2720, 460, 263, 1.04, 0.96);
k(2760, 460, 263, 1.12, 0.88);
k(2800, 460, 263, 1.16, 0.84);
air(2800, 460, 263, 3040, 532, 338, 0.96, 1.04);
t = contact(3040, 532, 360, 0.82, 1.18);               // 3080
t = roll(t, 532, 560, 338, 2);                         // 3160
k(3200, 570, 338, 1.04, 0.96);
k(3240, 570, 338, 1.12, 0.88);
k(3280, 570, 338, 1.16, 0.84);

// Drop into the U, stop on its floor, then climb the right wall.
air(3280, 570, 338, 3600, 570, 576, 0.96, 1.04);
t = contact(3600, 570, 598, 0.78, 1.22);               // 3640, y 580.8
k(3680, 588, 577.4);
k(3720, 606, 577.0);
k(3760, 624, 576.7);
k(3800, 642, 576.4);
k(3840, 660, 576.2);
k(3880, 678, 576.1);
k(3920, 695, 576);
k(3960, 710, 568);
k(4000, 724, 552);
k(4040, 736, 534);
k(4080, 746, 516);

// Gate 3 plate: land, settle, wobble, compress.
air(4080, 746, 516, 4240, 834, 527.4, 0.96, 1.04);
t = contact(4240, 834, 545, 0.80, 1.20);               // 4280
k(4320, 834, 518, 0.98, 1.02);
k(4360, 826, 523);
k(4400, 840, 521);
k(4440, 834, 523);
k(4480, 834, 526, 1.22, 0.78);
k(4520, 834, 529, 1.26, 0.74);
k(4560, 834, 532, 1.28, 0.72);

// Spring to the gate-4 lip: slow at the top, contact on the underside.
for (let i = 1; i <= 9; i++) {
  const s = i * 0.04;
  const y = 532 - 1352 * s + 0.5 * G * s * s;
  const f = i / 10;
  k(4560 + i * 40, 834, y, 1 - 0.14 * (1 - f), 1 + 0.18 * (1 - f));
}
k(4960, 834, 215.2, 1.22, 0.78);                       // gate-4 lip
k(5000, 834, 217.6, 1.11, 0.89);

// Fall to shelf L, roll, right wall.
air(5000, 834, 220, 5240, 1000, 302.4, 0.98, 1.02);
t = contact(5240, 1000, 320, 0.80, 1.20);              // 5280
k(5320, 1015, 295);
k(5360, 1030, 296);
k(5400, 1042, 302);
air(5400, 1042, 302, 5480, 1064, 309, 1, 1);
k(5480, 1064, 309);
k(5520, 1073.7, 309, 0.74, 1.18);
k(5560, 1073.7, 309, 0.76, 1.16);

// STAGE 5: round, tall in the 40 slot, flat in the channel, corner, snake
// through the 10 gap, slot through the 12 gap, exit pose, bounce.
k(5600, 1070, 316, 1, 1);
k(5640, 1070, 332, 1, 1, 'tall');
k(5680, 1070, 344, 1, 1, 'tall');
k(5720, 1052, 366, 1, 1, 'flat');
k(5760, 1038, 366, 1, 1, 'flat');
k(5800, 1024, 366, 1, 1, 'flat');
k(5840, 1006, 382, 1, 1, 'corner');
k(5880, 997, 396, 1, 1, 'corner');
k(5920, 989, 406, 1, 1, 'snake');
k(5960, 989, 418, 1, 1, 'snake');
k(6000, 989, 430, 1, 1, 'snake');
k(6040, 994, 440, 1, 1, 'snake');
k(6080, 1004, 450, 1, 1, 'snake');
k(6120, 1014, 458, 1, 1, 'snake');
k(6160, 1022, 464, 1, 1, 'snake');
t = contact(6200, 1020, 494, 0.80, 1.20);              // 6240
k(6280, 1020, 472);
k(6320, 1030, 472);
k(6360, 1040, 472);

k(6400, 1040, 488, 1, 1, 'slot');
k(6440, 1062, 488, 1, 1, 'slot');
k(6480, 1084, 488, 1, 1, 'slot');
k(6520, 1106, 488, 1, 1, 'slot');
k(6560, 1128, 488, 1, 1, 'slot');
k(6600, 1140, 488, 1, 1, 'exit');
k(6640, 1140, 488, 1, 1, 'exit');
k(6680, 1140, 484, 1.80, 0.50);
k(6720, 1140, 479, 1.40, 0.70);
k(6760, 1140, 489, 1.05, 0.95);
k(6800, 1140, 489);

// Chute to gate 6, the ledge, the bowl.
k(6840, 1180, 528);
k(6880, 1220, 593);
k(6920, 1245, 672);
t = contact(6960, 1242, 745, 0.85, 1.15);              // 7000
for (let i = 0; i < 11; i++) k(7040 + i * 40, 1230 - i * 11, 723);
air(7480, 1120, 723, 7600, 1066, 762, 1, 1);
t = contact(7600, 1066, 780, 0.80, 1.20);              // 7640
const bowl = [
  [7680, 1040, 758.6], [7720, 1012, 758], [7760, 984, 758], [7800, 956, 758],
  [7840, 928, 758], [7880, 904, 758], [7920, 884, 758], [7960, 868, 758],
  [8000, 856, 758], [8040, 848, 758], [8080, 842, 758], [8120, 838, 758],
  [8160, 836, 758],
];
bowl.forEach(([t2, x, y]) => k(t2, x, y));
k(8200, 836, 758);
k(8240, 836, 760.5, 1.22, 0.78);
k(8280, 836, 763, 1.28, 0.72);

// LAUNCH at 6: up-left, one gravity, stays in frame, lands on 7.
const T = 0.92, vx = (344 - 836) / T;
const vy = (695.5 - 763 - 0.5 * G * T * T) / T;
const shapes = [[0.80, 1.25], [0.83, 1.22], [0.86, 1.18], [0.90, 1.12], [0.94, 1.06], [0.97, 1.03]];
for (let i = 1; i <= 23; i++) {
  const s = i * 0.04;
  const sh = i <= 6 ? shapes[i - 1] : (i === 23 ? [1.18, 0.84] : [1, 1]);
  k(8280 + i * 40, 836 + vx * s, 763 + vy * s + 0.5 * G * s * s, sh[0], sh[1], null, true);
}

// STAGE 7: contact, settle, crouch, drop to the bottom floor.
k(9240, 344, 697.4, 1.09, 0.92);
k(9280, 344, 693);
k(9320, 344, 693);
k(9360, 344, 693, 1.18, 0.84);
air(9360, 344, 693, 9720, 180, 816.4, 0.98, 1.02);
t = contact(9720, 180, 834, 0.80, 1.20);               // 9760
k(9800, 160, 812);
k(9840, 140, 812);

// Bottom to gate 8, through the ring, turn, up the left wall.
air(9840, 140, 812, 10280, 250, 455, 0.96, 1.04);
k(10280, 250, 455, 1.08, 0.94);
k(10320, 247, 449, 1.04, 0.96);
k(10360, 238, 443, 1.02, 0.98);
k(10400, 222, 435);
k(10440, 202, 427);
k(10480, 180, 417);
k(10520, 158, 407);
k(10560, 136, 401);
k(10600, 114, 400, 0.78, 1.12);
k(10640, 112, 400, 0.82, 1.08);
air(10640, 112, 400, 10960, 170, 192.4, 0.94, 1.06);
t = contact(10960, 170, 210, 0.80, 1.20);              // 11000
air(11000, 170, 190.2, 11200, 140, 88, 0.97, 1.03);
k(11200, 140, 88, 0.97, 1.03);
k(11240, 140, 88);
k(11280, 140, 80, 0.95, 1.05);
k(11320, 140, 80);
k(11360, 140, 80);
k(11400, 140, 80);
k(11440, 140, 80);
k(11480, 140, 80);
k(11520, 140, 80);

// --- checks
for (let i = 1; i < P.length; i++) {
  if (P[i][0] <= P[i - 1][0]) throw new Error('time order at ' + i + ': ' + P[i][0]);
}
if (P[P.length - 1][0] !== 11520) throw new Error('unexpected duration ' + P[P.length - 1][0]);

const ballKeys = P.map(([t2, x, y, sx, sy]) => ({
  t: t2, translate: [x, y], scale: [sx, sy], easing: 'linear',
}));

// Rotation: 2.2 deg per unit of horizontal travel on a surface, 0.8 in flight;
// the return carries the correction so the seam is a whole turn.
let ang = 0;
const angles = P.map(([t2, x, , , , , flight], i) => {
  if (i > 0) ang += (x - P[i - 1][1]) * (flight ? 0.8 : 2.2);
  return ang;
});
const i7 = P.findIndex(([t2]) => t2 === 9200);
const iGate = P.findIndex(([t2]) => t2 === 11240);
const total = angles[angles.length - 1];
const target = Math.round(total / 360) * 360;
const corr = target - total;
for (let i = i7; i < angles.length; i++) {
  const f = i <= iGate ? (i - i7) / (iGate - i7) : 1;
  angles[i] += corr * f;
}
const dotKeys = P.map(([t2, x, y, sx, sy], i) => ({
  t: t2, translate: [x, y], rotate: +angles[i].toFixed(1), scale: [sx, sy], easing: 'linear',
}));

function poseTrack(name) {
  const out = [];
  let last = null;
  for (const [t2, , , , , p] of P) {
    const v = (p || null) === name ? 1 : 0;
    if (v !== last) { out.push({ t: t2, value: v, easing: 'hold' }); last = v; }
  }
  if (!out.length || out[0].t !== 0) out.unshift({ t: 0, value: 0, easing: 'hold' });
  return out;
}

const flashT = [
  [0, 0.7], [8280, 0.7], [8320, 1.15], [8360, 1.35], [8400, 1.50], [8440, 1.60],
].map(([t2, s]) => ({ t: t2, translate: [836, 744], scale: s, easing: 'linear' }));
const flashO = [
  [0, 0], [8280, 0], [8320, 1], [8360, 0.8], [8400, 0.3], [8440, 0],
].map(([t2, v]) => ({ t: t2, value: v, easing: 'linear' }));

const scene = {
  version: 1,
  canvas: { w: 680, h: 440, bg: '#f4f1e8', fps: 25 },
  timing: { loop: 'once', rate: 1.0 },
  tracks: [
    { id: 'ball', kind: 'svg.transform', src: 'literal-stage.svg#ball', keys: ballKeys },
    { id: 'dot', kind: 'svg.transform', src: 'literal-stage.svg#dot', keys: dotKeys },
    { id: 'dot-o', kind: 'svg.opacity', src: 'literal-stage.svg#dot', keys: poseTrack(null) },
    { id: 'round-o', kind: 'svg.opacity', src: 'literal-stage.svg#round', keys: poseTrack(null) },
    { id: 'tall-o', kind: 'svg.opacity', src: 'literal-stage.svg#squeezeTall', keys: poseTrack('tall') },
    { id: 'flat-o', kind: 'svg.opacity', src: 'literal-stage.svg#squeezeFlat', keys: poseTrack('flat') },
    { id: 'corner-o', kind: 'svg.opacity', src: 'literal-stage.svg#squeezeCorner', keys: poseTrack('corner') },
    { id: 'snake-o', kind: 'svg.opacity', src: 'literal-stage.svg#squeezeSnake', keys: poseTrack('snake') },
    { id: 'slot-o', kind: 'svg.opacity', src: 'literal-stage.svg#squeezeSlot', keys: poseTrack('slot') },
    { id: 'exit-o', kind: 'svg.opacity', src: 'literal-stage.svg#squeezeExit', keys: poseTrack('exit') },
    { id: 'flash-t', kind: 'svg.transform', src: 'literal-stage.svg#flash', keys: flashT },
    { id: 'flash-o', kind: 'svg.opacity', src: 'literal-stage.svg#flash', keys: flashO },
  ],
};

fs.writeFileSync(path.join(__dirname, 'literal-scene.json'), JSON.stringify(scene, null, 1) + '\n');
console.log('keys', ballKeys.length, 'duration', P[P.length - 1][0], 'dot', target);
