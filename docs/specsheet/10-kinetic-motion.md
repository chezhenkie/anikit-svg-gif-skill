# 10-kinetic-motion

Status: implemented for ballistic and arc motion on scalar tracks. Friction, squash and stretch are not implemented, and a scene that names one is refused until a renderer draws the deformation. Surfaces and deformation are rules for drawn or baked art; the mesh kind is not implemented. Evidence and sources: docs/research/kinetic-motion.md. This part turns that report into rules the crate and the routes must satisfy.

Motion is performed, not simulated. The rules below describe the physics a viewer expects; where the move is read, a body may depart from them on purpose - anticipate longer, hang, hurry, refuse a rebound, stop dead - and the departure outranks the number when it reads as a decision. The bindings are the mechanics, not the intent: the beat is still paid, the contact still made, the face still flat. A move that bends the physics and completes its beats is correct animation; a move that keeps the physics and drops a beat is a defect.

## 10.0 The model

The skill reference's Part I is the source. This section mirrors its laws and standard values so the crate and the routes can be checked against them; sections 10.1 to 10.10 keep the implementation rules that follow.

| quantity | value | source |
|---|---|---|
| gravity, cartoon | 1400 px/s^2 | the pace the reference was tuned on |
| gravity, plausible | 981 px/s^2 | earth gravity |
| gravity modifier | 60, 80, 100, 120 percent of 1400 | four feels, 100 is the default |
| frame rate | 25 fps, 40 ms | the GIF grid at 480x270 |
| lowest readable hop | 4 frames, 4.5 px at g 1400 | even flight with the apex on a sample |
| natural bounce | height ratio 0.35 to 0.55, e 0.59 to 0.74 | the bounce reference |
| contact hold | max(40 ms, one frame) | one frame at 25 fps, one 80 or 90 ms frame at 12 |
| deformation | three frames | contact plus recovery, 10.0.6 |
| squash, rigid | 2 to 5 percent | material table |
| squash, firm | 6 to 12 percent | material table |
| squash, rubber | 18 to 30 percent | material table |
| squash, very soft | up to 38 percent | material table |
| spin | 30 degrees per frame at 25 fps | twelve poses per turn |
| friction, dry ground | 0.5 | the slide worked example |
| friction, polished floor | 0.2 | measured range |
| friction, ice | 0.05 | measured range |
| friction, rubber on dry ground | 0.8 | measured range |

### 10.0.1 Units and the frame grid

Pixels, seconds and pixels per second squared. The default is 25 fps, one frame 40 ms on a 10 ms grid; at 12 fps hold the milliseconds and halve the frame counts, so the delay runs 80, 90, 80 in each 250 ms. A move carries a frame count as well as a duration. The last sample starts one frame before the duration and holds to it, so a key at the duration is never drawn. In a rest-to-rest move the first and last gap between frames is at most 30 percent of the largest gap; a move that starts or ends at speed is judged at the seam instead.

### 10.0.2 Gravity and the fall

Distance is half g t squared, speed is g t, and the time to fall d is the square root of 2 d over g; the last frame is the fastest. At 25 fps the first frame of a fall moves 1.1 px at g 1400, the smallest step of a fall. Gravity is one scene value: 1400 for cartoon, 981 for plausible. The gravity modifier is planned for the tween route: `--gravity 60|80|100|120`, a percent of 1400 with 100 as the default, applied to every ballistic segment; any other value is refused with the four named. Not built.

### 10.0.3 Momentum and impact

Mass cancels in free fall. A heavier body does not fall faster and does not bounce higher; it holds contact longer, anticipates longer and deforms by the material. Impact speed is the launch speed for the next flight, mirrored, so the flight up and the flight down take the same time. One launch energy per move.

### 10.0.4 Restitution and the decay

Heights fall by e squared and intervals by e, so the decay is geometric in time and height. A height ratio of 0.35 to 0.55 reads natural, which is e 0.59 to 0.74; the cartoon 0.5 gives 0.25. Above 0.7 reads mechanical and below 0.2 reads like sand. The count follows the decay until the next hop would be unreadable; a scene that cannot spend the frames cuts the count or lowers e and names that a budget choice.

### 10.0.5 The frame rung

A flight is an even number of frames, so the apex sits on a sample. At 25 fps and g 1400 the rungs are 4 frames and 4.5 px, 6 frames and 10 px, 8 frames and 18 px; below them a 2-frame hop peaks at 1.1 px with one flight sample, and a 2 to 3 px hop flies 120 ms and samples 2.24 px twice, which merges into a hang. The decay picks the rung nearest its rebound speed and the height follows the rung; the chain ends on the 4-frame rung. Each hop takes the even frame count nearest its rebound speed, so a 14 px ball dropped 161 px at e 0.9 makes ten hops over six seconds; a tail of three is a cut chain.

### 10.0.6 Contact and deformation

Contact is held for max(40 ms, one frame), and the contact pose is already deformed. The deformation spans three frames: full squash on the contact, half on the next, gone by the third; one squashed frame is a flicker. The face is flat along the contact normal, the body bulges away, area is kept and width is one over height. Squash follows the material: rigid 2 to 5 percent, firm 6 to 12, rubber 18 to 30, very soft up to 38. A solid surface stops the body at the plane; a 1 to 3 px sink is clipped and deeper travel is penetration. A body passes through only water or a breaking surface, drawn as its own event. Stretch runs along the velocity: rigid 1 to 3 percent, firm 3 to 6, rubber 8 to 15, very soft up to 25, peaking on the fastest frame and gone at an apex or a contact. A rolling body keeps continuous contact, with no held frame and no flat face, and a ramp toe is a change of surface, not an event.

### 10.0.7 Friction and planes

A slide decelerates at mu g and is exactly cubic-bezier(0.333, 0.667, 0.667, 1): 100 px at mu 0.5 and g 1400 is 374 px/s over 535 ms, and the last 20 percent of the distance takes 45 percent of the time. The table carries mu 0.5 for dry ground, 0.2 polished floor, 0.05 ice and 0.8 rubber on dry ground. A wall is a plane with a horizontal normal and the same rules; a stair edge is two planes meeting, so the contact face changes with the surface. Friction is refused on a ballistic key; the law binds drawn motion.

### 10.0.8 Bodies: weight, hardness, spin

Weight is carried by the edges of a move: anticipation 2 to 3 frames light and 6 to 10 heavy, contact hold 1 frame light and 2 to 4 heavy, overshoot 8 to 12 percent light and 2 percent heavy. Hardness sets restitution and squash together. A roll turns by the arc travelled divided by the radius, at most 30 degrees per frame at 25 fps, twelve poses per turn; above 45 degrees a mark strobes or reads as a slip and may reverse, so slow the travel, enlarge the body or raise the rate. A spin slower than the true roll is a slip and is named as a choice. At 12 fps the same speed doubles the turn per frame.

### 10.0.9 Irregular bodies and the edge frame

A body that is not round uses a simplified edge frame: a box or four to eight points measured in the direction of travel, not the art's bounding box, so the lowest corner of a plank or the rim of a wheel meets the surface. It is measured once from the first frame's alpha bounds, or the scene names it, and reused for the run. The tween route has no edge field yet.

## 10.1 Why these rules

The research changed four things about how the tween crate is designed.

- Weight is carried by the edges of a move, not the middle. Gravity is the same for every mass, so a heavy object does not fall faster; it anticipates longer, holds contact longer and overshoots less. A crate that only offers easing cannot express that, which is why a ballistic segment and a contact hold are needed.
- What a viewer reads is spacing, the gap between frames, not the curve name. Two curves with the same name can produce very different deltas, so the tests must assert delta profiles, not curve shapes.
- A spring is a reaction and a bezier is choreography. Springs are right for landings, settles and follow-through; beziers are right for entrances, exits, camera moves and anything that must close a loop. A spring's duration is emergent, which collides with a fixed frame plan, so its settle time has to be computed and capped.
- The frame budget is the real constraint. At 25 fps a two second loop is 50 frames, and one spring at Motion's 1.07 s physics fallback eats 27 of them; the crate's 400 ms default uses 10. Defaults must be short, and a chain or a spring that is still moving at the loop point is a defect.

## 10.2 Motion vocabulary

A segment produces a value over a span of time. Easing is the default case; two more kinds exist.

```rust
pub enum Motion {
    Ease(Ease),
    Ballistic(Ballistic),
    Arc { bend: f64, ease: Ease },
}
```

- `Ease` interpolates between two key values with progress 0 to 1, as specified in part 05.
- `Ballistic` owns an absolute value and ignores the end key, because a fall ends on a plane, not on a key. It compiles at prepare into flights and contact holds, so sampling stays a closed form.
- `Arc` is a quadratic through a control point offset from the chord midpoint by `bend` times the chord length. A quadratic reaches half that offset at its midpoint, so a bend of 0.1 bows a 100 px move by 5 px.
- A follow-through chain is not a segment. It reads another track through a layer binding with a `delay`, which part 07 defines: the binding samples its value track that much earlier, and `cycle` and `pingpong` wrap the lag so a periodic source stays continuous. A copied track with its keys shifted later still works where a layer is not available, but it clamps at the source end and must wrap by hand in cycle mode, and it has no spring of its own.

Ballistic fields, all compiled at prepare:

| field | unit | meaning | default |
|---|---|---|---|
| `gravity` | px/s^2 | acceleration on the value axis, positive down | 1400 |
| `v0` | px/s | initial velocity, signed | 0 |
| `plane` | px | value at which contact occurs | required |
| `restitution` | 0 to 1 | speed ratio kept at contact | 0.5 |
| `min_bounce` | px | stop when the rebound is below this | 1.0 |
| `max_speed` | px/s | terminal speed cap | 1000 |
| `contact_hold_us` | us | hold at the plane after contact; set it to one frame at the scene rate | 40000 |

A spring gains two fields, because a settle cannot be reproduced from stiffness and damping alone: `rest_delta` in pixels (0.5) and `rest_speed` in px/s (2). The explicit settle time stays, and a settle longer than 1.5 times the visual duration is capped at that length rather than refused. Under `once` the cap is harmless, because motion past the segment is not sampled. Under `cycle` the same motion crosses the seam, so a spring must reach rest by the segment end; the cap does not enforce that, so the author does.

## 10.3 Contact, bounce and settle

- Every contact reads as a held frame. The tween route reports each ballistic contact and the plan places a sample on the first grid point at or after it, then holds that sample for max(40 ms, one frame): 40 ms at 25 fps, 80 or 90 ms at 12, so a contact that falls between uniform samples is drawn rather than missed. The plane pose is on that sample when `contact_hold_us` reaches one frame at the scene rate, because a 40 ms hold covers 0.48 of a frame at 12 fps. A contact of zero frames reads as a bounce off nothing, and it is the commonest single error in a tweened bounce. The frame the face meets the plane already carries the squash, so no frame touches undeformed, and the deformation spans three frames: full squash on the contact, half on the next, gone by the third. A single squashed frame reads as a flicker. A solid surface stops the body at the plane; a keyed sink of 1 to 3 px is cut by a clip there, and deeper travel is penetration. A body passes through only where the scene means it to, through water or a breaking surface, and that is drawn as its own event.
- A rest is the settled, supported pose at the end of a move, held through the loop seam for at least 3 frame times, 120 ms at 25 fps and 250 ms at 12; one frame reads as a pause. The plan shows its last sample through the tail, so that sample must already be the settled pose. A rest is the only hold longer than one contact frame. A momentary zero velocity is not a rest: an apex or any mid-flight pose must change every frame and never repeat, so a ball that hangs at the top of a bounce is a defect.
- A one-shot action inside a loop ends on its rest and takes one of three resets, chosen rather than left to the seam: a re-arm drawn as motion, on a lower and faster arc than the action; an exit and return while the frame is empty; or a cut inside the rest, where the last and the first pose are both rests. On the tween route `loop: once` keeps the final pose before the file repeats. The reset is shorter and quieter than the action, never repeats its shape, and is named in the closing message. A cut that interrupts a beat is still a defect.
- Successive bounce heights fall by the square of restitution and the intervals fall by restitution; the sequence is geometric in time and height, never a linear spacing. A height ratio between 0.35 and 0.55 reads natural, which is restitution 0.59 to 0.74; the cartoon default of 0.5 gives 0.25. Above 0.7 it looks mechanical; below 0.2 it looks like sand. A hop shows its apex only when its flight is an even number of frames, because the samples either side of the apex must differ: at 25 fps and g 1400, 160, 240 and 320 ms fly 4.5, 10 and 18 px, while a 2 to 3 px hop flies 120 ms and samples 2.24 px twice, which merges into a hang. The decay picks the nearest rung, the height follows it, and the last hop is the 4-frame rung. The rung sets the count: each hop is the even frame count nearest its rebound speed and the chain ends on that rung, so a 14 px ball dropped 161 px at restitution 0.9 makes ten hops over six seconds. A tail of three hops is a cut chain, not a decay.
- A full decay costs frames: a 100 px drop at restitution 0.55 runs about 30 frames to rest at gravity 1400 and a 1 px minimum bounce, inside a 2 s loop at 25 fps. The count follows from the decay, not from a row. Where the scene cannot spend those frames, cut the count or lower restitution, and name that a budget choice for the scene.
- Contact squash follows the material, not the mass: rigid stone or ceramic 2 to 5 percent, firm wood or plastic 6 to 12, soft rubber 18 to 30, a very soft body up to 38, area-preserving with width = 1 / height. A heavy soft body squashes as much as a light one of the same material; weight shows in the contact hold and the anticipation.
- Squash preserves area in two dimensions: width = 1 / height. A 20 percent squash widens 25 percent. Contact squash follows the material: rigid stone or ceramic 2 to 5 percent, firm wood or plastic 6 to 12, soft rubber 18 to 30, a very soft body up to 38; not every object deforms. Stretch at speed runs along the velocity, never the canvas, and follows the same material: rigid 1 to 3 percent, firm 3 to 6, soft rubber 8 to 15, a very soft body up to 25, peaking on the fastest sample and gone at an apex or a contact, with area kept as width = 1 / height. A non-vertical path carries the stretch in a group rotated to the velocity angle, with the body and its highlight inside it. The compressed face is the contact face: the bottom on a floor, the side on a wall, the top on a ceiling, with the flattening along that normal. Squash and stretch are not implemented as kinds; a ballistic key that names either is refused, so draw the deformation into the art, or use a non-uniform scale on the tween route.
- The face rule is drawn in [contact-face.png](../../agent-skill/references/contact-face.png): a floor, a wall, a ceiling and an angled surface, each free, in contact and recovering. The face is flat along the contact normal and the body bulges away from the surface so the area is kept, whatever the shape. A bounce is a run of these contacts, each flattening the face and restoring it before the next, and a pose swap starts with the face already flat.
- A rolling body never leaves the surface, so its contact is continuous: no held frame, no flat face where the material does not deform, and no stop at a ramp toe, which is a change of surface rather than an event. The turn follows the arc travelled, not the horizontal distance: the frame-to-frame angle is the arc length divided by the radius, and it stays at or below 30 degrees at 25 fps, twelve poses per turn. Above 45 degrees a mark strobes or reads as a slip, and a repeating mark can reverse, so the scene slows the travel, enlarges the body or raises the fps. A spin slower than the true roll is a slip and is named as a choice. At 12 fps the same speed doubles the turn per frame.
- The last pixels are the tell. A slide, a spring or a soft landing ends with the final 2 to 3 px over 2 to 3 frames at 0.5 to 1 px per frame, and a move that goes 4 px then 0 reads as a snap. A bounce chain ends on its last rung instead: the ball lands from the 4-frame hop and holds, with no extra small hop.
- A slide decelerates with friction `mu`, but friction is refused. Constant deceleration is exactly `cubic-bezier(0.333, 0.667, 0.667, 1)`: for distance d, T = sqrt(2d/(mu g)) and v0 = 2d/T. At mu 0.5 and gravity 1400, 100 px needs 374 px/s over 535 ms, and the last 20 percent of the distance takes 45 percent of the time.

## 10.4 Weight

Weight is not speed. These are the cues that carry it, light against heavy:

| cue | light | heavy |
|---|---|---|
| anticipation | 2 to 3 frames, 80 to 120 ms | 6 to 10 frames, 240 to 400 ms |
| contact hold | 1 frame, 40 ms | 2 to 4 frames, 80 to 160 ms |
| overshoot | 8 to 12 percent | 2 percent |
| secondary motion | high and fast | low and slow |
| arc | drifting | short and straight |
| damping ratio | 0.4 to 0.6 | 0.8 to 1.0 |

Gravity is a scene setting, not a per-object one. A scene uses 1400 px/s^2 for a cartoon read, 981 px/s^2 for a plausible one, and holds one value throughout, because two objects falling at different rates in the same shot read as an error. At 12 fps hold the milliseconds and halve the frame counts: five frames there is 400 ms, not 200.

## 10.5 Springs and curves

- Damping ratio sets overshoot, natural frequency sets pace. 0.4 to 0.55 is playful, 0.6 to 0.75 is confident, 0.8 to 0.95 is crisp, 1.0 and above never overshoots. Frequency 8 to 12 rad/s is heavy, 15 to 25 is normal, 30 to 40 is snappy.
- Use a spring for a reaction: a landing, a settle, a follow-through, an interruption. Use a bezier for choreography: an entrance, an exit, a camera move, a loop.
- A bezier's duration is authored and a spring's is emergent, so a route with a fixed frame count prefers a bezier.
- Overshoot is not a control point value. With the second y handle at 1, writing 1.05 into the first produces 0.04 percent, not 5; y near 1.4 gives about 5.3 percent. The crate therefore measures overshoot from the evaluated curve, and the sampled value passes the end key, so the overshoot is drawn, up to a 6 px cap: a translate, or a number in pixels, is clamped six pixels past its end key and no further. Scale and rotation carry no cap, because their reach in pixels depends on the element's radius from the pivot; at radius r a scale of 6/r and a rotation of 6/r radians stay inside the same cap, so keep them small.

## 10.6 Frame rate and small motion

- 12 fps reads as drawn because each pose is held long enough to see; 25 fps reads as smooth. 24 fps is not on the 10 ms grid: it gives four 40 ms frames and one 50 ms frame in every group of six, so it is not a target.
- At 12 fps the delay runs 80, 90, 80 in each 250 ms, 83 on average, and the frame count closes the loop on the grid; use fewer links in a chain rather than longer delays.
- Positions stay sub-pixel through the tween and are snapped only at render, for text and strokes. Snapping inside the tween turns a 0.4 px per frame move into four 1 px jumps.
- A smear belongs at 25 fps, where it lasts 40 to 80 ms: one frame carrying two or three copies at 30 to 50 percent opacity, offset by the previous frame's delta. No field or renderer path exists, so draw it into the art or bake it. At 12 fps it reads as a deliberate multiple.

## 10.7 Defaults

Frames are at 25 fps; at 12 fps hold the durations and halve the frame counts.

The rows are starting values, not laws. The outcome decides, and a value cut to fit a scene's budget - fewer bounces, a smaller canvas, fewer frames - is a choice for that scene, named as a choice.

| case | travel | duration | segment | parameters | available |
|---|---|---|---|---|---|
| entrance | 4 to 60 px | 240 to 320 ms | bezier (0, 0, 0.2, 1) | 2 to 4 percent overshoot as a key, one link 40 ms | yes |
| exit | 4 to 60 px | 120 to 200 ms | bezier (0.4, 0, 1, 1) | none | yes |
| drop | 40 to 200 px | 240 to 540 ms | keyed fall or ballistic scalar | g 1400, cartoon e 0.5, bounces on even-frame flights to the 4-frame rung | yes |
| bounce | 8 to 40 px | 320 to 400 ms | spring | k 400, c 30, z 0.75, one link 40 ms | yes |
| slide | 40 to 200 px | T = sqrt(2d/(mu g)), 340 to 760 ms | cubic-bezier(0.333, 0.667, 0.667, 1) | mu 0.5, g 1400, v0 = 2d/T, one frame tail | ease only |
| shake | 2 to 4 px | 120 to 200 ms | spring layer | 4 to 6 cycles, decay 0.5, weight fade | yes |
| pulse | scale 1.00 to 1.05 | 320 to 400 ms | bezier (0.4, 0, 0.2, 1) | 2 to 5 percent | yes |
| camera | 100 to 480 px | 800 to 1600 ms | linear or (0.4, 0, 0.2, 1) | no overshoot, parallax 0.2 to 0.6 of the travel | yes |
| roll | any | the move's | keyed translate with a turn of arc length / radius | 30 degrees of turn per frame at most, no held contact | yes |

At mu 0.5 and gravity 1400 a slide of 100 px is 374 px/s over 535 ms, and the last 20 percent of the distance takes 45 percent of the time. A slide duration is rounded to a whole frame, so 535 ms at 12 fps becomes 580 ms and the last sample can sit a fraction short of the distance. The drop row carries no squash, because the field is refused, and the route refuses ballistic motion on a transform, so a falling element is keyed there. A fall time of sqrt(2h/g) often lands between frames: 100 px at g 1400 is 378 ms, so choose g or the travel to put the contact on a frame.

The roll row sets the spin, not the path: the trajectory comes from the slide, drop or keyed rows that carry the body, and the turn is applied to the same keys. A 7.5 px ball moving 4 px per frame turns just over 30 degrees, so that frame step is the limit for a marked ball.

Parallax: a layer twice as far as the foreground moves half as far; use 0.2 to 0.6 of the foreground travel for background layers and less for distant mountains, never 1.0, which reads flat. The sky and everything in it - celestial bodies such as the sun, moon, planets and stars - sits at infinity: no pan offset, and movement only if the camera turns. A repeating layer wraps one whole tile per loop, or the seam shows.

## 10.8 Failure modes and tests

| symptom | cause | fix |
|---|---|---|
| floaty | too long, gravity too low, no contact | cut 30 percent, gravity 1400, one contact frame |
| ice skating | constant rate, no plant | hold the contact, decelerate with a bezier |
| jitter | two layers on one property, or a spring near rest | one owner per property, rest delta 0.5 px |
| never settles | damping below 0.3, no settle cap | damping 0.5 or above, three overshoots maximum |
| contradicts mass | elastic on heavy, slow ease-in on light | z 0.8 to 1.0 heavy, 0.4 to 0.6 light |
| too smooth | no holds, everything overlapping | one or two frame holds, 2 to 3 px per frame |
| rest not read | a single frame of rest at the loop point | settle on the support for 3 frame times before the seam |
| reset reads as a second action | the return is drawn at the action's scale | lower and faster, shorter than the action |
| seam jump after a one-shot | no reset was chosen | re-arm, exit and return, or a cut inside the rest |
| apex freeze | repeated frames at the top of a bounce, or an odd-frame flight | the apex sits on a sample and every flight sample is a new pose; rest only on the support |
| hop too small | a 2 to 3 px hop at 25 fps | it samples its apex twice; drop it and end on the 4-frame rung |
| wheel strobes | more than 45 degrees of turn per frame | slow the travel, enlarge the body or raise the fps |
| rolling ball pauses at a toe | a held contact on a continuous contact | hold only where the body stops, and that is a rest, not a contact |
| bounce like a sine | equal heights or equal intervals | heights by e squared, intervals by e |
| pixel crawl | rounding every frame | snap at render only |
| loop seam | a spring or chain still moving | settle before the end |

Tests that pin the behaviour:

- A ballistic drop from 100 px at gravity 1400 reaches the plane within one frame of `sqrt(2h/g)`, the plan places a sample on the first grid point at or after each contact and holds it for at least one frame, and a contact that already sits on a sample leaves the plan unchanged.
- Bounce heights decay by `e^2` within 5 percent, and the intervals by `e`. A 160 ms hop at g 1400 peaks at 4.48 px with equal samples either side, a 120 ms hop samples 2.24 px twice, and the first 40 ms of a fall moves 1.12 px. The ten-hop rung count is a planning rule for drawn motion, not a crate simulation.
- A settle reaches rest delta within the stated settle time, and never exceeds three visible overshoots.
- A rest-to-rest 100 px move over 10 frames with `cubic-bezier(0.4, 0, 0.2, 1)` has first and last deltas at most 30 percent of the largest; a move that ends at speed is judged at the seam instead.
- A delayed binding lags its value track by the delay, wraps under `cycle` and `pingpong`, and clamps to the track start under `once`; the window and the weight stay in presentation time.
- A chain with damping 0.35 or above comes to rest inside the plan, and never rings at the loop point.
- Overshoot measured from the evaluated curve matches the requested percentage, and a 100 px move with about 5.3 percent overshoot samples near 105.3 px at its peak; the 6 px cap clamps a sample that passes its end key by more than six pixels, and leaves one inside the cap untouched.

## 10.9 Surfaces

Sand and water are not rigid, and at 480x270 with 100 px per metre every grain and droplet is sub-pixel: a sand grain is 0.01 to 0.05 px and a raindrop 0.2 to 0.5 px. The viewer reads the bulk: the slope, the stream, the surface line and the ring. The timeline has no particle system and no simulation step, so a pour, a splash or a wave is a drawn shape with staggered tracks.

- Sand. A pour is a 2 to 4 px ribbon that tapers 20 to 40 percent, textured with 24 to 40 dots in three size classes, 1, 1.5 and 2 px, distributed 60/30/10. A pile is a triangle whose slope is 2:3 rise to run when dry, 1:1 when damp and 1:2 when saturated, so the dry base is three times the height; at a constant feed its height grows as sqrt(t). An avalanche starts 2 to 3 degrees above repose, moves the face 2 to 4 px over 2 to 3 frames, then holds the new slope. A pour is monotone, so it is played once or starts from a seeded pile; it cannot loop by itself.
- Water. A splash runs crown, jet, droplets, rings in that order. The crown is one held pose at 25 fps, 3 to 5 drop diameters wide, and one 80 or 90 ms frame at 12 fps; the jet is 1 to 3 diameters tall and held 1 to 2 frames; 5 to 20 droplets leave staggered by 1 to 2 frames; two or three rings, 1 px thick and 1 to 2 px of amplitude, are staggered 3 to 4 frames and fade as r^-0.5. A wave band is three or four strips with their own phase, not one sine on the whole band.
- Copies. A stream, spray or foam is the main element plus two or three extra copies at 40 to 60 percent opacity, spaced by the per-frame travel, and one copy at 12 fps. Stagger them 40, 80 or 120 ms at 25 fps, or 80, 170 or 250 ms at 12 fps. The timeline has no copy field, so each copy is its own track and element.
- Palette. Material colours must be exact palette entries. Error diffusion on a 1 px dot moves the halo, so dither only areas over 4 px. The palette pass keeps at most 12 samples, so a crown or dent that lasts 1 to 2 frames can miss them; its extreme pose is added to the picks. APNG is used when colour matters.

## 10.10 Deformation

A deformation faster than the frame step is a pose swap, not a mesh. A batting net takes a 25 to 40 px dent in 1.4 to 3 frames at 25 fps and rebounds once, so three to five drawn poses on opacity holds read as a simulation, with the first pose already at full depth and already flat along the contact normal (10.3); the approach is not drawn. A 7.5 px ball at 40 m/s moves 160 px per frame and never reads as a dot: the shot starts near contact and the ball is a streak.

A slow deformation, such as a flag, cloth or jelly, is a lattice: one track of vertex offsets, projective cells, and `matrix3d` on a clipped copy of the art per cell. Four corners give the homography, which keeps shared edges straight; affine cells and two triangles per quad kink at the diagonal and are not the primitive. A 16x10 grid holds 0.5 to 1 px of error over a 300x200 panel. Where a part meets a surface, the vertices on the surface stay flat along the normal while the rest deforms, which is the contact face from 10.3. The tween route has no `mesh` kind and refuses path kinds, so this is drawn as poses or rendered frames until the kind exists. A mesh export would be baked and would not round trip through import.
