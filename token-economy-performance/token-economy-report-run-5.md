# Token economy: run 5

physics based animation with animated feel

Run 5 is a real-use feel run from the owner's layout, not a benchmark. A ball enters the gauntlet at gate 1, follows the numbered gates, squeezes through the barrier at stage 5, is launched at gate 6, falls to gate 7, returns along the bottom through gate 8 and back to gate 1, and loops. Six versions were built; versions 5 and 6 are accepted.

![Run 5, version 6](run-5/gauntlet-feel-6.gif)

Version 6 is 274 frames, 12.20 s, 680 x 440, 255 colours and 1,193,301 bytes. The stage-5 squeeze uses six deformed poses redrawn from the owner's eight hand frames; the animation frames use the redrawn poses, not the scans.

## Versions

| version | frames | duration | colours | bytes | result |
|---|---:|---:|---:|---:|---|
| [1](run-5/gauntlet-feel/gauntlet-feel.gif) | 119 | 4.96 s | 64 | 335,376 | first clip |
| [2](run-5/gauntlet-feel/gauntlet-feel-2.gif) | 204 | 8.48 s | 64 | 647,135 | pass-through and stage-5 waltz ruled good |
| [3](run-5/gauntlet-feel/gauntlet-feel-3.gif) | 240 | 10.96 s | 64 | 849,923 | wrong brief; stopped after 8; evidence |
| [4](run-5/gauntlet-feel/gauntlet-feel-4.gif) | 228 | 10.56 s | 256 | 901,575 | failed stage 5 and 7 |
| [5](run-5/gauntlet-feel/gauntlet-feel-5.gif) | 275 | 12.20 s | 255 | 1,300,093 | accepted |
| [6](run-5/gauntlet-feel-6.gif) | 274 | 12.20 s | 255 | 1,193,301 | accepted; six hand-drawn poses |

## Cost

| run | wall | model turns | tool calls | end context | generated |
|---|---:|---:|---:|---:|---:|
| 5 gauntlet feel | 24m24s | 56 | 85 | 198,283 | 159,857 |
| 5 v5/v6 | 55m11s | 70 | 77 | 312,960 | 233,431 |

Generated splits: 25,584 output and 134,273 reasoning for the first row; 28,433 output and 204,998 reasoning for the v5/v6 build. The table carries the two rows the debrief records; the review versions 2 to 4 have no separate cost.

## Rulings

- Passing in front of scenery is not an error; the launch crossing the stage is a feature.
- The stage-5 pass over the barrier was a good token-economic choice for version 2; version 5 lands the squeeze inside the gaps.
- The ball was too big; the slower pace was kept.
- Version 4 failed stage 5, where the ball crossed the barrier ink, and stage 7, where it left the frame; the failure record is AGENT-FAILURES-2.md.
- Versions 5 and 6 are accepted; the ball is characterful. Deformation and squeezing need a freeform tool later; the scan-to-vector line-tracing crate is a future idea, not a plan.

## Status

Run 5 is a real-use feel run, not a benchmark; run 4 remains the [quality benchmark](token-economy-report-run-4.md). The [layout](run-5/gauntlet-feel/scanned-route-sketch.png) and the [red route](run-5/gauntlet-feel/scanned-route-red-line.png) are at run-5/gauntlet-feel/. The [run-5 prompt](run-5/prompts.md) and three variants at the run-5 root, [list](run-5/list.txt), [short](run-5/short.txt) and [literal](run-5/literal.txt), are prepared and not run.
