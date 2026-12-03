# Debrief: run 5, gauntlet feel

## Run

Run 5, feel mode, gauntlet, from the owner's layout. The brief: "a ball falls into a gauntlet, hops and wiggles through the numbered gates, and ends with a launch. Make the feel read: anticipation, a wobble, a hesitation, contact holds that read, and an ending that reads as a decision." Output: C:\Users\lap1user\ocdev\animated-gif-skill-proj\token-economy-performance\run-5\gauntlet-feel\gauntlet-feel.gif. Route: `anikit tween` over `scene.svg` and a 124-sample JSON timeline, 25 fps, 680x440, loop 0, 64 colours, no dither. Result: file exists, 119 stored frames, 4.96 s, 335,376 bytes; the stage is an ink gauntlet redrawn at 1360x880 user units, the ball enters at gate 1 and exits through the launch at the bottom centre.

## Cost

| run | wall | turns | calls | end context | generated |
|---|---:|---:|---:|---:|---:|
| 5 gauntlet feel | 24m24s | 56 | 85 | 198,283 | 159,857 (25,584 output + 134,273 reasoning) |
| 5 v5/v6 | 55m11s | 70 | 77 | 312,960 | 233,431 (28,433 output + 204,998 reasoning) |
| 4 01 feel, nearest | 30m47s | 70 | 75 | 197,969 | 154,188 |
| 4 05 feel, nearest | 33m05s | 130 | 129 | 221,046 | 144,950 |

Previous run of this job: none; run 5 is the first gauntlet from a supplied layout, so the run-4 feel cells are a reference, not a like-for-like baseline. Against 01 feel the run is 6m23s shorter on 14 fewer turns, with 10 more calls, 314 more end context and 5,669 more generated tokens; against 05 feel it is shorter on every figure except generated, which is 14,907 higher. The rises are the stage redraw (seven tween renders, four extracts) and the palette search (two extra renders, two GCT dumps); the geometry work sits in reasoning, which is why generated rose while turns fell. The five-clip round (318 calls, 886,624 context, 661,679 generated, 94.2 min) is a different job and is not used.

## Errors in the instructions

- `references/animated-gif-considerations.md`: "Check large areas in the rendered frames before cutting the colour count." The 26 px red ball is not a large area: at `--colors 16` and `--colors 32` the global table held no red and the rendered ball was (73,38,31), while the source is #e04a2c; at `--colors 64` the table kept (213,78,42). Two extra renders and two GCT dumps, about six minutes. The missing rule is that a small moving accent can be dropped by median cut; the large-area check does not catch it.
- `docs/testing.md`: "A test brief is the job, the output path and one stop condition. It carries no tool restrictions and no scene values the skill should supply." The run-5 prompt named the skill folder, the binary, the installed browser and the layout, and restricted edits. The run skipped discovery, so its cost is a lower bound and cannot be compared with a naked run. This is a protocol error in the prompt, not in the skill.

## Vagueness and ambiguity

- "Keep the layout's route and read" and "hops and wiggles through the numbered gates." Readings: (a) the six gates on the chute line 1-stairs-2-U-3-spring-4-gauntlet-5-chute-6-launch, (b) all eight gates including 7 and 8, (c) the ball drawn in the LAUNCH box as the only fixed point. Chosen (a): the U, spring, chute and launch feed each other, 7 and 8 have no incoming path, and the brief says the ball falls in, so the pipe at 1 is the start and the box is the goal. 7 and 8 stay stage.
- "An ending that reads as a decision." Readings: (a) a stop at the LAUNCH sign as a finish, (b) a pause and a fired launch. Chosen (b) because the brief says "ends with a launch" and the layout's box has a mouth and a floor.
- "Feel mode." Readings: (a) the project's authored benchmark beats, (b) physical simulation with feel. Chosen (a) because the run-3 and run-4 feel work and the brief's list are authored beats.
- "A wobble, a hesitation." The skill has a shake preset (2-4 px, 4-6 cycles) and holds, neither named for a ball. Chosen a 6 px one-cycle sway at gate 3 and a three-frame slow drift at gate 4; at 13 px a 4-6 cycle rattle and a longer hold would blur the dot. A missing decision, not a wrong one.
- "`easing` is `linear`, `ease`, `ease-in`, `ease-out`, `ease-in-out`, `hold`, ..." and the curve rules in `kinetic-motion.md`. The tween route samples at i/fps; with every key on the 40 ms grid, no sample falls between keys, so no curve is ever rendered. Chosen: key spacing is the motion, every key "linear". The curve guidance did not apply, and the manual does not say so.

## Pain points

- Stage redraw, the longest step. The first SVG read as a diagram: the pipe's own lip crossed its mouth, the plate sat 8 units above the ball's contact, the canopy reached into the launch column, and the hatching was too sparse. One full rewrite of `scene.svg`, two patch edits (pipe lip and gate rings, then canopy and plate), seven tween renders and four extracts.
- Palette. After the art got denser the ball came out brown at 16 and 32 colours; two test renders (16 and 64) and two GCT dumps with Node found the red only at 64. Three renders spent on a colour the source declared.
- Contact geometry. The plate was drawn at 537 while the ball's contact (sy 0.90) implied 545; shelf R at 400 against a key implying 393; the 5 shelf at 494 against 500. Recomputed each contact as surface minus 26 x sy and patched the keys; the 5 shelf was left 6.4 units high.
- Frame verification. 119 stored frames, the manifest's delays map samples to stored frames; about 25 PNG reads; the first contact-sheet call failed on `New-Object System.Drawing.Bitmap($sw*$cols, $sh*$rows)` (array multiply) and was rerun with `-ArgumentList`.
- Tooling. One Node `-e` text replace failed on PowerShell quoting and was replaced by the edit tool; one headless Chromium screenshot returned no exit code, though the file was written and decoded.
- The launch/canopy collision was found at frame 118, with the ball sitting on the band's hatch; the band was shortened and the clip re-rendered, which moved the exit between frames.

## Rule bending

- Flat contact face. Rule: "Every contact face is flat along the contact normal" and "The compressed face is the contact face." Beat: all thirteen contacts (entry, entry rebound, steps B and C, the U catch, the plate, the ceiling, shelf L, the right wall, shelf R, shelf 5, ledge 6, the bowl). I used the transform's `scale` (1.16/0.84 at the entry, 1.20/0.80 in the U), so the face is an ellipse arc touching at one point. Reason: the tween route refuses squash and stretch; a flat-faced pose per contact needs a second drawn ball and an opacity swap per landing for a 1-2 px difference at a 26-unit ball. Read: neutral at 680x440; worse at 2x or on a slower contact.
- Bounce decay. Rule: "A physical ball reads at a height ratio of 0.35 to 0.55 ... the cartoon default of 0.5 gives 0.25." Beat: the entry, 50 units of rebound from a 258-unit drop, a ratio of 0.19; the next bounce would be about 9.5 units (4.75 px) and the terminal 2-3 px settle is skipped, the ball rolls instead. Reason: the ball must start the stair run. Read: slightly worse; the ball is deader than its 18 percent squash suggests.
- One gravity. Rule: "One gravity per scene: 1400 px/s^2 for a cartoon read." Beat: the stair hops and gauntlet drops. The entry is about 1,330 px/s^2; the stair hop at 1000-1080 ms is about 12,000; the shelf R to shelf 5 drop is about 12,300; the U drop is about 7,500. Reason: a 1,400 fall would triple the frame count and run the clip to 8-9 s. Read: richer pace, worse weight; the ball is buoyant in the gauntlet.
- Launch through solid stage. Rule: "A solid surface stops the body at the plane ... A body passes through only where the scene means it to ... and that is drawn as its own event." Beat: 4800-4840 ms, where the shot crosses the gate-3 pad at 545, the U lip at 508, the gate-4 ceiling lip at 178-198 and the canopy band that the ball bounced off at 2600. Reason: the launch column at x 836 has no clear shaft; the other columns cross the U or the pad. Read: no frame overlaps, so the 100 px leap hides it; at a slower shot it would read as a pass through a solid lip.
- Launch as a flat-speed lozenge. Rule: "A 7.5 px ball at 40 m/s ... never reads as a dot: start near contact and draw a streak." Beat: 4720-4840 ms, 95-105 px per frame on a 13 px ball, speed 119, 190, 210, 200, 200 units per frame, so the spring never decays. Reason: the shot must clear the stage in three visible frames; a decaying arc would apex inside the frame, and a streak would be a fourth tracked element. Read: the flash and the 26 percent stretch sell the shot; a streak and a decay would read richer, less like a rocket.
- A rest away from the seam. Rule: "It is the only hold longer than one contact frame ... through the seam." Beat: 4520-4600 ms, three identical frames at the bowl after the settle, then the crouch. Reason: the brief asks for an ending that reads as a decision; the still is the decision. Read: richer; the ending is the strongest beat.
- Empty seam. Rule: "A rest is the settled, supported pose at the end of a move ... the only rest is the settled supported pose at the seam." Beat: 4840-200 ms across the loop; the ball leaves the top and the stage holds. Reason: the clip ends on a launch; a settled ball at the seam would contradict it. Read: richer as an exit; the seam has no body, so the letter of the seam-rest rule is not met.
- Stretch at speed. Rule: "Stretch at speed 15 to 30 percent." Beat: every flight frame (entry 1.05, hops 1.03-1.05); only the launch is 1.26. Reason: a 26-unit ball at 13 px would gain about 2 px of stretch and the dot would smear; the hops are short. Read: neutral to slightly stiff; 15 percent would add snap.
- Penetration at the 5 shelf. Rule: "a keyed sink of 1 to 3 px is cut by a clip there, and deeper travel is penetration." Beat: 3520 ms, the shelf is drawn at 494 and the ball's contact (sy 0.90) is 500.4, a 6.4-unit (3.2 px) sink. Reason: the shelf was drawn after the keys and not reconciled. Read: neutral at 680 (no gap, the top line sits under the ball); it is a geometry defect, 0.2 px over the allowance.

## Lessons learned

- Draw the stage from the contact table. Evidence: the plate 8 units and shelf R 7 units off in the first pass, and the 5 shelf 3.2 px sink. Change: list each contact (surface, sy, centre = surface - 26 x sy) before drawing, then read the art against it; one pass instead of a re-render.
- Check the moving accent in the rendered palette. Evidence: the ball at (73,38,31) at 16 and 32 colours, (213,78,42) at 64. Change: after the first render, sample the accent's pixel and the global table; if the hue is missing, raise the count or paint a static accent of the same hue.
- On the tween route, with every key on the grid, easing is unobservable. Evidence: 119 stored frames, every key at 40 ms, all "linear", the curve rules unused. Change: author the spacing; spend no time on curves unless a key is off-grid or the fps is lower.
- Inspect the exit frames against the top stage. Evidence: frame 118 sat on the canopy until the band was shortened; the launch still crosses the lip between frames. Change: check the last three frames before the render and keep the launch column clear of solid art.
- A prompt that names the skill, binary and browser is not a naked run. Evidence: `docs/testing.md` against `run-5-prompts.md`. Change: mark such runs as guided and use their cost as a lower bound, not a baseline.
- A layout's off-line numbered gates are stage, not route. Evidence: 7 and 8 have no incoming path and the launch is fed from 6. Change: read the feeds before inventing a route; ask only if the brief insists on every number.

## Owner's ruling

The owner reviewed version 2 and ruled:

- Passing in front of scenery is not an error; the launch passing through the stage is a feature, not a defect. The sketch has impossible passages; pushing through them was the efficient, creative choice.
- The stage-5 pass over the barrier was a good token-economic choice for version 2; version 3 will try a softer body that squeezes through the gap instead.
- The ball is a little too big; version 3 makes it smaller.
- The slower pace is good; keep it.
- Version 3 keeps the technical correction and the hand-drawn stage, falls back to the bottom after the launch, finishes stages 7 and 8 and then cycles back to the start; the loop point is after 8, not at the launch. Version 3 ran on a wrong brief that stopped after 8 and is kept as evidence.

This is the owner's ruling, not the agent's. It overrides the Rule bending verdicts above where they conflict.

## Versions 5 and 6

Version 5 rebuilt stage 5 as the 40/40/10 squeeze with version 3's 12-unit slot, the barrier ink in front, and the red route from 7 to the bottom, up the left through 8 and back to 1 inside the frame. 275 frames, 12.20 s, 255 colours, 1.30 MB. The owner: "yes good , this looks like a characterful ball , yuo did your best with the tolls we had for deforming and squeezing, that are still underdeveloped."

Version 6 replaced the three drawn squeeze poses with six redrawn from the owner's eight hand frames: round approach, round mouth, tall, flat, corner, snake, slot, exit. The six deformed groups are 34x70, 71x28, 25x56, 6x38, 96x12 and 58x15; the two round frames are the ball; the barrier ink is in front. The animation frames use the redrawn poses, not the scans. 274 frames, 12.20 s, 255 colours, 1.19 MB. The owner: "all good, we will revisit deformation and squeezing , we need freeform but not now. also future idea for crate : line tracing from scans to vectors, has been around forevr so plenty info, for more precise transfer of sketches (not my scan obviously, that was an idea not a plan)"

The v5/v6 row is in the cost table. The v5/v6 build is 30m47s longer than v1, with 14 more turns, 8 fewer calls, 114,677 more end context and 73,574 more generated tokens; the cause is the second full stage-5/7 rebuild (version 5) and the six-pose redraw from the hand frames (version 6), with two extra renders and extracts. The owner accepted both; the cost is the price of the hand-drawn squeeze.

Rule bending:

- The entry starts at gate 1 inside the frame, held, and the seam holds the ball at the gate in mid-air; the manual's rest is a supported pose. Reason: close the loop inside the frame after the owner's ruling. Read: richer; the gate reads as the ball's home.
- The stage-7 return passes in front of the left wall and stair and springs off the wall. Reason: follow the red route from 7 to 8 to 1 without leaving the frame. Read: richer; accepted.
- The squeeze is a six-pose swap; the manual's fast deformation says 3-5 drawn poses. Reason: the owner's eight hand frames; the tween route cannot morph. Read: richer; the six poses carry the squeeze; the freeform tool gap is named.
- The stage-5 mass is scaled from the owner's drawings; the animation frames use the redrawn poses, not the scans. Reason: the drawn mass was too large for the gaps. Read: neutral to richer; the shapes survive the scale.
- The dot rotation is corrected over the return so the seam angle matches. Read: neutral.

Lessons:

- The 64-colour palette turns the yellow dot tan; use 255 when the accent matters. Evidence: (159,140,111) at 64, (242,194,74) at 255.
- The hand drawings are a brief, not the scale; redraw at the gap, keep the bulges in the open, and let the barrier ink occlude the edges.
- The six-pose swap reads; the two round frames are the ball; the animation uses the redrawn poses.
