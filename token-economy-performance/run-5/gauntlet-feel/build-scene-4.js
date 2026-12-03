// Builds scene-4.json: version 3's motion, but the stage-5 snake goes through
// the two gaps with drawn squeeze poses (no ellipse scale), and the numbered
// sequence finishes at 8, returns to 1 and cycles. One gravity, 2800 u/s^2.
const fs = require('fs');
const path = require('path');

const G = 2800, R = 22;
const P = [];

function k(t, x, y, sx = 1, sy = 1, pose = null) {
  P.push([t, +x.toFixed(2), +y.toFixed(2), sx, sy, pose]);
}

function air(t0, x0, y0, t1, x1, y1, sx = 0.975, sy = 1.025) {
  // A roll that reaches the lip on the takeoff frame gets a crouch there: one
  // frame of squash before the ball commits, instead of rolling straight off.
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

// ENTRY: the 2.5 px terminal bounce is kept; contacts are deeper (soft body).
k(0, 140, -70);
air(0, 140, -70, 480, 140, 188, 0.95, 1.05);
let t = contact(480, 140, 210, 0.80, 1.20);
air(t, 140, 188, t + 480, 140, 188, 0.96, 1.04);
t = contact(1000, 140, 210, 0.84, 1.16);
air(t, 140, 188, t + 240, 140, 188, 0.97, 1.03);
t = contact(1280, 140, 210, 0.88, 1.12);
air(t, 140, 188, t + 120, 140, 188, 1, 1);
t = contact(1440, 140, 210, 0.90, 1.10);

// Steps to gate 2's chute; a two-frame settle and crouch at the first lip.
t = roll(t, 140, 330, 188, 15);
k(2120, 340, 188, 1.04, 0.96);
k(2160, 340, 188, 1.16, 0.84);
t = 2160;
air(t, 340, 188, t + 240, 412, 263, 0.96, 1.04);
t = contact(2400, 412, 285, 0.82, 1.18);
t = roll(t, 412, 460, 263, 4);
air(t, 460, 263, t + 240, 532, 338, 0.96, 1.04);
t = contact(2840, 532, 360, 0.82, 1.18);
// The U lip: a two-frame look before the drop.
t = roll(t, 532, 560, 338, 2);
k(3000, 570, 338, 1.04, 0.96);
k(3040, 570, 338, 1.16, 0.84);
t = 3040;

// Slide to the U, then the ramp.
air(t, 570, 338, t + 240, 629, 459, 0.97, 1.03);
t = contact(3280, 629, 481, 0.86, 1.14);
k(3360, 650, 487);
air(3360, 650, 487, 3600, 695, 578, 0.96, 1.04);
t = contact(3600, 695, 600, 0.72, 1.28);
k(3680, 716, 553);
k(3720, 736, 521);
k(3760, 756, 489);

// Plate 3.
air(3760, 756, 489, 4000, 834, 523, 0.96, 1.04);
t = contact(4000, 834, 545, 0.80, 1.20);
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
k(4760, 834, 215.2, 1.22, 0.78);
k(4800, 834, 217.6, 1.11, 0.89);

// Ceiling drop, shelf L, wall, then the two-gap snake at 5.
air(4800, 834, 220, 5040, 1000, 298, 0.98, 1.02);
t = contact(5040, 1000, 320, 0.80, 1.20);
k(5120, 1015, 295); k(5160, 1030, 296); k(5200, 1042, 302);
air(5200, 1042, 302, 5280, 1073.7, 309, 1, 1);
k(5280, 1073.7, 309, 0.74, 1.18);
k(5320, 1074, 309, 0.76, 1.16);

// Upper gap: squeeze down between the upper bar and the right pillar.
k(5360, 1070, 316, 1, 1, 'top');
k(5400, 1070, 330, 1, 1, 'top');
k(5440, 1070, 344, 1, 1, 'top');
// Channel: the wide pose between the two bars.
k(5480, 1066, 362, 1, 1, 'low');
k(5520, 1040, 366, 1, 1, 'low');
k(5560, 1010, 366, 1, 1, 'low');
k(5600, 990, 372, 1, 1, 'low');
// Lower 10-unit gap: the narrow pose down to the shelf.
k(5640, 989, 388, 1, 1, 'slot');
k(5680, 989, 402, 1, 1, 'slot');
k(5720, 989, 418, 1, 1, 'slot');
k(5760, 989, 436);
t = contact(5800, 989, 494, 0.80, 1.20);

// Shelf 5, then the chute.
k(5880, 1000, 472);
k(5920, 1030, 472);
k(5960, 1060, 472);
k(6000, 1090, 472);
k(6040, 1116, 480);
k(6080, 1140, 489, 1.05, 0.95);
k(6120, 1180, 528);
k(6160, 1220, 593);
k(6200, 1245, 672);
t = contact(6240, 1242, 745, 0.85, 1.15);
for (let i = 0; i < 11; i++) k(6320 + i * 40, 1230 - i * 11, 723);
air(6720, 1120, 723, 6880, 1066, 758, 1, 1);
t = contact(6880, 1066, 780, 0.80, 1.20);
const bowl = [
  [6960, 1040], [7000, 1012], [7040, 984], [7080, 956], [7120, 928],
  [7160, 904], [7200, 884], [7240, 868], [7280, 856], [7320, 848],
  [7360, 842], [7400, 838], [7440, 836],
];
bowl.forEach(([t2, x], i) => k(t2, x, i === 0 ? 758.6 : 758));
k(7480, 836, 758);
k(7520, 836, 758);
k(7560, 836, 760.5, 1.22, 0.78);
k(7600, 836, 763.0, 1.28, 0.72);

// LAUNCH: up-left, one gravity, through the pad, the gate-4 lip and the canopy.
const launchX = 268.7;
const shapes = [[0.80, 1.25], [0.83, 1.22], [0.86, 1.18], [0.90, 1.12], [0.94, 1.06], [0.97, 1.03]];
for (let i = 1; i <= 45; i++) {
  const t2 = 7600 + i * 40, s = (t2 - 7600) / 1000;
  const x = 836 - launchX * s;
  const y = 763 - 2600 * s + 0.5 * G * s * s;
  const sh = i <= 6 ? shapes[i - 1] : [1, 1];
  k(t2, x, y, sh[0], sh[1]);
}

// Gate 7 landing, the leap to 8, then the climb back to 1 for the cycle.
k(9440, 344, 695.5, 1.18, 0.84);
k(9480, 344, 693.0, 1.14, 0.86);
air(9520, 344, 693, 9880, 250, 455, 0.98, 1.02);
k(9920, 250, 455, 1.18, 0.82);
air(9920, 250, 455, 10560, 140, -70, 0.98, 1.02);
k(10560, 140, -70);

// --- checks
for (let i = 1; i < P.length; i++) {
  if (P[i][0] <= P[i - 1][0]) throw new Error('time order at ' + i + ': ' + P[i][0]);
}
const last = P[P.length - 1][0];
if (last !== 10560) throw new Error('unexpected duration ' + last);

const ballKeys = P.map(([t2, x, y, sx, sy]) => ({
  t: t2, translate: [x, y], scale: [sx, sy], easing: 'linear',
}));

let ang = 0;
const dotKeys = P.map(([t2, x, y, sx, sy], i) => {
  if (i > 0) ang += (x - P[i - 1][1]) * 2.2;
  return { t: t2, translate: [x, y], rotate: +ang.toFixed(1), scale: [sx, sy], easing: 'linear' };
});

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
  [0, 0], [4240, 0], [4280, 4], [4320, 8], [4360, 5], [4400, -2], [4440, 1], [4480, 0],
  [7640, 0], [7680, -6], [7720, 0],
].map(([t2, y]) => ({ t: t2, translate: [0, y], easing: 'linear' }));

const flashT = [
  [0, 0.7], [7580, 0.7], [7640, 1.15], [7680, 1.35], [7720, 1.50], [7760, 1.60],
].map(([t2, s]) => ({ t: t2, translate: [836, 744], scale: s, easing: 'linear' }));

const flashO = [
  [0, 0], [7580, 0], [7640, 1], [7680, 0.8], [7720, 0.3], [7760, 0],
].map(([t2, v]) => ({ t: t2, value: v, easing: 'linear' }));

function opacity(keys) {
  return keys.map(([t2, v]) => ({ t: t2, value: v, easing: 'linear' }));
}

const scene = {
  version: 1,
  canvas: { w: 680, h: 440, bg: '#f4f1e8', fps: 25 },
  timing: { loop: 'once', rate: 1.0 },
  tracks: [
    { id: 'ball', kind: 'svg.transform', src: 'scene-4.svg#ball', keys: ballKeys },
    { id: 'dot', kind: 'svg.transform', src: 'scene-4.svg#dot', keys: dotKeys },
    { id: 'dot-o', kind: 'svg.opacity', src: 'scene-4.svg#dot', keys: poseTrack(null) },
    { id: 'round-o', kind: 'svg.opacity', src: 'scene-4.svg#round', keys: poseTrack(null) },
    { id: 'top-o', kind: 'svg.opacity', src: 'scene-4.svg#squeezeTop', keys: poseTrack('top') },
    { id: 'low-o', kind: 'svg.opacity', src: 'scene-4.svg#squeezeLow', keys: poseTrack('low') },
    { id: 'slot-o', kind: 'svg.opacity', src: 'scene-4.svg#squeezeSlot', keys: poseTrack('slot') },
    { id: 'spring', kind: 'svg.transform', src: 'scene-4.svg#springPlate', keys: springKeys },
    { id: 'flash-t', kind: 'svg.transform', src: 'scene-4.svg#flash', keys: flashT },
    { id: 'flash-o', kind: 'svg.opacity', src: 'scene-4.svg#flash', keys: flashO },
    { id: 'burst-pad', kind: 'svg.opacity', src: 'scene-4.svg#burstPad', keys: opacity([[0, 0], [7640, 0], [7680, 1], [7720, 0.7], [7760, 0]]) },
    { id: 'burst-lip', kind: 'svg.opacity', src: 'scene-4.svg#burstLip', keys: opacity([[0, 0], [7840, 0], [7880, 1], [7920, 0.7], [7960, 0]]) },
    { id: 'burst-canopy', kind: 'svg.opacity', src: 'scene-4.svg#burstCanopy', keys: opacity([[0, 0], [7880, 0], [7920, 1], [7960, 0.7], [8000, 0]]) },
  ],
};

fs.writeFileSync(path.join(__dirname, 'scene-4.json'), JSON.stringify(scene, null, 1) + '\n');
console.log('keys', ballKeys.length, 'duration', last);
