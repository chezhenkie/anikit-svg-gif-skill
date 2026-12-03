# Token economy: run 5

physics based animation with animated feel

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
| [1](run-5/gauntlet-feel/gauntlet-feel.gif) | 119 | 4.96 s | 64 | 335,376 | first clip |
| [2](run-5/gauntlet-feel/gauntlet-feel-2.gif) | 204 | 8.48 s | 64 | 647,135 | pass-through and stage-5 waltz ruled good |
| [3](run-5/gauntlet-feel/gauntlet-feel-3.gif) | 240 | 10.96 s | 64 | 849,923 | wrong brief; stopped after 8; evidence |
| [4](run-5/gauntlet-feel/gauntlet-feel-4.gif) | 228 | 10.56 s | 256 | 901,575 | failed stage 5 and 7 |
| [5](run-5/gauntlet-feel/gauntlet-feel-5.gif) | 275 | 12.20 s | 255 | 1,300,093 | accepted |
| [6](run-5/v1-gauntlet-feel-6.gif) | 274 | 12.20 s | 255 | 1,193,301 | accepted; six hand-drawn poses |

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

## Rulings

- Passing in front of scenery is not an error; the launch crossing the stage is a feature.
- The stage-5 pass over the barrier was a good token-economic choice for version 2; version 5 lands the squeeze inside the gaps.
- The ball was too big; the slower pace was kept.
- Version 4 failed stage 5, where the ball crossed the barrier ink, and stage 7, where it left the frame; the failure record is AGENT-FAILURES-2.md.
- Versions 5 and 6 are accepted; the ball is characterful. Deformation and squeezing need a freeform tool later; the scan-to-vector line-tracing crate is a future idea, not a plan.
- The owner called the short-no-feel redo brilliant; the other two second-run briefs are repeatability evidence, not new readings.

## Status

Run 5 is a real-use feel run, not a benchmark; run 4 remains the [quality benchmark](token-economy-report-run-4.md). The [layout](run-5/gauntlet-feel/scanned-route-sketch.png) and the [red route](run-5/gauntlet-feel/scanned-route-red-line.png) are at run-5/gauntlet-feel/. The first run's [prompt](run-5/v1-prompt.md) and [latest clip](run-5/v1-gauntlet-feel-6.gif) are at the run-5 root. The second run's three briefs, [feel-devices](run-5/v2-feel-devices-prompt.txt), [short-no-feel](run-5/v2-short-no-feel-prompt.txt) and [literal](run-5/v2-literal-prompt.txt), and clips, [feel-devices](run-5/v2-feel-devices.gif), [short-no-feel](run-5/v2-short-no-feel.gif) and [literal](run-5/v2-literal.gif), are at the root, with the short-no-feel redo as [prompt](run-5/v2-short-no-feel-redo-prompt.txt) and [clip](run-5/v2-short-no-feel-redo.gif).
