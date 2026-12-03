// Builds scene-3.json on scene-2's motion: a smaller softer ball (R 22), deeper
// contact squash, a squeeze through the 12-unit slot under the right pillar at
// stage 5, the angled launch pass-through, then the return to 7 and 8 and a
// one-shot stop on the bottom floor. One gravity (1400 px/s^2 = 2800 u/s^2).
const fs = require('fs');
const path = require('path');

const G = 2800, R = 22;
const P = [];

function k(t, x, y, sx = 1, sy = 1) {
  P.push([t, +x.toFixed(2), +y.toFixed(2), sx, sy]);
}

function air(t0, x0, y0, t1, x1, y1, sx = 0.975, sy = 1.025) {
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

// ENTRY: the 2.5 px terminal bounce is kept; contacts are deeper (soft body).
k(0, 140, -70);
air(0, 140, -70, 480, 140, 188, 0.95, 1.05);
let t = contact(480, 140, 210, 0.80, 1.20);        // 520
air(t, 140, 188, t + 480, 140, 188, 0.96, 1.04);   // 1000
t = contact(1000, 140, 210, 0.84, 1.16);           // 1040
air(t, 140, 188, t + 240, 140, 188, 0.97, 1.03);   // 1280
t = contact(1280, 140, 210, 0.88, 1.12);           // 1320
air(t, 140, 188, t + 120, 140, 188, 1, 1);         // 1440, terminal 2.5 px
t = contact(1440, 140, 210, 0.90, 1.10);           // 1480

// Steps to gate 2's chute.
t = roll(t, 140, 340, 188, 17);                    // 2160
air(t, 340, 188, t + 240, 412, 263, 0.96, 1.04);   // 2400
t = contact(2400, 412, 285, 0.82, 1.18);           // 2440
t = roll(t, 412, 460, 263, 4);                     // 2600
air(t, 460, 263, t + 240, 532, 338, 0.96, 1.04);   // 2840
t = contact(2840, 532, 360, 0.82, 1.18);           // 2880
t = roll(t, 532, 570, 338, 4);                     // 3040

// Slide to the U, then the ramp.
air(t, 570, 338, t + 240, 629, 459, 0.97, 1.03);   // 3280
t = contact(3280, 629, 481, 0.86, 1.14);           // 3320
k(3360, 650, 487);
air(3360, 650, 487, 3600, 695, 578, 0.96, 1.04);
t = contact(3600, 695, 600, 0.72, 1.28);           // 3640
k(3680, 716, 553);
k(3720, 736, 521);
k(3760, 756, 489);

// Plate 3.
air(3760, 756, 489, 4000, 834, 523, 0.96, 1.04);
t = contact(4000, 834, 545, 0.80, 1.20);           // 4040
k(4080, 834, 518, 0.98, 1.02);
k(4120, 826, 523);
k(4160, 840, 521);
k(4200, 834, 523);
k(4240, 834, 525, 1.22, 0.78);
k(4280, 834, 526, 1.26, 0.74);
k(4320, 834, 527, 1.28, 0.72);
const spring = [
  [4360, 476.2, 0.84, 1.18], [4400, 429.9, 0.88, 1.14], [4440, 388.2, 0.92, 1.08],
  [4480, 350.8, 0.96, 1.04], [4520, 318.0, 1, 1], [4560, 289.7, 1, 1],
  [4600, 265.9, 1, 1], [4640, 246.5, 1, 1], [4680, 231.5, 1, 1], [4720, 221.2, 1, 1],
];
spring.forEach(([t2, y, sx, sy]) => k(t2, 834, y, sx, sy));
k(4760, 834, 215.2, 1.22, 0.78);                   // ceiling
k(4800, 834, 217.6, 1.11, 0.89);

// Ceiling drop, shelf L, wall, shelf R, then the 5.
air(4800, 834, 220, 5040, 1000, 298, 0.98, 1.02);
t = contact(5040, 1000, 320, 0.80, 1.20);          // 5080
k(5120, 1015, 295); k(5160, 1030, 296); k(5200, 1042, 302);
air(5200, 1042, 302, 5280, 1073.7, 309, 1, 1);
k(5280, 1073.7, 309, 0.74, 1.18);
k(5320, 1074, 309, 0.76, 1.16);
air(5320, 1074, 309, 5440, 1040, 370, 1, 1);
t = contact(5440, 1040, 392, 0.80, 1.20);          // 5480
k(5520, 1026, 368); k(5560, 1010, 368); k(5600, 996, 372);
air(5600, 996, 372, 5880, 990, 472, 0.98, 1.02);
t = contact(5880, 990, 494, 0.80, 1.20);           // 5920

// THE SQUEEZE: the 12-unit slot under the right pillar (482 bottom, 494 shelf).
// The body flattens to 12 units tall and 101 wide, holds the flat pose, recovers.
k(5960, 1002, 472);
k(6000, 1014, 472);
k(6040, 1026, 472);
k(6080, 1034, 475.3, 1.15, 0.85);
k(6120, 1040, 481.9, 1.60, 0.55);
k(6160, 1045, 488.0, 2.30, 0.273);
k(6200, 1060, 488.0, 2.30, 0.273);
k(6240, 1080, 488.0, 2.30, 0.273);
k(6280, 1100, 488.0, 2.30, 0.273);
k(6320, 1117, 488.0, 2.30, 0.273);
k(6360, 1128, 487.0, 2.10, 0.320);
k(6400, 1136, 483.0, 1.80, 0.500);
k(6440, 1140, 478.6, 1.40, 0.700);

// Chute, gate 6, the bowl, the rest, the crouch.
k(6480, 1140, 489, 1.05, 0.95);
k(6520, 1180, 528);
k(6560, 1220, 593);
k(6600, 1245, 672);
t = contact(6640, 1242, 745, 0.85, 1.15);          // 6680, y 726.3
for (let i = 0; i < 11; i++) k(6720 + i * 40, 1230 - i * 11, 723);
air(7120, 1120, 723, 7280, 1066, 758, 1, 1);
t = contact(7280, 1066, 780, 0.80, 1.20);          // 7320, y 762.4
const bowl = [
  [7360, 1040], [7400, 1012], [7440, 984], [7480, 956], [7520, 928],
  [7560, 904], [7600, 884], [7640, 868], [7680, 856], [7720, 848],
  [7760, 842], [7800, 838], [7840, 836],
];
bowl.forEach(([t2, x], i) => k(t2, x, i === 0 ? 758.6 : 758));
k(7880, 836, 758);
k(7920, 836, 758);
k(7960, 836, 760.5, 1.22, 0.78);
k(8000, 836, 763.0, 1.28, 0.72);

// LAUNCH: up-left, one gravity, through the pad, the gate-4 lip and the canopy.
const launchX = 268.7;
const shapes = [[0.80, 1.25], [0.83, 1.22], [0.86, 1.18], [0.90, 1.12], [0.94, 1.06], [0.97, 1.03]];
for (let i = 1; i <= 45; i++) {
  const t2 = 8000 + i * 40, s = (t2 - 8000) / 1000;
  const x = 836 - launchX * s;
  const y = 763 - 2600 * s + 0.5 * G * s * s;
  const sh = i <= 6 ? shapes[i - 1] : [1, 1];
  k(t2, x, y, sh[0], sh[1]);
}

// Gate 7 landing, then the leap through gate 8, then the bottom floor.
k(9840, 344, 695.5, 1.18, 0.84);
k(9880, 344, 693.0, 1.08, 0.92);
const leapX = 227.6, leapY = 1156;
for (let i = 1; i <= 22; i++) {
  const t2 = 9880 + i * 40, s = (t2 - 9880) / 1000;
  k(t2, 344 - leapX * s, 693.0 - leapY * s + 0.5 * G * s * s, 0.98, 1.02);
}
k(10800, 134, 822, 1.18, 0.82);
k(10840, 134, 820, 1.09, 0.91);
k(10880, 134, 818);
k(10920, 134, 818);
k(10960, 134, 818);

// --- checks
for (let i = 1; i < P.length; i++) {
  if (P[i][0] <= P[i - 1][0]) throw new Error('time order at ' + i + ': ' + P[i][0]);
}
const last = P[P.length - 1][0];
if (last !== 10960) throw new Error('unexpected duration ' + last);

const ballKeys = P.map(([t2, x, y, sx, sy]) => ({
  t: t2, translate: [x, y], scale: [sx, sy], easing: 'linear',
}));

let ang = 0;
const dotKeys = P.map(([t2, x, y, sx, sy], i) => {
  if (i > 0) ang += (x - P[i - 1][1]) * 2.2;
  return { t: t2, translate: [x, y], rotate: +ang.toFixed(1), scale: [sx, sy], easing: 'linear' };
});

const springKeys = [
  [0, 0], [4240, 0], [4280, 4], [4320, 8], [4360, 5], [4400, -2], [4440, 1], [4480, 0],
  [8040, 0], [8080, -6], [8120, 0],
].map(([t2, y]) => ({ t: t2, translate: [0, y], easing: 'linear' }));

const flashT = [
  [0, 0.7], [7980, 0.7], [8040, 1.15], [8080, 1.35], [8120, 1.50], [8160, 1.60],
].map(([t2, s]) => ({ t: t2, translate: [836, 744], scale: s, easing: 'linear' }));

const flashO = [
  [0, 0], [7980, 0], [8040, 1], [8080, 0.8], [8120, 0.3], [8160, 0],
].map(([t2, v]) => ({ t: t2, value: v, easing: 'linear' }));

function opacity(keys) {
  return keys.map(([t2, v]) => ({ t: t2, value: v, easing: 'linear' }));
}

const scene = {
  version: 1,
  canvas: { w: 680, h: 440, bg: '#f4f1e8', fps: 25 },
  timing: { loop: 'once', rate: 1.0 },
  tracks: [
    { id: 'ball', kind: 'svg.transform', src: 'scene-3.svg#ball', keys: ballKeys },
    { id: 'dot', kind: 'svg.transform', src: 'scene-3.svg#dot', keys: dotKeys },
    { id: 'spring', kind: 'svg.transform', src: 'scene-3.svg#springPlate', keys: springKeys },
    { id: 'flash-t', kind: 'svg.transform', src: 'scene-3.svg#flash', keys: flashT },
    { id: 'flash-o', kind: 'svg.opacity', src: 'scene-3.svg#flash', keys: flashO },
    { id: 'burst-pad', kind: 'svg.opacity', src: 'scene-3.svg#burstPad', keys: opacity([[0, 0], [8040, 0], [8080, 1], [8120, 0.7], [8160, 0]]) },
    { id: 'burst-lip', kind: 'svg.opacity', src: 'scene-3.svg#burstLip', keys: opacity([[0, 0], [8240, 0], [8280, 1], [8320, 0.7], [8360, 0]]) },
    { id: 'burst-canopy', kind: 'svg.opacity', src: 'scene-3.svg#burstCanopy', keys: opacity([[0, 0], [8280, 0], [8320, 1], [8360, 0.7], [8400, 0]]) },
  ],
};

fs.writeFileSync(path.join(__dirname, 'scene-3.json'), JSON.stringify(scene, null, 1) + '\n');
console.log('keys', ballKeys.length, 'duration', last);
