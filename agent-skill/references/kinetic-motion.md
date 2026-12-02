# Kinetic motion

Mandatory before choosing fps, delay, easing or a preset, and before any contact, spring, chain, surface or deformation decision. Motion that reads as physical comes from spacing, contact and weight, not from a curve name. Numbers assume 480x270 at 25 fps; at 12 fps hold the milliseconds and halve the frame counts, because one frame there is 80 or 90 ms. What the timeline cannot express is listed under Not implemented yet.

Prefer the defaults table. When no row fits the move, compute it, land every value on the frame grid, and name the values you derived in the closing message.

Bodies act; they are not simulated. A body may anticipate, hang for a beat, hurry, refuse a bounce or stop dead on purpose, and a stop that reads as a decision is worth more than a true decay. That intent outranks a correct number wherever the two disagree. It never excuses a missing beat: a body that stops before its last bounce, or on a cut, reads switched off, not resting. Use this licence for the read, not the count: the curve stays continuous, the contact still happens, and the pose still sits on the plane.

## Timing

Read this section before setting or changing fps, delay, hold, transition, duration, frame count or loop mode, and before compressing a move to 12 fps.

1. Give every move a frame count as well as a duration. At 25 fps a frame is 40 ms; at 12 fps the delay runs 80, 90, 80 in each 250 ms, so a 40 ms band is under one frame. The last sample sits one frame before the duration and holds to it, so a pose keyed at exactly the duration is never drawn: repeat the end pose's key one frame earlier, so the last sample already sits on it.
2. Spacing is timing: in a rest-to-rest move the first and last gap between frames is at most 30 percent of the largest gap. A 100 px move over 10 frames has a middle gap near 20 px and end gaps of 1 to 3 px. Apply the test once to the whole move, not to each bounce or settle. A move that starts or ends at speed, such as an exit or a camera pan, is not bound at that end; judge it at the seam instead.

## Contact and weight

Read this section before placing a landing, impact, bounce, drop, slide, roll or any held contact, and before a 12 fps plan with contacts. Look at contact-face.png before choosing the contact face on any shape.

3. Every contact is a held frame of max(40 ms, one frame): one frame at 25 fps, two for a heavy object, one frame of 80 or 90 ms at 12 fps. The tween route places a sample on the first frame at or after each ballistic contact, so a contact between uniform samples is drawn rather than missed; set `contactHold` to one frame at the scene rate so the plane pose covers that sample. A contact of zero frames reads as a bounce off nothing. The frame the face meets the plane already carries the squash: a sampled transform completes its deformation on the arrival sample, so no frame touches undeformed. The deformation spans three frames: full squash on the contact, half on the next, gone by the third. One squashed frame is a flicker; 2 to 5 percent is rigid, 6 to 12 firm, 18 to 30 rubber, up to 38 very soft. A solid surface stops the body at the plane; a keyed sink of 1 to 3 px is cut by a clip there, and deeper travel is penetration. A body passes through only where the scene means it to, through water or a breaking surface, and that is drawn as its own event.
4. Bounce heights fall by restitution squared and the intervals by restitution, so the decay is geometric, never linear. A physical ball reads at a height ratio of 0.35 to 0.55, which is restitution 0.59 to 0.74; the cartoon default of 0.5 gives 0.25. The count follows from the decay: keep bouncing while the next height reads. A hop shows its apex only when its flight is an even number of frames, because the two samples either side of the apex must differ: at 25 fps, 160, 240 and 320 ms fly 4.5, 10 and 18 px at g 1400, while a 2 to 3 px hop flies 120 ms and samples 2.24 px twice. Pick the rung nearest the height the decay asks for and let the height follow the rung; the last hop is the 4-frame rung. The rung sets the count: each hop takes the even frame count nearest its rebound speed and the chain ends on that rung, so a 14 px ball dropped 161 px at e 0.9 makes ten hops over six seconds. A tail of three hops was cut, not decayed.
5. The last pixels sell the weight: a slide, a spring or a soft landing ends with the final 2 to 3 px over 2 to 3 frames, at 0.5 to 1 px per frame. A bounce chain does not settle that way: its last hop is the rung that rule 4 fixes, and the ball lands from it and holds. Stop a spring at 0.5 px or 2 px/s, and never let it cross the loop point. A settle is capped at 1.5 times its segment rather than refused, so in cycle mode a spring must reach rest before the segment ends.
6. Squash preserves area: width = 1 / height. Contact squash follows the material: rigid stone or ceramic 2 to 5 percent, firm wood or plastic 6 to 12, soft rubber 18 to 30, a very soft body up to 38; not every object deforms. Stretch at speed runs along the velocity, not the canvas, and follows the same material: rigid 1 to 3 percent, firm 3 to 6, soft rubber 8 to 15, a very soft body up to 25. It peaks on the fastest frame, vanishes at the apex and on the contact frame, and keeps area; a path that is not vertical carries the stretch in a group rotated to the velocity angle, with the body and its highlight inside that group. The compressed face is the contact face: the bottom on a floor, the side on a wall, the top on a ceiling. The parser refuses `squash` and `stretch`, so draw the deformation into the art or use a non-uniform scale on the tween route.
7. Weight is carried by the edges, not the middle. Heavy means 6 to 10 frames (240 to 400 ms) of anticipation against 2 to 3 (80 to 120 ms), a contact of 2 to 4 frames (80 to 160 ms) against 1, and 2 percent overshoot against 8 to 12. Gravity is the same for all masses; a heavy object does not fall faster, and mass does not set the bounce count - restitution does.

Rule 3 covers a contact that lands. A rolling body never leaves the surface: it touches on every frame, so its contact is continuous, with no held frame and no flat face where the material does not deform. A held frame under a rolling body is a stop, and a ramp toe is a change of surface, not a contact event.

The turn follows the arc the body travels, not the horizontal distance: the frame-to-frame angle is the arc length divided by the radius, in radians. A ball rolling right turns clockwise. Keep the turn at 30 degrees per frame or less at 25 fps, which is twelve poses per turn; above 45 degrees a mark strobes or reads as a slip, and a repeating mark can reverse. When the turn is too large, slow the travel, enlarge the body or raise the fps; a mark that lands in the same place two frames apart reads as no turn at all. A spin below the true roll is a slip the eye can also read, so use it only as a named choice. At 12 fps the same speed doubles the turn per frame, because a frame carries twice the travel.

When a brief asks for physics only, the rules above set the read but the mechanics change. Integrate the motion and put every contact on a frame time, by solving the launch speed or by snapping within one frame, because a collision sampled between frames reverses the body off the surface. Use one launch energy. Friction is the closing parameter: tune it until the rest lands on the launch point, and when it cannot, the loop cuts and the closing message says so. Deformation follows the material, so a rigid body has none. The 2 to 3 px settle, the held contact and the flat contact face describe drawn motion and do not bind a simulated rigid body; what binds is a contact within one frame, a decay that never grows, and a seam that matches or is declared.

![Contact face on a floor, a wall, a ceiling and an angled surface](contact-face.png)

The figure shows a floor, a wall, a ceiling and an angled surface, each as free, contact and recovering. The orange line is the contact face, flat along the contact normal; the teal arrow is that normal; the dashed outline is the free shape. The body bulges away from the surface so the area is kept, which is why the sides of a squashed ball bow out. The rule follows the surface, not the shape: a rounded square, an irregular blob or a ball flattens the face that meets the surface and recovers in place. A bounce is a run of these contacts, each one flattening the face and restoring it before the next, and a pose-swap deformation starts with the face already flat.

## Curves

Read this section before any overshoot, arc, spring-versus-bezier choice, spring damping, frequency or settle, or bezier handle, and before claiming the 6 px cap.

8. Overshoot is measured from the evaluated curve, not written into a control point: with the second handle at 1, y1 1.05 gives 0.04 percent and y1 1.4 gives about 5.3 percent. The 6 px cap applies to the sampled value: a translate, or a number in pixels, is clamped six pixels past its end key. Scale and rotation carry no cap because their reach depends on the element's radius, so keep them small. Where the cap and the 8 to 12 percent light-body figure disagree, the cap governs: a move longer than 75 px takes 6 px, not the percentage.
9. Springs are for reactions (landing, settle, follow-through, interruption); beziers are for choreography (entrance, exit, camera, loop). A spring retargets a value, a bezier hits a mark. Damping 0.4 to 0.55 is playful, 0.6 to 0.75 confident, 0.8 to 0.95 crisp, 1.0 and above never overshoots. Frequency 8 to 12 rad/s is heavy, 15 to 25 normal, 30 to 40 snappy. An arc with bend 0.1 bows a 100 px move by 5 px. One gravity per scene: 1400 px/s^2 for a cartoon read, 981 for a plausible one.

## Chains and finish

Read this section before a copied track, echo, follow-through or opacity stagger, and before expecting a `gain` or delay field.

10. Follow-through is a delay: one to two frames per link (40 to 80 ms) at 25 fps, and fewer links at 12 fps rather than longer delays. Put the delay on a layer binding; `cycle` and `pingpong` wrap it, so a periodic source stays continuous. A copied track is the fallback: it has no spring, a `gain` field does not exist, and a copy clamps at the source end, so in cycle mode it must wrap modulo the duration.
11. Keep positions sub-pixel through the move and snap only at render. Snapping every frame turns a 0.4 px move into 1 px jumps.
12. Nothing may still be moving at the loop seam. Position and velocity must match across it: a spring or chain must be at rest, while a linear or bezier camera may carry constant velocity. A camera that pans across a repeating drawing may jump one tile at the seam, because the pixels then match; without tiling it must return to its start. A rest is the settled, supported pose at the end of a move: the body has stopped on a surface, its contact face is flat along the normal, and the last sample already shows that pose. A camera has no body: a still hold at the seam is its rest, and constant velocity across a tiled seam is the other allowed case. It is the only hold longer than one contact frame. Keep it for at least 3 frame times, 120 ms at 25 fps and 250 ms at 12, through the seam; one frame, even doubled at the seam to 80 ms, reads as a pause. An apex, a turning point or any pose mid-flight is not a rest, even where velocity is zero for an instant: every frame there must be a new pose, and a ball that hangs at the top of a bounce is a defect. A contact inside a bounce is one held frame of max(40 ms, one frame) on the surface and never becomes a rest.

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
