// Builds scene-2.json: one gravity (1400 px/s^2 = 2800 units/s^2), a decayed
// entry bounce with a 2.5 px terminal bounce, the corrected 5 shelf contact, and
// a launch slow enough to draw its pass through the pad, the gate-4 lip and the canopy.
const fs = require('fs');
const path = require('path');

const G = 2800;       // units/s^2, 1400 px/s^2 at the 680x440 canvas
const R = 26;
const P = [];

function k(t, x, y, sx = 1, sy = 1) {
  P.push([t, +x.toFixed(2), +y.toFixed(2), sx, sy]);
}

// Parabolic arc on the one gravity. y0/y1 are rest centres; contact keys carry the squash.
function air(t0, x0, y0, t1, x1, y1, sx = 0.985, sy = 1.015) {
  const T = (t1 - t0) / 1000;
  if (T <= 0) return;
  const vx = (x1 - x0) / T;
  const vy = ((y1 - y0) - 0.5 * G * T * T) / T;
  for (let t = t0 + 40; t <= t1 - 40; t += 40) {
    const s = (t - t0) / 1000;
    k(t, x0 + vx * s, y0 + vy * s + 0.5 * G * s * s, sx, sy);
  }
}

// Floor contact: arrival squash, then a 40 ms hold of the contact.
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

// ENTRY: vertical fall, three decaying bounces (67.8, 20.2, 5.0 units), terminal 2.5 px.
k(0, 140, -70);
air(0, 140, -70, 480, 140, 184, 0.96, 1.04);
let t = contact(480, 140, 210, 0.84, 1.16);       // 520
air(t, 140, 184, t + 480, 140, 184, 0.97, 1.03);  // 1000, bounce 1
t = contact(1000, 140, 210, 0.90, 1.10);          // 1040
air(t, 140, 184, t + 240, 140, 184, 0.98, 1.02);  // 1280, bounce 2
t = contact(1280, 140, 210, 0.92, 1.08);          // 1320
air(t, 140, 184, t + 120, 140, 184, 1, 1);        // 1440, bounce 3, terminal 2.5 px
t = contact(1440, 140, 210, 0.94, 1.06);          // 1480

// Roll A to the edge, fall to B, roll B, fall to C, roll C.
t = roll(t, 140, 340, 184, 17);                   // 2160
air(t, 340, 184, t + 240, 412, 259, 0.97, 1.03);  // 2400
t = contact(2400, 412, 285, 0.90, 1.10);          // 2440
t = roll(t, 412, 460, 259, 4);                    // 2600
air(t, 460, 259, t + 240, 532, 334, 0.97, 1.03);  // 2840
t = contact(2840, 532, 360, 0.90, 1.10);          // 2880
t = roll(t, 532, 570, 334, 4);                    // 3040

// C to the slide, land on the incline, roll to the lip, drop into the U.
air(t, 570, 334, t + 240, 629, 455, 0.98, 1.02);  // 3280
t = contact(3280, 629, 481, 0.93, 1.07);          // 3320
k(3360, 650, 484);
air(3360, 650, 484, 3600, 695, 574, 0.97, 1.03);
t = contact(3600, 695, 600, 0.80, 1.20);          // 3640
k(3680, 716, 548);
k(3720, 736, 515);
k(3760, 756, 488);

// Hop to plate 3: rebound, wobble, crouch, spring.
air(3760, 756, 488, 4000, 834, 519, 0.97, 1.03);
t = contact(4000, 834, 545, 0.90, 1.10);          // 4040
k(4080, 834, 516, 0.98, 1.02);
k(4120, 826, 521);
k(4160, 840, 519);
k(4200, 834, 521);
k(4240, 834, 523, 1.12, 0.88);
k(4280, 834, 524, 1.16, 0.84);
k(4320, 834, 525, 1.18, 0.82);
const spring = [
  [4360, 475.2, 0.86, 1.16], [4400, 429.7, 0.90, 1.12], [4440, 388.6, 0.94, 1.06],
  [4480, 352.0, 0.97, 1.03], [4520, 319.8, 1, 1], [4560, 292.0, 1, 1],
  [4600, 268.8, 1, 1], [4640, 249.8, 1, 1], [4680, 235.5, 1, 1], [4720, 225.8, 1, 1],
];
spring.forEach(([t2, y, sx, sy]) => k(t2, 834, y, sx, sy));
k(4760, 834, 220.4, 1.14, 0.86);                  // ceiling contact
k(4800, 834, 221.4, 1.10, 0.90);                  // hold

// Ceiling to shelf L: the first frames are the hesitation, then the drop.
air(4800, 834, 224, 5040, 1000, 294, 0.99, 1.01);
t = contact(5040, 1000, 320, 0.90, 1.10);         // 5080
k(5120, 1015, 293); k(5160, 1030, 294); k(5200, 1042, 300);
air(5200, 1042, 300, 5280, 1067.6, 309, 1, 1);
k(5280, 1067.6, 309, 0.86, 1.12);                 // wall contact
k(5320, 1067.6, 309, 0.88, 1.10);                 // hold
air(5320, 1067.6, 309, 5440, 1040, 366, 1, 1);
t = contact(5440, 1040, 392, 0.90, 1.10);         // 5480
k(5520, 1026, 366); k(5560, 1010, 366); k(5600, 996, 370);

// Shelf R to shelf 5: 470.6 = 494 - 26*0.90, the corrected contact.
air(5600, 996, 370, 5880, 990, 468, 0.99, 1.01);
t = contact(5880, 990, 494, 0.90, 1.10);          // 5920
for (let i = 0; i < 13; i++) k(5960 + i * 40, 1002 + i * 11.5, 468);

// Chute and the 6 ledge.
k(6480, 1140, 485); k(6520, 1180, 524); k(6560, 1220, 589); k(6600, 1245, 668);
t = contact(6640, 1242, 745, 0.92, 1.08);         // 6680, y 721.1
for (let i = 0; i < 11; i++) k(6720 + i * 40, 1230 - i * 11, 719);

// Ledge 6 to the bowl, then the decelerating run to the mouth.
air(7120, 1120, 719, 7280, 1066, 754, 1, 1);
t = contact(7280, 1066, 780, 0.90, 1.10);         // 7320
const bowl = [
  [7360, 1040], [7400, 1012], [7440, 984], [7480, 956], [7520, 928],
  [7560, 904], [7600, 884], [7640, 868], [7680, 856], [7720, 848],
  [7760, 842], [7800, 838], [7840, 836],
];
bowl.forEach(([t2, x], i) => k(t2, x, i === 0 ? 754.6 : 754));

// Three-frame rest, then the crouch.
k(7880, 836, 754);
k(7920, 836, 754);
k(7960, 836, 756.5, 1.12, 0.88);
k(8000, 836, 759, 1.18, 0.82);

// Launch: one gravity, 2600 units/s up, 25 percent stretch, visible at every crossing.
const launch = [
  [8040, 657.2, 0.80, 1.25], [8080, 560.0, 0.83, 1.22], [8120, 467.2, 0.86, 1.18],
  [8160, 378.8, 0.90, 1.12], [8200, 295.0, 0.94, 1.06], [8240, 215.6, 0.97, 1.03],
  [8280, 140.8, 1, 1], [8320, 70.4, 1, 1], [8360, 4.4, 1, 1],
  [8400, -57.2, 1, 1], [8440, -114.4, 1, 1], [8480, -166.0, 1, 1],
];
launch.forEach(([t2, y, sx, sy]) => k(t2, 836, y, sx, sy));

// --- checks
for (let i = 1; i < P.length; i++) {
  if (P[i][0] <= P[i - 1][0]) throw new Error('time order at ' + i + ': ' + P[i][0]);
}
const last = P[P.length - 1][0];
if (last !== 8480) throw new Error('unexpected duration ' + last);

// --- tracks
const ballKeys = P.map(([t2, x, y, sx, sy]) => ({
  t: t2, translate: [x, y], scale: [sx, sy], easing: 'linear',
}));

let ang = 0;
const dotKeys = P.map(([t2, x, y], i) => {
  if (i > 0) ang += (x - P[i - 1][1]) * 2.2;
  return { t: t2, translate: [x, y], rotate: +ang.toFixed(1), easing: 'linear' };
});

const springKeys = [
  [0, 0], [4240, 0], [4280, 4], [4320, 8], [4360, 5], [4400, -2], [4440, 1], [4480, 0],
  [8040, 0], [8080, -6], [8120, 0],
].map(([t2, y]) => ({ t: t2, translate: [0, y], easing: 'linear' }));

const flashT = [
  [0, 0.7], [8000, 0.7], [8040, 1.15], [8080, 1.35], [8120, 1.50], [8160, 1.60],
].map(([t2, s]) => ({ t: t2, translate: [836, 744], scale: s, easing: 'linear' }));

const flashO = [
  [0, 0], [8000, 0], [8040, 1], [8080, 0.8], [8120, 0.3], [8160, 0],
].map(([t2, v]) => ({ t: t2, value: v, easing: 'linear' }));

function opacity(keys) {
  return keys.map(([t2, v]) => ({ t: t2, value: v, easing: 'linear' }));
}

const scene = {
  version: 1,
  canvas: { w: 680, h: 440, bg: '#f4f1e8', fps: 25 },
  timing: { loop: 'once', rate: 1.0 },
  tracks: [
    { id: 'ball', kind: 'svg.transform', src: 'scene-2.svg#ball', keys: ballKeys },
    { id: 'dot', kind: 'svg.transform', src: 'scene-2.svg#dot', keys: dotKeys },
    { id: 'spring', kind: 'svg.transform', src: 'scene-2.svg#springPlate', keys: springKeys },
    { id: 'flash-t', kind: 'svg.transform', src: 'scene-2.svg#flash', keys: flashT },
    { id: 'flash-o', kind: 'svg.opacity', src: 'scene-2.svg#flash', keys: flashO },
    { id: 'burst-pad', kind: 'svg.opacity', src: 'scene-2.svg#burstPad', keys: opacity([[0, 0], [8040, 0], [8080, 1], [8120, 0.7], [8160, 0]]) },
    { id: 'burst-lip', kind: 'svg.opacity', src: 'scene-2.svg#burstLip', keys: opacity([[0, 0], [8200, 0], [8240, 1], [8280, 0.7], [8320, 0]]) },
    { id: 'burst-canopy', kind: 'svg.opacity', src: 'scene-2.svg#burstCanopy', keys: opacity([[0, 0], [8240, 0], [8280, 1], [8320, 0.7], [8360, 0]]) },
  ],
};

fs.writeFileSync(path.join(__dirname, 'scene-2.json'), JSON.stringify(scene, null, 1) + '\n');
console.log('keys', ballKeys.length, 'duration', last);
