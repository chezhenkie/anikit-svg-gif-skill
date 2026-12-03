# Token economy: run 5

physics based animation with animated feel

![Run 5, second run: literal, short-no-feel redo and redo character](run-5/v2-three-clips.gif)

## Character redo

![Run 5, character redo](run-5/v2-short-no-feel-redo-character.gif)

The character redo keeps the short-no-feel redo stage, route and keys and gives the ball eyes, brows, a mouth and arms. 247 frames, 10.00 s, 800 x 512, 255 colours, 690,951 bytes. The eyes lead and react: wide at the drop, slits and an open mouth in the squeeze, up the ladder, to the brow before the launch, tired on the last rungs. The arms act on the stage: they press the kicker, catch the wall tops, reach up the ladder, swing with the hops and throw wide on the launch. The route, contacts and squeeze are the base; the character layer is new. The clip is waiting on the owner's eye, not ruled.

The [prompt](run-5/v2-short-no-feel-redo-character-prompt.txt) and [clip](run-5/v2-short-no-feel-redo-character.gif) remain; the scene, timeline, build and verification sheets are not in the pruned run folder.

Cost: 24m40s, 71 turns, 71 calls, 206,078 end context, 96,959 generated. The run reused the base rig and keys, so the work was the character rig and its beats, not the stage.

Choices to name:

- The spin dot moved from the ball's top (r 3 at y -4.4) to a rim spot (r 1.1 at orbit 8.8), so the face stays upright and the spot still reads rotation.
- The face and arms sit inside the squash group and deform with the ball; the arms pose against surfaces without carrying a contact reaction.
- A mouth was added although the brief named eyes and arms; at 22 px the shut-eye slits read as a second mouth without it.
- The arms are short by design (7.6 units at r 11), so the up poses put the hands at the temples rather than above the head; the yellow gloves make them read against the red body.

Run 5 is a real-use feel run from the owner's layout, not a benchmark. A ball enters the gauntlet at gate 1, follows the numbered gates, squeezes through the barrier at stage 5, is launched at gate 6, falls to gate 7, returns along the bottom through gate 8 and back to gate 1, and loops. Six versions were built; versions 5 and 6 are accepted.

![Run 5, first run, version 6](run-5/v1-gauntlet-feel-6.gif)

Version 6 is 274 frames, 12.20 s, 680 x 440, 255 colours and 1,193,301 bytes. The stage-5 squeeze uses six deformed poses redrawn from the owner's eight hand frames; the animation frames use the redrawn poses, not the scans.

## Prompts

The first run used one brief, [v1-prompt.md](run-5/v1-prompt.md): the owner's layout, a ball through the numbered gates, and a feel list. The owner corrected the route across versions 2 to 6; versions 5 and 6 are accepted.

The second run used three briefs with the same layout, route, working folder and stop condition. Only the feel sentence differs:

- [v2-feel-devices-prompt.txt](run-5/v2-feel-devices-prompt.txt) names five devices: anticipation, a wobble, a hesitation, contact holds that read, and a launch that reads as a decision.
- [v2-short-no-feel-prompt.txt](run-5/v2-short-no-feel-prompt.txt) has no feel sentence; the route is the whole brief.
- [v2-literal-prompt.txt](run-5/v2-literal-prompt.txt) describes the body in plain physical words: it slows before each gate, stops where it lands, settles, and pushes off when it leaves.

All three read the same physics model; the axis is the vocabulary in the brief: named craft devices, none, or a physical description.

The short-no-feel reading was then redone with [v2-short-no-feel-redo-prompt.txt](run-5/v2-short-no-feel-redo-prompt.txt): same stage and route, maximum feel, the two ladders hopped, the jump from the 6 platform to the launch platform, and the launch out of screen returning to ground at 7.

## Versions

| version | frames | duration | colours | bytes | result |
|---|---:|---:|---:|---:|---|
| 1 | 119 | 4.96 s | 64 | 335,376 | first clip |
| 2 | 204 | 8.48 s | 64 | 647,135 | pass-through and stage-5 waltz ruled good |
| 3 | 240 | 10.96 s | 64 | 849,923 | wrong brief; stopped after 8; evidence |
| 4 | 228 | 10.56 s | 256 | 901,575 | failed stage 5 and 7 |
| 5 | 275 | 12.20 s | 255 | 1,300,093 | accepted |
| [6](run-5/v1-gauntlet-feel-6.gif) | 274 | 12.20 s | 255 | 1,193,301 | accepted; six hand-drawn poses |

Versions 1 to 5 are not in the pruned run folder; version 6 and the second-run clips remain.

## Cost

| run | wall | model turns | tool calls | end context | generated |
|---|---:|---:|---:|---:|---:|
| 5 gauntlet feel | 24m24s | 56 | 85 | 198,283 | 159,857 |
| 5 v5/v6 | 55m11s | 70 | 77 | 312,960 | 233,431 |

Generated splits: 25,584 output and 134,273 reasoning for the first row; 28,433 output and 204,998 reasoning for the v5/v6 build. The table carries the two rows the debrief records; the review versions 2 to 4 have no separate cost.

## Second run cost

Four fresh sessions: three briefs and the short-no-feel redo:

| run | wall | model turns | tool calls | end context | generated |
|---|---:|---:|---:|---:|---:|
| v2 feel-devices | 5m52s | 29 | 41 | 66,797 | 23,313 |
| v2 short-no-feel | 23m51s | 47 | 67 | 213,979 | 148,865 |
| v2 literal | 17m32s | 54 | 59 | 137,820 | 88,768 |
| v2 short-no-feel redo | 21m00s | 65 | 81 | 246,575 | 176,704 |

Generated is output plus reasoning. The feel-devices run reused the first run's scene, so its cost is a lower bound. The jump from 5m52s to 23m51s is the new 800x512 stage and route that short-no-feel drew, not the 6.96 s clip; literal reused the stage and sat between at 17m32s. On the owner's eye, v6 and literal are almost the same through the end, with the final launch the visible difference and the endings close; literal's new timeline is repeatability, not a new reading. Only short-no-feel reads the sketch differently. The redo keeps that reading with maximum feel: 21m00s, 246,575 end context and 176,704 generated, the most expensive of the second run.

## Findings

Every finding from the run-5 debrief, which the folder redo removed; this report is now the record.

### Errors in the instructions

- `references/animated-gif-considerations.md` says "Check large areas in the rendered frames before cutting the colour count." The 26 px red ball is not a large area: at `--colors 16` and `--colors 32` the global table held no red and the ball rendered (73,38,31) against a source of #e04a2c; at 64 the table kept (213,78,42). Two extra renders and two GCT dumps, about six minutes. A small moving accent can be dropped by median cut, and the large-area check does not catch it.
- `docs/testing.md` says "A test brief is the job, the output path and one stop condition. It carries no tool restrictions and no scene values the skill should supply." The run-5 prompt named the skill folder, the binary, the installed browser and the layout, and restricted edits, so the run skipped discovery, its cost is a lower bound and it cannot be compared with a naked run. The protocol error is in the prompt, not in the skill.

### Vagueness and ambiguity

- "Keep the layout's route and read" and "hops and wiggles through the numbered gates." Readings: the six gates on the chute line 1-stairs-2-U-3-spring-4-gauntlet-5-chute-6-launch; all eight gates; the ball drawn in the LAUNCH box as the only fixed point. Chosen: the six, because the U, spring, chute and launch feed each other, 7 and 8 have no incoming path, and the brief says the ball falls in, so the pipe at 1 is the start and the box is the goal. 7 and 8 stay stage.
- "An ending that reads as a decision." Readings: a stop at the LAUNCH sign as a finish; a pause and a fired launch. Chosen: the fired launch, because the brief says "ends with a launch" and the box has a mouth and a floor.
- "Feel mode." Readings: the project's authored benchmark beats; physical simulation with feel. Chosen: the authored beats, because of the run-3 and run-4 feel work and the brief's list.
- "A wobble, a hesitation." The skill has a shake preset (2-4 px, 4-6 cycles) and holds, neither named for a ball. Chosen: a 6 px one-cycle sway at gate 3 and a three-frame slow drift at gate 4; at 13 px a 4-6 cycle rattle and a longer hold would blur the dot. A missing decision, not a wrong one.
- "`easing` is `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`, `hold`, ..." and the curve rules in `kinetic-motion.md`. The tween route samples at i/fps; with every key on the 40 ms grid no sample falls between keys, so no curve is rendered. Chosen: key spacing is the motion, every key linear. The curve guidance did not apply and the manual does not say so.

### Pain points

- Stage redraw, the longest step. The first SVG read as a diagram: the pipe's own lip crossed its mouth, the plate sat 8 units above the ball's contact, the canopy reached into the launch column, and the hatching was too sparse. One full rewrite of `scene.svg`, two patch edits (pipe lip and gate rings, then canopy and plate), seven tween renders and four extracts.
- Palette. After the art got denser the ball came out brown at 16 and 32 colours; two test renders (16 and 64) and two GCT dumps with Node found the red only at 64. Three renders spent on a colour the source declared.
- Contact geometry. The plate was drawn at 537 while the ball's contact (sy 0.90) implied 545; shelf R at 400 against a key implying 393; the 5 shelf at 494 against 500. Each contact was recomputed as surface minus 26 x sy and the keys patched; the 5 shelf was left 6.4 units high.
- Frame verification. 119 stored frames, the manifest's delays map samples to stored frames, about 25 PNG reads; the first contact-sheet call failed on `New-Object System.Drawing.Bitmap($sw*$cols, $sh*$rows)` and was rerun with `-ArgumentList`.
- Tooling. One Node `-e` text replace failed on PowerShell quoting and moved to the edit tool; one headless Chromium screenshot returned no exit code, though the file was written and decoded.
- The launch/canopy collision was found at frame 118, with the ball sitting on the band's hatch; the band was shortened and the clip re-rendered, which moved the exit between frames.

### Rule bending

- Flat contact face. Rule: "Every contact face is flat along the contact normal" and "The compressed face is the contact face." Beat: all thirteen contacts (entry, entry rebound, steps B and C, the U catch, the plate, the ceiling, shelf L, the right wall, shelf R, shelf 5, ledge 6, the bowl). The transform's `scale` was used (1.16/0.84 at the entry, 1.20/0.80 in the U), so the face is an ellipse arc touching at one point. Reason: the tween route refuses squash and stretch; a flat-faced pose per contact needs a second drawn ball and an opacity swap per landing for a 1-2 px difference at a 26-unit ball. Read: neutral at 680x440; worse at 2x or on a slower contact.
- Bounce decay. Rule: "A physical ball reads at a height ratio of 0.35 to 0.55 ... the cartoon default of 0.5 gives 0.25." Beat: the entry, 50 units of rebound from a 258-unit drop, a ratio of 0.19; the next bounce would be about 9.5 units (4.75 px) and the 2-3 px terminal settle is skipped, the ball rolls instead. Reason: the ball must start the stair run. Read: slightly worse; the ball is deader than its 18 percent squash suggests.
- One gravity. Rule: "One gravity per scene: 1400 px/s^2 for a cartoon read." Beat: the stair hops and gauntlet drops. The entry is about 1,330 px/s^2; the stair hop at 1000-1080 ms is about 12,000; the shelf R to shelf 5 drop is about 12,300; the U drop is about 7,500. Reason: a 1,400 fall would triple the frame count and run the clip to 8-9 s. Read: richer pace, worse weight; the ball is buoyant in the gauntlet.
- Launch through solid stage. Rule: "A solid surface stops the body at the plane ... A body passes through only where the scene means it to ... and that is drawn as its own event." Beat: 4800-4840 ms, where the shot crosses the gate-3 pad at 545, the U lip at 508, the gate-4 ceiling lip at 178-198 and the canopy band that the ball bounced off at 2600. Reason: the launch column at x 836 has no clear shaft; the other columns cross the U or the pad, and a clear shaft means a stage redraw for a shot that reads in three frames, so the pass was the cheaper read. Read: no frame overlaps, so the 100 px leap hides it; at a slower shot it would read as a pass through a solid lip.
- Launch as a flat-speed lozenge. Rule: "A 7.5 px ball at 40 m/s ... never reads as a dot: start near contact and draw a streak." Beat: 4720-4840 ms, 95-105 px per frame on a 13 px ball, speed 119, 190, 210, 200, 200 units per frame, so the spring never decays. Reason: the shot must clear the stage in three visible frames; a decaying arc would apex inside the frame, and a streak would be a fourth tracked element. Read: the flash and the 26 percent stretch sell the shot; a streak and a decay would read richer, less like a rocket.
- A rest away from the seam. Rule: "It is the only hold longer than one contact frame ... through the seam." Beat: 4520-4600 ms, three identical frames at the bowl after the settle, then the crouch. Reason: the brief asks for an ending that reads as a decision; the still is the decision. Read: richer; the ending is the strongest beat.
- Empty seam. Rule: "A rest is the settled, supported pose at the end of a move ... the only rest is the settled supported pose at the seam." Beat: 4840-200 ms across the loop; the ball leaves the top and the stage holds. Reason: the clip ends on a launch, and a settled ball at the seam would contradict it. Read: richer as an exit; the seam has no body, so the letter of the seam-rest rule is not met.
- Stretch at speed. Rule: "Stretch at speed 15 to 30 percent." Beat: every flight frame (entry 1.05, hops 1.03-1.05); only the launch is 1.26. Reason: a 26-unit ball at 13 px would gain about 2 px of stretch and the dot would smear; the hops are short. Read: neutral to slightly stiff; 15 percent would add snap.
- Penetration at the 5 shelf. Rule: "a keyed sink of 1 to 3 px is cut by a clip there, and deeper travel is penetration." Beat: 3520 ms, the shelf is drawn at 494 and the ball's contact (sy 0.90) is 500.4, a 6.4-unit (3.2 px) sink. Reason: the shelf was drawn after the keys and not reconciled. Read: neutral at 680 (no gap, the top line sits under the ball); it is a geometry defect, 0.2 px over the allowance.

### Lessons learned

- Draw the stage from the contact table. Evidence: the plate 8 units and shelf R 7 units off in the first pass, and the 5 shelf 3.2 px sink. Change: list each contact (surface, sy, centre = surface - 26 x sy) before drawing, then read the art against it; one pass instead of a re-render.
- Check the moving accent in the rendered palette. Evidence: the ball at (73,38,31) at 16 and 32 colours, (213,78,42) at 64. Change: after the first render, sample the accent's pixel and the global table; if the hue is missing, raise the count or paint a static accent of the same hue.
- On the tween route, with every key on the grid, easing is unobservable. Evidence: 119 stored frames, every key at 40 ms, all linear, the curve rules unused. Change: author the spacing; spend no time on curves unless a key is off-grid or the fps is lower.
- Inspect the exit frames against the top stage. Evidence: frame 118 sat on the canopy until the band was shortened; the launch still crosses the lip between frames. Change: check the last three frames before the render and keep the launch column clear of solid art.
- A prompt that names the skill, binary and browser is not a naked run. Evidence: `docs/testing.md` against `run-5-prompts.md`. Change: mark such runs as guided and use their cost as a lower bound, not a baseline.
- A layout's off-line numbered gates are stage, not route. Evidence: 7 and 8 have no incoming path and the launch is fed from 6. Change: read the feeds before inventing a route; ask only if the brief insists on every number.

### Versions 5 and 6

Rule bending:

- The entry starts at gate 1 inside the frame, held, and the seam holds the ball at the gate in mid-air; the manual's rest is a supported pose. Reason: close the loop inside the frame after the owner's ruling. Read: richer; the gate reads as the ball's home.
- The stage-7 return passes in front of the left wall and stair and springs off the wall. Reason: follow the red route from 7 to 8 to 1 without leaving the frame. Read: richer; accepted.
- The squeeze is a six-pose swap; the manual's fast deformation says 3-5 drawn poses. Reason: the owner's eight hand frames; the tween route cannot morph. Read: richer; the six poses carry the squeeze, and the freeform tool gap is named.
- The stage-5 mass is scaled from the owner's drawings; the animation frames use the redrawn poses, not the scans. Reason: the drawn mass was too large for the gaps. Read: neutral to richer; the shapes survive the scale.
- The dot rotation is corrected over the return so the seam angle matches. Read: neutral.

Lessons:

- The 64-colour palette turns the yellow dot tan; use 255 when the accent matters. Evidence: (159,140,111) at 64, (242,194,74) at 255.
- The hand drawings are a brief, not the scale; redraw at the gap, keep the bulges in the open, and let the barrier ink occlude the edges.
- The six-pose swap reads; the two round frames are the ball; the animation uses the redrawn poses.

## Rulings

- Passing in front of scenery is not an error: the launch column has no clear shaft, and pushing through the pad, the U lip, the gate-4 lip and the canopy was the practical, token- and time-saving choice for a shot that reads in three frames. Passing is not the default; where the beat wants precision, the body slips through the gap.
- The stage-5 pass over the barrier was a good token-economic choice for version 2; version 5 lands the squeeze inside the gaps.
- The ball was too big; the slower pace was kept.
- Version 4 failed stage 5, where the ball crossed the barrier ink, and stage 7, where it left the frame; the failure record is no longer in the tree.
- Versions 5 and 6 are accepted; the ball is characterful. Deformation and squeezing need a freeform tool later; the scan-to-vector line-tracing crate is a future idea, not a plan.
- The owner called the short-no-feel redo brilliant; the other two second-run briefs are repeatability evidence, not new readings.

## Status

Run 5 is a real-use feel run, not a benchmark; run 4 remains the [quality benchmark](token-economy-report-run-4.md). The [layout](run-5/scanned-route-sketch.png) is at the run-5 root; the red route is not in the pruned folder. The first run's [prompt](run-5/v1-prompt.md) and [latest clip](run-5/v1-gauntlet-feel-6.gif) are at the run-5 root. The second run's three briefs, [feel-devices](run-5/v2-feel-devices-prompt.txt), [short-no-feel](run-5/v2-short-no-feel-prompt.txt) and [literal](run-5/v2-literal-prompt.txt), and clips, [feel-devices](run-5/v2-feel-devices.gif), [short-no-feel](run-5/v2-short-no-feel.gif) and [literal](run-5/v2-literal.gif), are at the root, with the short-no-feel redo as [prompt](run-5/v2-short-no-feel-redo-prompt.txt) and [clip](run-5/v2-short-no-feel-redo.gif).

![Run 5, scanned route sketch](run-5/scanned-route-sketch.png)
