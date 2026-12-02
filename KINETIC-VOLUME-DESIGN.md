# Kinetic volume design

The motion reference is a list of rules. This note fixes its replacement: one volume in two parts, the model first and the touches second, with a single table of standard values. The rules survive as statements derived from a law or a measured value, never as an unordered collection.

## Where it lives

- Part I and the standard table replace the body of `agent-skill/references/kinetic-motion.md`; the closing checklist follows Part II and keeps its five checks.
- `docs/specsheet/10-kinetic-motion.md` mirrors the model and keeps every number; part 05 keeps the arithmetic that the model references.
- `agent-skill/SKILL.md` keeps the pointer, the workflow and the one-line contact guidance; no part of the volume is duplicated there.
- Both skill references are still read on every job, so the volume must stay a working document, not a textbook.
- A rule edit is committed without a version bump; the volume lands with the next cut.

## Part I - the model

Part I answers why, before any number. Each section states the law, then the values that follow from it.

### 1. Units and the frame grid

Pixels, seconds and pixels per second squared. The default 25 fps, one frame 40 ms, the 10 ms delay grid, and the rule that lower rates hold the milliseconds and halve the frame counts. Distances are read in body diameters as well as pixels, because the eye judges a fall and a hop against the object that makes them.

### 2. Gravity and the fall

Every body falls at the same rate. From rest, distance is half g t squared and speed is g t, so the time to fall d is the square root of 2 d over g and the last frame is the fastest. At 25 fps the first frame of a fall moves g dt squared over 2, which is 1.1 px at g 1400, and that is the smallest step of a fall, not an accident. Gravity is a scene value: 1400 for cartoon, 981 for plausible, one value for the whole shot.

### 3. Momentum and impact

Mass cancels in free fall. A heavier body does not fall faster and does not bounce higher; it holds contact longer, anticipates longer and deforms by the material. Impact speed is the launch speed for the next flight, mirrored, so the flight up and the flight down take the same time.

### 4. Restitution and the decay

A bounce keeps the fraction e of the impact speed. Heights therefore fall by e squared and intervals by e: the sequence is geometric in time and height. A height ratio of 0.35 to 0.55 reads natural, which is e 0.59 to 0.74; the cartoon 0.5 gives 0.25. The count is not a budget: it follows from the decay until the next hop would be unreadable.

### 5. The frame rung

A flight is an even number of frames, so the apex sits on a sample and the frames either side of it differ. At 25 fps and g 1400 the rungs are 4 frames and 4.5 px, 6 frames and 10 px, 8 frames and 18 px; a 2-frame hop is 1.1 px and samples twice, which merges into a hang. The decay picks the rung nearest its rebound speed and the height follows the rung. The chain ends on the 4-frame rung, because that is the last readable hop. Worked example: a 14 px ball dropped 161 px at e 0.9 makes ten hops over six seconds; a tail of three hops is a cut chain, not a decay.

### 6. Contact and deformation

Contact is a held frame of max(40 ms, one frame), and the contact pose is already deformed. The deformation spans three frames: full squash on the contact, half on the next, gone by the third. One squashed frame is a flicker. The face is flat along the contact normal and the body bulges away from it, keeping area, with width one over height. Materials: rigid 2 to 5 percent, firm 6 to 12, rubber 18 to 30, very soft up to 38. A solid surface stops the body at the plane; a keyed sink of 1 to 3 px is clipped, and deeper travel is penetration.

### 7. Friction and planes

A plane has a normal, an angle and a friction coefficient mu. A slide decelerates at mu g and is exactly the cubic-bezier(0.333, 0.667, 0.667, 1): 100 px at mu 0.5 and g 1400 is 374 px per second over 535 ms, and the last 20 percent of the distance takes 45 percent of the time. A ramp toe is a change of surface, not an event, and a rolling body keeps continuous contact through it. Standard mu: dry ground 0.5, polished floor 0.2, ice 0.05, rubber on dry ground 0.8. A wall is a plane with a horizontal normal and the same rules; a stair edge is two planes meeting, so the contact face changes with the surface.

### 8. Bodies: weight, hardness, spin

Weight is carried by the edges of a move: anticipation 2 to 3 frames light and 6 to 10 heavy, contact hold 1 frame light and 2 to 4 heavy, overshoot 8 to 12 percent light and 2 percent heavy. Hardness sets restitution and the squash together, so a hard ball bounces and barely deforms while a soft one does both. Spin follows the surface: a roll turns by the arc travelled divided by the radius, at most 30 degrees per frame at 25 fps, twelve poses per turn; above 45 degrees the mark strobes and the scene slows the travel, enlarges the body or raises the rate. A spin slower than the true roll is a slip and is named as a choice.

### 9. Irregular bodies and the edge frame

A body that is not round gets a simplified edge frame: its silhouette as a box or four to eight points, measured in the direction of travel. The frame is what contacts and rolls, not the art's bounding box, so the lowest corner of a plank and the rim of a wheel are where the surface is met. The fast path measures it once from the first captured frame's alpha bounds, or the scene names a box or polygon; either way it is computed once and reused for the run. The tween route has no `edge` field yet: a scene names the frame in its art or the renderer measures the SVG bounds. A field is a later decision, not this one.

## Standard values

One table, at the head of Part I, each row a quantity, a value and where it comes from. The laws of Part I must be able to produce every value in the table; a row that cannot is a measured constant and says so.

| quantity | value | source |
|---|---|---|
| gravity, cartoon | 1400 px/s^2 | the pace the reference was tuned on |
| gravity, plausible | 981 px/s^2 | earth gravity |
| gravity modifier | 60, 80, 100, 120 percent of 1400 | four feels, 100 is the default |
| frame rate | 25 fps, 40 ms | the GIF grid at 480x270 |
| lowest readable hop | 4 frames, 4.5 px at g 1400 | even flight with the apex on a sample |
| natural bounce | height ratio 0.35 to 0.55, e 0.59 to 0.74 | the bounce reference |
| contact hold | max(40 ms, one frame) | one frame at 25 fps, two at 12 |
| deformation | three frames | contact plus recovery, see 10.3 |
| squash, rigid | 2 to 5 percent | material table |
| squash, firm | 6 to 12 percent | material table |
| squash, rubber | 18 to 30 percent | material table |
| squash, very soft | up to 38 percent | material table |
| spin | 30 degrees per frame at 25 fps | twelve poses per turn |
| friction, dry ground | 0.5 | the slide worked example |
| friction, polished floor | 0.2 | measured range |
| friction, ice | 0.05 | measured range |
| friction, rubber on dry ground | 0.8 | measured range |

## Binary hooks

Two hooks belong with the volume but not in its text, and both are built later.

- The gravity modifier: `--gravity 60|80|100|120` on the tween route, default 100, read as a percent of 1400 and applied to every ballistic segment when the scene is parsed. Four settings only, because a feel is chosen, not dialled; any other value is refused with the four named. At 60 the fall is 840 px/s^2, at 120 it is 1680, so a fall that takes 12 frames at 100 takes about 16 at 60 and 11 at 120. The route prints nothing extra. Not built.
- The edge frame: section 9's box or polygon stays named in the scene or measured from the first frame until a field is decided. Not built.

## Part II - the touches

Part II is what makes a body alive once the model is right: anticipation, follow-through and overlap, the held beat, the one-shot reset, expression, squash and stretch as intent, smear and blur as renderer work, sand and water as drawn shapes. Every touch names the beat it serves and what it replaces, and no touch may excuse a missing contact or a hop that ends early.

## Rules of the rewrite

- Every Part I statement is a law, a definition or a measured value with the measurement named.
- Every number appears once in the volume; later text refers to it.
- A rule that survives from the old reference is rewritten as a consequence of a section, not copied into a list.
- Three worked examples carry the whole: the 14 px ball at e 0.9, the 100 px slide at mu 0.5, and the 20 percent squash that widens the ball by 25 percent.
- The five checks stay: fall, contact, apex, rest, seam.

## Build order

1. Write Part I and the standard values table.
2. Mirror the model in part 10 and extend the tests that pin it.
3. Rewrite Part II and the checklist on top of the model.
4. Refresh the bundle at the next cut.

## Acceptance

A reader who knows no animation can derive a bounce from Part I alone: the fall time, the impact speed, the decay, the rung and the count. A reader who knows the model can skip Part I and work from Part II and the table. Neither reader meets an unordered rule.
