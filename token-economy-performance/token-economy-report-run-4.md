# Token economy: run 4

physics based animation with animated feel

Five scenes in three cuts: pure physics on the left, the accepted middle in the centre, extra feel on the right. The grid is one animation; it plays all fifteen from one timeline and holds each cell at its last frame when its clip ends.

![Run 4: five scenes in three cuts](run-4/run-4-trio.gif)

The grid is 143 stored frames, 5.84 s, 1812 x 1494. The middle for 01 is the run-4 base `roll-down-ramp-2.gif`; for 02, 05, 06 and 07 it is the run-3 clip. The sides are the run-4 redos from those bases, with no blank prompt. The ten prompts are in [run-4/prompts.md](run-4/prompts.md).

## Cost

| run | wall | model turns | tool calls | end context | generated |
|---|---:|---:|---:|---:|---:|
| 01 physics | 18m39s | 39 | 51 | 148,890 | 92,402 |
| 01 feel | 30m47s | 70 | 75 | 197,969 | 154,188 |
| 02 physics | 17m51s | 71 | 85 | 126,805 | 78,211 |
| 02 feel | 16m06s | 36 | 41 | 107,033 | 71,893 |
| 05 physics | 22m29s | 92 | 106 | 160,844 | 94,775 |
| 05 feel | 33m05s | 130 | 129 | 221,046 | 144,950 |
| 06 physics | 22m22s | 65 | 90 | 189,538 | 120,092 |
| 06 feel | 27m06s | 93 | 107 | 174,625 | 122,131 |
| 07 physics | 16m24s | 72 | 76 | 139,158 | 62,119 |
| 07 feel | 25m19s | 69 | 76 | 196,739 | 141,587 |

The wall time includes the parallel wave and the false rate limit; the ten sessions shared one machine, so it is an upper bound. The feel runs cost more than the physics runs in every scene: 16 to 33 minutes against 16 to 22, and up to 221k end context against 189k. The 05 feel is the most expensive at 33m05s and 221,046, and the owner called it the milestone.

The middles: 01 base v2 8m43s and 184,326 end context; run-3 02 99,428, 05 82,538, 06 147,214 and 07 144,656 context tokens; their wall time was not recorded.

## Status

The round is complete: ten runs, five pairs, one comparison. The next pass reads the grid by eye and keeps the mode that holds.
