# Kinetic motion

Mandatory before choosing fps, delay, easing or a preset, and before any contact, spring, chain, surface or deformation decision. Motion that reads as physical comes from spacing, contact and weight, not from a curve name. Numbers assume 480x270 at 25 fps; at 12 fps hold the milliseconds and halve the frame counts, because one frame there is 80 or 90 ms. What the timeline cannot express is listed under Not implemented yet.

Prefer the defaults table. When no row fits the move, compute it, land every value on the frame grid, and name the values you derived in the closing message.

Bodies act; they are not simulated. A body may anticipate, hang for a beat, hurry, refuse a bounce or stop dead on purpose, and a stop that reads as a decision is worth more than a true decay. That intent outranks a correct number wherever the two disagree. It never excuses a missing beat: a body that stops before its last bounce, or on a cut, reads switched off, not resting. Use this licence for the read, not the count: the curve stays continuous, the contact still happens, and the pose still sits on the plane.

## Part I - the model

Part I answers why, before any number. Each section states the law, then the values that follow from it. The laws below produce every value in the table; a row that cannot is a measured constant and says so.

| quantity | value | source |
|---|---|---|
| gravity, cartoon | 1400 px/s^2 | the pace the reference was tuned on |
| gravity, plausible | 981 px/s^2 | earth gravity |
| gravity modifier | 60, 80, 100, 120 percent of 1400 | four feels, 100 is the default |
| frame rate | 25 fps, 40 ms | the GIF grid at 480x270 |
| lowest readable hop | 4 frames, 4.5 px at g 1400 | even flight with the apex on a sample |
| natural bounce | height ratio 0.35 to 0.55, e 0.59 to 0.74 | the bounce reference |
| contact hold | max(40 ms, one frame) | one frame at 25 fps, one 80 or 90 ms frame at 12 |
| deformation | three frames | contact plus recovery, section 6 |
| squash, rigid | 2 to 5 percent | material table |
| squash, firm | 6 to 12 percent | material table |
| squash, rubber | 18 to 30 percent | material table |
| squash, very soft | up to 38 percent | material table |
| spin | 30 degrees per frame at 25 fps | twelve poses per turn |
| friction, dry ground | 0.5 | the slide worked example |
| friction, polished floor | 0.2 | measured range |
| friction, ice | 0.05 | measured range |
| friction, rubber on dry ground | 0.8 | measured range |

### 1. Units and the frame grid

Pixels, seconds and pixels per second squared. The default is 25 fps, one frame 40 ms on a 10 ms delay grid; at 12 fps hold the milliseconds and halve the frame counts, so the delay runs 80, 90, 80 in each 250 ms and a 40 ms band is under one frame. Give every move a frame count as well as a duration. The last sample sits one frame before the duration and holds to it, so a pose keyed at exactly the duration is never drawn: repeat the end pose's key one frame earlier. Read distance in body diameters as well as pixels, because the eye judges a fall and a hop against the object that makes them.

Spacing is timing: in a rest-to-rest move the first and last gap between frames is at most 30 percent of the largest gap. A 100 px move over 10 frames has a middle gap near 20 px and end gaps of 1 to 3 px. Apply the test once to the whole move, not to each bounce or settle. A move that starts or ends at speed, such as an exit or a camera pan, is not bound at that end; judge it at the seam instead.

### 2. Gravity and the fall

Every body falls at the same rate. From rest, distance is half g t squared and speed is g t, so the time to fall d is the square root of 2 d over g, and the last frame is the fastest. At 25 fps the first frame of a fall moves g dt squared over 2, which is 1.1 px at g 1400, and that is the smallest step of a fall, not an accident. Gravity is a scene value: 1400 for cartoon, 981 for plausible, one value for the whole shot. A fall time usually lands between frames: 100 px at g 1400 is 378 ms, so key 400 ms and 112 px, or choose g to fit the frame.

### 3. Momentum and impact

Mass cancels in free fall. A heavier body does not fall faster and does not bounce higher; it holds contact longer, anticipates longer and deforms by the material. Impact speed is the launch speed for the next flight, mirrored, so the flight up and the flight down take the same time. One launch energy per move.

### 4. Restitution and the decay

A bounce keeps the fraction e of the impact speed. Heights therefore fall by e squared and intervals by e: the sequence is geometric in time and height. A height ratio of 0.35 to 0.55 reads natural, which is e 0.59 to 0.74; the cartoon 0.5 gives 0.25. Above 0.7 reads mechanical; below 0.2 reads like sand. The count is not a budget: it follows from the decay until the next hop would be unreadable. Where the scene cannot spend those frames, cut the count or lower e, and name that a budget choice for the scene.

### 5. The frame rung

A flight is an even number of frames, so the apex sits on a sample and the frames either side of it differ. At 25 fps and g 1400 the rungs are 4 frames and 4.5 px, 6 frames and 10 px, 8 frames and 18 px; below them a 2-frame hop peaks at 1.1 px with one flight sample, and a 2 to 3 px hop flies 120 ms and samples 2.24 px twice, which merges into a hang. The decay picks the rung nearest its rebound speed and the height follows the rung. The chain ends on the 4-frame rung, because that is the last readable hop. The rung sets the count: each hop takes the even frame count nearest its rebound speed, so a 14 px ball dropped 161 px at e 0.9 makes ten hops over six seconds. A tail of three hops is a cut chain, not a decay.

### 6. Contact and deformation

Contact is a held frame of max(40 ms, one frame), and the contact pose is already deformed. The deformation spans three frames: full squash on the contact, half on the next, gone by the third. One squashed frame is a flicker. The face is flat along the contact normal and the body bulges away from it, keeping area, with width one over height. Materials: rigid stone or ceramic 2 to 5 percent, firm wood or plastic 6 to 12, soft rubber 18 to 30, a very soft body up to 38; not every object deforms. A solid surface stops the body at the plane; a keyed sink of 1 to 3 px is clipped, and deeper travel is penetration. A body passes through only through water or a breaking surface, and that is drawn as its own event.

In a tween plan, each ballistic contact becomes a sample on the first grid point at or after it, held for max(40 ms, one frame); set contactHold to one frame at the scene rate, 40 ms at 25 fps and 80 or 90 at 12, so the plane pose covers that sample. The frame the face meets the plane already carries the squash: a sampled transform completes its deformation on the arrival sample, so no frame touches undeformed. A contact of zero frames reads as a bounce off nothing.

A rolling body is the exception: its contact is continuous, with no held frame and no flat face where the material does not deform, and a ramp toe is a change of surface, not an event. A held frame under a rolling body is a stop.

Stretch at speed runs along the velocity, not the canvas, and follows the same material: rigid 1 to 3 percent, firm 3 to 6, soft rubber 8 to 15, a very soft body up to 25. It peaks on the fastest frame, vanishes at the apex and on the contact frame, and keeps area; a path that is not vertical carries the stretch in a group rotated to the velocity angle, with the body and its highlight inside that group. The compressed face is the contact face: the bottom on a floor, the side on a wall, the top on a ceiling. The parser refuses `squash` and `stretch`, so draw the deformation into the art or use a non-uniform scale on the tween route.

![Contact face on a floor, a wall, a ceiling and an angled surface](contact-face.png)

The figure shows a floor, a wall, a ceiling and an angled surface, each as free, contact and recovering. The orange line is the contact face, flat along the contact normal; the teal arrow is that normal; the dashed outline is the free shape. The body bulges away from the surface so the area is kept, which is why the sides of a squashed ball bow out. The rule follows the surface, not the shape: a rounded square, an irregular blob or a ball flattens the face that meets the surface and recovers in place. A bounce is a run of these contacts, each one flattening the face and restoring it before the next, and a pose-swap deformation starts with the face already flat.

### 7. Friction and planes

A plane has a normal, an angle and a friction coefficient mu. A slide decelerates at mu g and is exactly cubic-bezier(0.333, 0.667, 0.667, 1): 100 px at mu 0.5 and g 1400 is 374 px/s over 535 ms, and the last 20 percent of the distance takes 45 percent of the time. Round the duration to a whole frame: 535 ms at 12 fps becomes 580 ms, and the last sample can sit a fraction short of the distance. The standard table lists mu for dry ground, polished floor, ice and rubber on dry ground. A wall is a plane with a horizontal normal and the same rules; a stair edge is two planes meeting, so the contact face changes with the surface. A ramp toe is a change of surface, not an event, and a rolling body keeps continuous contact through it.

### 8. Bodies: weight, hardness, spin

Weight is carried by the edges of a move, not the middle: anticipation 2 to 3 frames light and 6 to 10 heavy, contact hold 1 frame light and 2 to 4 heavy, overshoot 8 to 12 percent light and 2 percent heavy. Gravity is the same for every mass; a heavy body does not fall faster, and mass does not set the bounce count. Hardness sets restitution and squash together, so a hard ball bounces and barely deforms while a soft one does both. Spin follows the surface: a roll turns by the arc travelled divided by the radius, at most 30 degrees per frame at 25 fps, twelve poses per turn; above 45 degrees a mark strobes or reads as a slip, and a repeating mark can reverse, so slow the travel, enlarge the body or raise the rate. A spin slower than the true roll is a slip and is named as a choice. At 12 fps the same speed doubles the turn per frame, because a frame carries twice the travel. A ball rolling right turns clockwise, and a mark that lands in the same place two frames apart reads as no turn at all.

### 9. Irregular bodies and the edge frame

A body that is not round gets a simplified edge frame: its silhouette as a box or four to eight points, measured in the direction of travel. The frame is what contacts and rolls, not the art's bounding box, so the lowest corner of a plank and the rim of a wheel are where the surface is met. The fast path measures it once from the first captured frame's alpha bounds, or the scene names a box or polygon; either way it is computed once and reused for the run. The tween route has no edge field yet: a scene names the frame in its art or the renderer measures the SVG bounds.

## Physics-only jobs

When a brief asks for physics only, the rules above set the read but the mechanics change. Integrate the motion and put every contact on a frame time, by solving the launch speed or by snapping within one frame, because a collision sampled between frames reverses the body off the surface. Use one launch energy. Friction is the closing parameter: tune it until the rest lands on the launch point, and when it cannot, the loop cuts and the closing message says so. Deformation follows the material, so a rigid body has none. The 2 to 3 px settle, the held contact and the flat contact face describe drawn motion and do not bind a simulated rigid body; what binds is a contact within one frame, a decay that never grows, and a seam that matches or is declared.

## Curves

Read this section before any overshoot, arc, spring-versus-bezier choice, spring damping, frequency or settle, or bezier handle, and before claiming the 6 px cap.

Overshoot is measured from the evaluated curve, not written into a control point: with the second handle at 1, y1 1.05 gives 0.04 percent and y1 1.4 gives about 5.3 percent. The 6 px cap applies to the sampled value: a translate, or a number in pixels, is clamped six pixels past its end key. Scale and rotation carry no cap because their reach depends on the element's radius, so keep them small. Where the cap and the 8 to 12 percent light-body figure disagree, the cap governs: a move longer than 75 px takes 6 px, not the percentage.

Springs are for reactions (landing, settle, follow-through, interruption); beziers are for choreography (entrance, exit, camera, loop). A spring retargets a value, a bezier hits a mark. Damping 0.4 to 0.55 is playful, 0.6 to 0.75 confident, 0.8 to 0.95 crisp, 1.0 and above never overshoots. Frequency 8 to 12 rad/s is heavy, 15 to 25 normal, 30 to 40 snappy. An arc with bend 0.1 bows a 100 px move by 5 px. One gravity per scene, from section 2.

## Chains and finish

Read this section before a copied track, echo, follow-through or opacity stagger, and before expecting a `gain` or delay field.

Follow-through is a delay: one to two frames per link (40 to 80 ms) at 25 fps, and fewer links at 12 fps rather than longer delays. Put the delay on a layer binding; `cycle` and `pingpong` wrap it, so a periodic source stays continuous. A copied track is the fallback: it has no spring, a `gain` field does not exist, and a copy clamps at the source end, so in cycle mode it must wrap modulo the duration.

Keep positions sub-pixel through the move and snap only at render. Snapping every frame turns a 0.4 px move into 1 px jumps.

The last pixels sell the weight: a slide, a spring or a soft landing ends with the final 2 to 3 px over 2 to 3 frames, at 0.5 to 1 px per frame. A bounce chain does not settle that way: its last hop is the rung that section 5 fixes, and the ball lands from it and holds. Stop a spring at 0.5 px or 2 px/s, and never let it cross the loop point. A settle is capped at 1.5 times its segment rather than refused, so in cycle mode a spring must reach rest before the segment ends.

Nothing may still be moving at the loop seam. Position and velocity must match across it: a spring or chain must be at rest, while a linear or bezier camera may carry constant velocity. A camera that pans across a repeating drawing may jump one tile at the seam, because the pixels then match; without tiling it must return to its start. A rest is the settled, supported pose at the end of a move: the body has stopped on a surface, its contact face is flat along the normal, and the last sample already shows that pose. A camera has no body: a still hold at the seam is its rest, and constant velocity across a tiled seam is the other allowed case. It is the only hold longer than one contact frame. Keep it for at least 3 frame times, 120 ms at 25 fps and 250 ms at 12, through the seam; one frame, even doubled at the seam to 80 ms, reads as a pause. An apex, a turning point or any pose mid-flight is not a rest, even where velocity is zero for an instant: every frame there must be a new pose, and a ball that hangs at the top of a bounce is a defect. A contact inside a bounce is one held frame of max(40 ms, one frame) on the surface and never becomes a rest.

A one-shot action inside a looping file owes a return. The action finishes every beat and comes to rest; the return is a separate take, chosen rather than left to the seam. Three resets exist. A re-arm draws the return as motion, on a lower arc and faster than the action, so the loop closes without a cut, and it needs room for the body to travel back. An exit and return takes the body out of frame and brings it in at the start while the frame is empty, and needs space outside the frame. A cut inside the rest holds the settled pose to the end and starts the next take from the first frame; both poses are rests, the rest hides the cut, and on the tween route `loop: once` keeps the final pose before the file repeats. Choose by what the scene has: a body that leaves the frame gets an exit and return, a body that stays and must keep moving gets a re-arm, a settled body gets the cut. The reset is shorter and quieter than the action, never repeats its shape, and is named in the closing message. A body that stops because the seam cut it is still a defect; a cut after a completed rest is a new take.

## Defaults

Read this section before overriding a row, or whenever the scene is an entrance, exit, drop, bounce, slide, roll, shake, pulse or camera.

The rows are starting values, not laws. The outcome decides, and a value cut to fit a scene's budget - fewer bounces, a smaller canvas, fewer frames - is a choice for that scene, named as a choice.

Frames are at 25 fps; at 12 fps hold the durations and halve the frame counts.

| case | travel | duration | motion | status |
|---|---|---|---|---|
| entrance | 4 to 60 px | 240 to 320 ms | bezier (0, 0, 0.2, 1), then a 2 to 4 percent overshoot key | ok; one link, 40 ms |
| exit | 4 to 60 px | 120 to 200 ms | bezier (0.4, 0, 1, 1) | ok |
| drop | 40 to 200 px | 240 to 540 ms | keyed fall or ballistic scalar, g 1400, cartoon e 0.5, bounces on even-frame flights to the 4-frame rung | ok; squash is refused |
| bounce | 8 to 40 px | 320 to 400 ms | spring, k 400, c 30 | ok; one link, 40 ms |
| slide | 40 to 200 px | T = sqrt(2d/(mu g)), 340 to 760 ms | cubic-bezier(0.333, 0.667, 0.667, 1), v0 = 2d/T | ease only; friction is refused |
| shake | 2 to 4 px | 120 to 200 ms | spring layer, 4 to 6 cycles, decay 0.5 | ok |
| pulse | scale 1.00 to 1.05 | 320 to 400 ms | bezier (0.4, 0, 0.2, 1) | ok |
| camera | 100 to 480 px | 800 to 1600 ms | linear or (0.4, 0, 0.2, 1) | ok; parallax 0.2 to 0.6 of the travel |
| roll | any | the move's | keyed turn = arc length / radius, 30 degrees per frame at most at 25 fps | ok; no held contact |

The route refuses ballistic motion on a transform, so a fall is keyed there. A fall time of sqrt(2h/g) usually lands between frames: 100 px at g 1400 is 378 ms, so key 400 ms and 112 px, or choose g to fit the frame.

The roll row sets the spin, not the path: the trajectory comes from the slide, drop or keyed rows that carry the body, and the turn is applied to the same keys. A 7.5 px ball moving 4 px per frame turns just over 30 degrees, so that frame step is the limit for a marked ball.

A slide is constant deceleration at mu 0.5 and g 1400: 100 px needs 374 px/s over 535 ms, and the last 20 percent of the distance takes 45 percent of the time. Round T to a whole frame: 535 ms at 12 fps becomes 580 ms, and the last sample can sit a fraction short of the distance.

Parallax: a layer twice as far as the foreground moves half as far; use 0.2 to 0.6 of the foreground travel for background layers and less for distant mountains, never 1.0, which reads flat. The sky and everything in it - celestial bodies such as the sun, moon, planets and stars - sits at infinity: no pan offset, and movement only if the camera turns. A repeating layer wraps one whole tile per loop, or the seam shows.

## Not implemented yet

Read this section before using or requesting friction, squash, stretch, smear, gain, mesh, particles, spatial masks, path keys or raster keys.

- `friction`, `squash`, `stretch`: refused on a ballistic key.
- `smear` and `gain`: no field exists.
- Path morphs, raster keys, ASCII grids, spatial masks: refused on the tween route.
- Particles, per-vertex meshes, simulation: not implemented.

## Surfaces

Read this section before sand, water, a pour, pile, avalanche, splash, wave, droplets, rings or staggered copies.

Sand and water are bulk shapes, not particles: at 100 px/m a grain is 0.01 to 0.05 px and a droplet 0.2 to 0.5 px, so draw the silhouette and texture it.

- Sand: a pour is a 2 to 4 px ribbon tapering 20 to 40 percent, with 24 to 40 dots of 1, 1.5 and 2 px at 60/30/10. A pile is a triangle, 2:3 rise to run (base three times the height) when dry, 1:1 damp, 1:2 saturated, and its height grows as sqrt(t). An avalanche starts 2 to 3 degrees above repose, moves the face 2 to 4 px over 2 to 3 frames, then holds the new slope. A pour is monotone, so play it once or start from a seeded pile; it cannot loop by itself.
- Water: a splash runs crown, jet, droplets, rings. The crown is one held pose at 25 fps and one 80 or 90 ms frame at 12; the jet is held 1 to 2 frames; 5 to 20 droplets leave staggered 1 to 2 frames; two or three 1 px rings fade as r^-0.5. A wave band is three or four strips with staggered phase, not one sine.
- Copies: two or three extra copies at 40 to 60 percent opacity, with the main element at full, spaced by the per-frame travel, or one copy at 12 fps. Stagger them 40, 80 or 120 ms at 25 fps and 80, 170 or 250 ms at 12. The timeline has no copy field, so each copy is its own track and element.
- Palette: material colours must be exact entries; dither only areas over 4 px; the palette keeps at most 12 samples, so include a 1 to 2 frame crown or dent in the picks. APNG when colour matters.

## Deformation

Read this section before a dent, net, cloth, flag, jelly, pose swap, or a fast small object that reads as a streak.

Fast deformation is a pose swap: a 25 to 40 px net dent completes in 1.4 to 3 frames at 25 fps and rebounds once, so three to five drawn poses on opacity holds read as a simulation, the first already at full depth and already showing the flat contact face from contact-face.png; the approach is not drawn. A 7.5 px ball at 40 m/s moves 160 px per frame and never reads as a dot: start near contact and draw a streak.

Slow deformation (flag, cloth, jelly) needs a mesh: one track of vertex offsets, projective cells about 16 by 10 for 0.5 to 1 px of error, matrix3d on clipped cell copies. A part that meets a surface uses the face in contact-face.png as a boundary: the vertices on the surface stay flat along the normal while the rest of the body deforms. The timeline has no mesh kind and refuses path kinds, so draw poses or render frames instead, and treat any mesh export as baked.

## Before delivering

Run this checklist before reporting, alongside the format validation checklist in animated-gif-considerations.md.

- Every move has a frame count, and the ends of a rest-to-rest move are slower than the middle.
- Every contact exists as a held frame on a frame time, at least max(40 ms, one frame); it is not a rest.
- No two flight frames are identical: an apex turns, never pauses, and flight never holds; only a contact frame holds.
- `contact-face.png` was opened, and every contact face is flat along the normal it meets; a bounce restores it between contacts.
- A rolling body turns by the arc it travels divided by its radius, at most 30 degrees per frame at 25 fps, and its contact is continuous: no held frame, no flat face, no stop at a ramp toe.
- Bounce flights put the apex on a sample, an even frame count at 25 fps; the last hop is that 4-frame rung (4.5 px at 25 fps), and no two flight samples share a height.
- A stop that leaves the physics early is allowed when it reads as chosen and every beat is paid; a stop before the last bounce is still a defect.
- Overshoot stays within 6 px of travel, measured at the furthest point; today keep the travel small.
- Copies are staggered by at least one frame, and the loop divides by copies times stagger.
- Nothing is still moving at the loop point; the only rest is the settled supported pose at the seam, it holds 3 frames or more, and a seam hold counts twice.
- A one-shot action names its reset in the closing message, and the reset is shorter and quieter than the action.
- The frame budget holds: 2 s at 25 fps is 50 sampled frames before merging; the stored count is lower.
- In a physics-only job, a contact within one frame, a decay that never grows and a declared seam replace the held contact, the 2 to 3 px settle and the flat face.

Full specification: docs/specsheet/10-kinetic-motion.md in the source repository.
