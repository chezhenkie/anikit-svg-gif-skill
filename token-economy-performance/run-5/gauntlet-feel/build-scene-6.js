// Builds scene-6.json: version 5's route with stage 5 rebuilt from the eight
// hand-drawn poses (round, round, tall, flat, corner, snake, slot, exit),
// scaled to the gaps, and stage 7 following the red route from 7 down to the
// bottom, up the left through 8 and back to 1 inside the frame. One gravity
// (2800 u/s^2), ball R 22.
const fs = require('fs');
const path = require('path');

const G = 2800, R = 22;
const P = [];

function k(t, x, y, sx = 1, sy = 1, pose = null) {
  P.push([t, +x.toFixed(2), +y.toFixed(2), sx, sy, pose]);
}

function air(t0, x0, y0, t1, x1, y1, sx = 0.975, sy = 1.025) {
  // A takeoff that starts from a plain roll gets one frame of squash at the
  // lip before the ball commits.
  const prev = P[P.length - 1];
  if (prev && prev[0] === t0 && prev[5] === null && prev[3] === 1 && prev[4] === 1) {
    prev[3] = 1.12;
    prev[4] = 0.88;
  }
  const T = (t1 - t0) / 1000;
  if (T <= 0) return;
  const vx = (x1 - x0) / T;
  const vy = ((y1 - y0) - 0.5 * G * T * T) / T;
  for (let t = t0 + 40; t <= t1 - 40; t += 40) {
    const s = (t - t0) / 1000;
    k(t, x0 + vx * s, y0 + vy * s + 0.5 * G * s * s, sx, sy);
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
  for (let i = 1; i <= n; i++) k(t0 + i * 40, x0 + ((x1 - x0) * i) / n, y);
  return t0 + n * 40;
}

// ENTRY at gate 1: the ball waits in the entry, falls, then the terminal
// bounce chain on the first stair.
k(0, 140, 80);
k(40, 140, 80);
air(40, 140, 80, 320, 140, 188, 0.95, 1.05);
let t = contact(320, 140, 210, 0.80, 1.20);        // 360
air(t, 140, 190.2, 840, 140, 188, 0.96, 1.04);      // 840
t = contact(840, 140, 210, 0.84, 1.16);             // 880
air(t, 140, 189.6, 1160, 140, 188, 0.97, 1.03);     // 1160
t = contact(1160, 140, 210, 0.88, 1.12);            // 1200
air(t, 140, 189.3, 1320, 140, 188, 1, 1);           // 1320
t = contact(1320, 140, 210, 0.90, 1.10);            // 1360

// First stair to the first lip: 3-frame anticipation at the lip.
t = roll(t, 140, 330, 188, 17);                     // 2040
k(2080, 336, 188, 1.04, 0.96);
k(2120, 340, 188, 1.10, 0.90);
k(2160, 340, 188, 1.16, 0.84);
t = 2160;
air(t, 340, 188, t + 240, 412, 263, 0.96, 1.04);
t = contact(2400, 412, 285, 0.82, 1.18);            // 2440

// Second step: 2-frame hesitation at the lip.
t = roll(t, 412, 460, 263, 4);                      // 2600
k(2640, 460, 263, 1.04, 0.96);
k(2680, 460, 263, 1.12, 0.88);
k(2720, 460, 263, 1.16, 0.84);
t = 2720;
air(t, 460, 263, t + 240, 532, 338, 0.96, 1.04);    // 2960
t = contact(2960, 532, 360, 0.82, 1.18);            // 3000

// U lip: 3-frame look before the drop.
t = roll(t, 532, 560, 338, 2);                      // 3080
k(3120, 570, 338, 1.04, 0.96);
k(3160, 570, 338, 1.12, 0.88);
k(3200, 570, 338, 1.16, 0.84);
t = 3200;
air(t, 570, 338, t + 240, 629, 459, 0.97, 1.03);    // 3440
t = contact(3440, 629, 481, 0.86, 1.14);            // 3480
k(3520, 650, 487);
air(3520, 650, 487, 3760, 695, 578, 0.96, 1.04);    // 3760
t = contact(3760, 695, 600, 0.72, 1.28);            // 3800
k(3840, 716, 553);
k(3880, 736, 521);
k(3920, 756, 489);

// Plate 3.
air(3920, 756, 489, 4160, 834, 523, 0.96, 1.04);    // 4160
t = contact(4160, 834, 545, 0.80, 1.20);            // 4200
k(4240, 834, 518, 0.98, 1.02);
k(4280, 826, 523);
k(4320, 840, 521);
k(4360, 834, 523);
k(4400, 834, 525, 1.22, 0.78);
k(4440, 834, 526, 1.26, 0.74);
k(4480, 834, 527, 1.28, 0.72);
const spring = [
  [4520, 476.2, 0.84, 1.18], [4560, 429.9, 0.88, 1.14], [4600, 388.2, 0.92, 1.08],
  [4640, 350.8, 0.96, 1.04], [4680, 318.0, 1, 1], [4720, 289.7, 1, 1],
  [4760, 265.9, 1, 1], [4800, 246.5, 1, 1], [4840, 231.5, 1, 1], [4880, 221.2, 1, 1],
];
spring.forEach(([t2, y, sx, sy]) => k(t2, 834, y, sx, sy));
k(4920, 834, 215.2, 1.22, 0.78);                    // ceiling
k(4960, 834, 217.6, 1.11, 0.89);

// Ceiling drop, shelf L, wall.
air(4960, 834, 220, 5200, 1000, 298, 0.98, 1.02);   // 5200
t = contact(5200, 1000, 320, 0.80, 1.20);           // 5240
k(5280, 1015, 295); k(5320, 1030, 296); k(5360, 1042, 302);
air(5360, 1042, 302, 5440, 1064, 309, 1, 1);        // 5440, clear approach
k(5440, 1064, 309, 1, 1);
k(5480, 1073.7, 309, 0.74, 1.18);                   // wall contact
k(5520, 1073.7, 309, 0.76, 1.16);

// STAGE 5. The eight hand-drawn poses, scaled to the gaps: round approach,
// round mouth, upper 40-unit gap (tall), channel (flat), corner at the lower
// bar tip, 10-unit gap (snake), 12-unit slot (slot), shelf-edge exit (exit).
k(5560, 1070, 316, 1, 1);
k(5600, 1070, 332, 1, 1, 'tall');
k(5640, 1070, 344, 1, 1, 'tall');
k(5680, 1052, 366, 1, 1, 'flat');
k(5720, 1038, 366, 1, 1, 'flat');
k(5760, 1024, 366, 1, 1, 'flat');
k(5800, 1006, 382, 1, 1, 'corner');
k(5840, 997, 396, 1, 1, 'corner');
k(5880, 989, 406, 1, 1, 'snake');
k(5920, 989, 418, 1, 1, 'snake');
k(5960, 989, 430, 1, 1, 'snake');
k(6000, 994, 440, 1, 1, 'snake');
k(6040, 1004, 450, 1, 1, 'snake');
k(6080, 1014, 458, 1, 1, 'snake');
k(6120, 1022, 464, 1, 1, 'snake');
t = contact(6160, 1020, 494, 0.80, 1.20);           // shelf 5, 6200
k(6240, 1020, 472);
k(6280, 1030, 472);
k(6320, 1040, 472);

// The drawn flat slot and the bow-tie exit at the shelf edge.
k(6360, 1040, 488, 1, 1, 'slot');
k(6400, 1062, 488, 1, 1, 'slot');
k(6440, 1084, 488, 1, 1, 'slot');
k(6480, 1106, 488, 1, 1, 'slot');
k(6520, 1128, 488, 1, 1, 'slot');
k(6560, 1140, 488, 1, 1, 'exit');
k(6600, 1140, 488, 1, 1, 'exit');
k(6640, 1140, 484, 1.80, 0.50);
k(6680, 1140, 479, 1.40, 0.70);
k(6720, 1140, 489, 1.05, 0.95);
k(6760, 1140, 489);

// Chute, gate 6, the bowl.
k(6800, 1180, 528);
k(6840, 1220, 593);
k(6880, 1245, 672);
t = contact(6920, 1242, 745, 0.85, 1.15);           // 6960, y 726.3
for (let i = 0; i < 11; i++) k(7000 + i * 40, 1230 - i * 11, 723);
air(7400, 1120, 723, 7560, 1066, 758, 1, 1);        // 7560
t = contact(7560, 1066, 780, 0.80, 1.20);           // 7600, y 762.4
const bowl = [
  [7640, 1040], [7680, 1012], [7720, 984], [7760, 956], [7800, 928],
  [7840, 904], [7880, 884], [7920, 868], [7960, 856], [8000, 848],
  [8040, 842], [8080, 838], [8120, 836],
];
bowl.forEach(([t2, x], i) => k(t2, x, i === 0 ? 758.6 : 758));
k(8160, 836, 758);
k(8200, 836, 758);
k(8240, 836, 760.5, 1.22, 0.78);
k(8280, 836, 763.0, 1.28, 0.72);

// LAUNCH: up-left, one gravity, through the pad, the gate-4 lip and the canopy.
const launchX = 268.7;
const shapes = [[0.80, 1.25], [0.83, 1.22], [0.86, 1.18], [0.90, 1.12], [0.94, 1.06], [0.97, 1.03]];
for (let i = 1; i <= 45; i++) {
  const t2 = 8280 + i * 40, s = (t2 - 8280) / 1000;
  const x = 836 - launchX * s;
  const y = 763 - 2600 * s + 0.5 * G * s * s;
  const sh = i <= 6 ? shapes[i - 1] : [1, 1];
  k(t2, x, y, sh[0], sh[1]);
}

// STAGE 7. Land at 7, anticipate, drop to the bottom floor, run left, then
// the big arc up through 8, the wall, the stair and back to 1 inside the frame.
k(10120, 344, 695.5, 1.18, 0.84);
k(10160, 344, 693.0, 1.10, 0.90);
k(10200, 344, 693.0, 1.22, 0.78);
k(10240, 344, 693.0, 1.22, 0.78);
air(10240, 344, 693, 10600, 180, 816.4, 0.98, 1.02);
t = contact(10600, 180, 834, 0.80, 1.20);           // 10640
k(10680, 160, 812);
k(10720, 140, 812);
air(10720, 140, 812, 11120, 253, 455, 0.96, 1.04);  // 11120, through 8
k(11120, 253, 455, 1.08, 0.94);
k(11160, 248, 450, 1.10, 0.92);
// Turn at 8 and travel up the left side.
k(11200, 238, 444);
k(11240, 222, 436);
k(11280, 202, 428);
k(11320, 180, 418);
k(11360, 158, 408);
k(11400, 136, 402);
k(11440, 114, 400, 0.78, 1.12);                     // wall contact
k(11480, 112, 400, 0.82, 1.08);
air(11480, 112, 400, 11800, 170, 192.4, 0.94, 1.06); // spring to the stair
t = contact(11800, 170, 210, 0.80, 1.20);           // 11840
air(11840, 170, 190.2, 12040, 140, 88);             // hop into gate 1
k(12040, 140, 88, 0.97, 1.03);
k(12080, 140, 80, 0.95, 1.05);
k(12120, 140, 80);
k(12160, 140, 80);
k(12200, 140, 80);

// --- checks
for (let i = 1; i < P.length; i++) {
  if (P[i][0] <= P[i - 1][0]) throw new Error('time order at ' + i + ': ' + P[i][0]);
}
const last = P[P.length - 1][0];
if (last !== 12200) throw new Error('unexpected duration ' + last);

const ballKeys = P.map(([t2, x, y, sx, sy]) => ({
  t: t2, translate: [x, y], scale: [sx, sy], easing: 'linear',
}));

// Rotation: roll follows horizontal travel, then a slow correction over the
// return so the last pose is a whole turn and the loop seam matches the start.
let ang = 0;
const angles = P.map(([t2, x], i) => {
  if (i > 0) ang += (x - P[i - 1][1]) * 2.2;
  return ang;
});
const i7 = P.findIndex(([t2]) => t2 === 10120);
const iGate = P.findIndex(([t2]) => t2 === 12040);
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

// Opacity switches for the drawn poses; hold keeps each value to the next key.
function poseTrack(name) {
  const out = [];
  let last = null;
  for (const [t2, , , , , p] of P) {
    const v = (p || null) === name ? 1 : 0;
    if (v !== last) {
      out.push({ t: t2, value: v, easing: 'hold' });
      last = v;
    }
  }
  if (!out.length || out[0].t !== 0) out.unshift({ t: 0, value: 0, easing: 'hold' });
  return out;
}

const springKeys = [
  [0, 0], [4400, 0], [4440, 4], [4480, 8], [4520, 5], [4560, -2], [4600, 1], [4640, 0],
  [8320, 0], [8360, -6], [8400, 0],
].map(([t2, y]) => ({ t: t2, translate: [0, y], easing: 'linear' }));

const flashT = [
  [0, 0.7], [8260, 0.7], [8320, 1.15], [8360, 1.35], [8400, 1.50], [8440, 1.60],
].map(([t2, s]) => ({ t: t2, translate: [836, 744], scale: s, easing: 'linear' }));

const flashO = [
  [0, 0], [8260, 0], [8320, 1], [8360, 0.8], [8400, 0.3], [8440, 0],
].map(([t2, v]) => ({ t: t2, value: v, easing: 'linear' }));

function opacity(keys) {
  return keys.map(([t2, v]) => ({ t: t2, value: v, easing: 'linear' }));
}

const scene = {
  version: 1,
  canvas: { w: 680, h: 440, bg: '#f4f1e8', fps: 25 },
  timing: { loop: 'once', rate: 1.0 },
  tracks: [
    { id: 'ball', kind: 'svg.transform', src: 'scene-6.svg#ball', keys: ballKeys },
    { id: 'dot', kind: 'svg.transform', src: 'scene-6.svg#dot', keys: dotKeys },
    { id: 'dot-o', kind: 'svg.opacity', src: 'scene-6.svg#dot', keys: poseTrack(null) },
    { id: 'round-o', kind: 'svg.opacity', src: 'scene-6.svg#round', keys: poseTrack(null) },
    { id: 'tall-o', kind: 'svg.opacity', src: 'scene-6.svg#squeezeTall', keys: poseTrack('tall') },
    { id: 'flat-o', kind: 'svg.opacity', src: 'scene-6.svg#squeezeFlat', keys: poseTrack('flat') },
    { id: 'corner-o', kind: 'svg.opacity', src: 'scene-6.svg#squeezeCorner', keys: poseTrack('corner') },
    { id: 'snake-o', kind: 'svg.opacity', src: 'scene-6.svg#squeezeSnake', keys: poseTrack('snake') },
    { id: 'slot-o', kind: 'svg.opacity', src: 'scene-6.svg#squeezeSlot', keys: poseTrack('slot') },
    { id: 'exit-o', kind: 'svg.opacity', src: 'scene-6.svg#squeezeExit', keys: poseTrack('exit') },
    { id: 'spring', kind: 'svg.transform', src: 'scene-6.svg#springPlate', keys: springKeys },
    { id: 'flash-t', kind: 'svg.transform', src: 'scene-6.svg#flash', keys: flashT },
    { id: 'flash-o', kind: 'svg.opacity', src: 'scene-6.svg#flash', keys: flashO },
    { id: 'burst-pad', kind: 'svg.opacity', src: 'scene-6.svg#burstPad', keys: opacity([[0, 0], [8320, 0], [8360, 1], [8400, 0.7], [8440, 0]]) },
    { id: 'burst-lip', kind: 'svg.opacity', src: 'scene-6.svg#burstLip', keys: opacity([[0, 0], [8520, 0], [8560, 1], [8600, 0.7], [8640, 0]]) },
    { id: 'burst-canopy', kind: 'svg.opacity', src: 'scene-6.svg#burstCanopy', keys: opacity([[0, 0], [8560, 0], [8600, 1], [8640, 0.7], [8680, 0]]) },
  ],
};

fs.writeFileSync(path.join(__dirname, 'scene-6.json'), JSON.stringify(scene, null, 1) + '\n');
console.log('keys', ballKeys.length, 'duration', last, 'dot', target);
