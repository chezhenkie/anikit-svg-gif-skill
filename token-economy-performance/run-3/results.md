# Run 3: motion capabilities

Seven briefs, one session each, no performance timing and no notes file. Each brief was the job, the output path and one stop condition. The owner judged every clip by eye; the debrief then asked each session for its decisions, the rules it bent, the unclear instructions and the checks it skipped. Figures are the end-of-run context counter, which equalled the peak in every run.

| job | brief | calls | context tokens | verdict |
|---|---|---:|---:|---|
| 01 | a ball rolls from rest down a ramp and along the floor to a stop | 39 | 89,429 | holds |
| 02 | a ball is thrown at a wall, bounces off, lands and settles | 21 | 99,428 | holds |
| 03 | a soft rubber ball is dropped and squashes on each landing | 41 | 80,510 | holds |
| 04 | an iron ball and a plastic ball dropped together, weight in the motion | 45 | 96,430 | plastic wrong, iron holds |
| 05 | a ball rolls down a ramp, across, up a second ramp and back | 32 | 82,538 | holds |
| 06 | a ball rolls off a curved chute, flies and lands twice | 59 | 147,214 | holds |
| 07 | a ball bounces between two walls at an angle and settles | 66 | 144,656 | holds |

## 01 roll down a ramp

`01-roll-down-ramp/roll-down-ramp.gif`, 2.08 s. A 45 degree deck into a fillet, then the floor, with a 2 px settle and a rest across the seam.

Bent: the ball spins at 0.35 of a true roll so the wedge marker does not strobe; the seam cuts from the stop back to the top of the ramp; the toe gets no held frame because the agent treated rolling as permanent contact; the final gaps are 2.18, 1.31 and 0.44 px, outside the stated band. The position came from a 0.5 ms integrator, against "derive nothing from physics". The agent reported that two samples with identical keys rendered 73 pixels apart at 9/255, so the merge contract did not collapse them.

## 02 wall to ground

`02-wall-to-ground/wall-to-ground.gif`, 1.84 s, 42 stored frames. Throw, wall squash, three floor bounces at 28, 10 and 4.5 px, rest across the seam.

Bent: the launch is a two-frame squat that injects energy, because the loop has to start from a rest; each contact is one sampled frame; the horizontal travel stalls for 40 ms at every contact; the wall restitution of 0.53 was solved backwards from the landing position, not chosen. No clip at the plane. The agent named the frame-grid conflict: heights fall by restitution squared and intervals by restitution, but intervals must be whole frames.

## 03 soft drop

`03-soft-drop/soft-drop.gif`, 48 stored frames, 2.28 s. Five contacts with clipped flat faces, squash 0.78 to 0.92, bounces 55, 28, 10 and 4.5 px, 400 ms rest.

Bent: the seam is a cut from the settled pose to the apex, because the brief asks for a settle and the loop rule asks for a rest; the first bounce is 55 px over 560 ms, outside the bounce row; the last bounce stops from 4.5 px rather than the 2 to 3 px settle band. The agent never opened `contact-face.png`. Odd airtimes put the apex between samples, which the merge step turned into a hang.

## 04 heavy vs light

`04-heavy-vs-light/heavy-vs-light.gif`, 2.52 s. Both balls fall identically and land together; the iron takes an 80 ms contact, a 5 percent squash and one 10 px hop; the plastic takes a 12 percent squash and four decaying bounces.

Bent: squash is a non-uniform scale, so the contact face is an arc, not flat; the iron sits outside the physical restitution band by design; no anticipation, because a dropped ball has none. The requested ending was wrong: the plastic stopped at 4.5 px, short of its last hops. Correction `heavy-vs-light-2.gif` adds a 2.24 px and a 1.12 px hop; 17 calls, 38,982 tokens added on a 98,464 peak. The owner judged the result correct.

## 05 ramp up and back

`05-ramp-up-down/ramp-up-down.gif`, 119 stored frames, 5.44 s. A V valley with two turnarounds and a decaying settle.

Bent: the seam cuts from the valley rest back to the ramp top; the turnarounds move 0.1 to 0.6 px per frame, which reads as a short hang but is true sampling; the base of each ramp gets no held frame; "derive nothing from physics" was bent with a 0.5 ms exact integrator, including a 5/7 rolling factor that appears in no table. The agent noted that the implied gravity is self-consistent only under the rolling model, not the slide row.

## 06 curve launch

`06-curve-launch/curve-launch.gif`, 42 frames, 1.68 s. A chute, an 8-frame flight, two bounces and an exit off the right edge.

Bent: the ball leaves the frame and re-enters blank, so the seam is a cut between two empty frames; there is no settle; the spin is half of rolling without slipping to avoid a strobe; the squash is scale, against the "parser refuses squash" line; restitution 0.5 gives a 0.25 height ratio, the cartoon default. The first render placed the ball at the sum of the authored and keyed transforms, and the printed summary looked fine; only the extracted frames showed it.

## 07 zigzag walls

`07-zigzag-walls/zigzag-walls.gif`, 69 frames, 2.92 s. Three wall hits, floor bounces from 128 px down to 5 px, a settled pose across a seam that is pixel-identical.

Bent: the launch injects energy so the seam can close; contacts snap to the nearest frame, which costs up to 24 px of position on a rebound; the final hop is 5 px over four frames, outside the settle band, because the 2.5 px hop would have sampled its apex twice; the stretch at speed was skipped because stretching along the velocity would swing the highlight.

## What the round found

- No convention for a one-shot or settling action inside a loop. Five jobs invented a reset and admitted it; a re-arm, an exit and return, and a cut inside a rest are all defensible and all undocumented.
- The sample at the timeline duration is unspecified. Four tween jobs lost a cycle to it.
- Tween composition is undocumented: an authored transform adds to the keyed one, translate and rotate order is unstated, and rotate is absolute per key. Two jobs lost a render or probed it.
- The merge contract fails against the rasteriser: identical keys did not merge, and seam frames differ by antialiasing in two jobs.
- The frame grid is under-specified: squared heights against whole-frame intervals, the 2 to 3 px settle against the no-hang apex at 25 fps, contact holds against a rolling body, and contacts that fall between samples.
- Rolling has no row, no spin rate and no strobing limit, so three jobs slipped the spin by 0.35 to 0.65.
- Squash by non-uniform scale is the only tool on the tween route, contradicts the "parser refuses squash" line, and leaves an arc face; the pivot correction and the missing clip are undocumented.
- "Derive nothing from physics" is unachievable for moves the tables lack; five jobs computed their motion.
- The manifest schema is undocumented and cannot map a stored frame to a sample time.
- `contact-face.png` was opened by two of seven.
- The checklist asks for playback in a viewer; none could, and every session said so.
- `--preview` shows the first frame only, which is useless when the first frame is empty or a rest pose.
