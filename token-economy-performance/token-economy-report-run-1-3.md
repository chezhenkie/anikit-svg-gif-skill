# Token economy

Two rounds of the same five briefs measure what the anikit skill costs a fresh session: run 1 before the motion rules were corrected, run 2 after. A run is one brief in a new session, with no earlier work and no project context beyond the skill. Context tokens is the largest call of a run: input plus cache read plus cache write. Time runs from session start to the last message.

A third round, run 3, tests motion rather than cost: seven briefs on rolling, wall bounces, deformation and weight, one session each, judged by eye. It is not comparable with the two rounds above and is reported on its own below.

Colour and kinetic are full jobs: one run each that makes three animations from scratch. Their calls, time and context tokens are the totals for all three animations together; the per-animation column divides the tokens by three.

*These are the longest route through the skill: the agent invents the concept, works out the animation and renders it, with no creative input, no script and no existing materials. That is a maximum use case. Cheaper tests with a supplied brief, and tests with supplied art or frames, come next. Also agent was operating under strict rules in agents.md:  evidence based and spec driven.*

One caveat: both rounds asked each agent for a notes file and a written report, so the totals include writing about the work, which is not part of making the animations. That writing lands at the end of a run, where the context is largest; the effect is a few percent, so the suite was not rerun. The briefs are naked from now on and stop when the files exist.

## Blank context

| run | calls | time | context tokens |
|---|---:|---:|---:|
| baseline | 1 | 2s | 10,797 |
| small 1 | 52 | 15m 26s | 110,262 |
| small 2 | 28 | 12m 02s | 85,893 |
| medium 1 | 23 | 5m 51s | 59,836 |
| medium 2 | 40 | 9m 42s | 70,564 |

## Agent rounds

| run | calls | time | context tokens | per animation |
|---|---:|---:|---:|---:|
| colour 1 | 146 | 31m 39s | 201,031 | 67,010 |
| colour 2 | 91 | 27m 36s | 155,454 | 51,818 |
| kinetic 1 | 80 | 31m 26s | 226,436 | 75,479 |
| kinetic 2 | 70 | 31m 33s | 174,737 | 58,246 |

## Corrections

A few of the twelve animations needed a correction after review, sent as one sentence back into the session that made them: the frog's return hop in run 1, the pan background's parallax, the rain's direction and speed in run 2, and the moon's motion.

| run | fix | calls | time | context tokens added |
|---|---|---:|---:|---:|
| colour 1 | frog return hop mirrored | 31 | 6m 02s | 32,143 |
| kinetic 1 | background parallax | 21 | 3m 52s | 26,151 |
| colour 2 | rain direction and speed | 21 | 2m 52s | 19,230 |
| kinetic 2 | moon held at infinity | 8 | 1m 27s | 10,211 |

The table figures for both rounds are measured before these fixes.

## What the runs produced

### Run 1

| | | |
|:---:|:---:|:---:|
| [<img src="run-1/small.gif" width="190" alt="A ball dropping and bouncing twice">](run-1/small.gif) | [<img src="run-1/medium.gif" width="190" alt="A Newton's cradle with one ball swinging">](run-1/medium.gif) | [<img src="run-1/colour/frog.gif" width="190" alt="A frog leaping between two lily pads">](run-1/colour/frog.gif) |
| [<img src="run-1/colour/jelly.gif" width="190" alt="A jellyfish pulsing in deep water">](run-1/colour/jelly.gif) | [<img src="run-1/colour/lighthouse.gif" width="190" alt="An ASCII lighthouse sweeping its beam over the sea">](run-1/colour/lighthouse.gif) | [<img src="run-1/kinetic/drop.gif" width="190" alt="A white outline ball dropping and bouncing">](run-1/kinetic/drop.gif) |
| [<img src="run-1/kinetic/travel.gif" width="190" alt="A white outline token moving along a path">](run-1/kinetic/travel.gif) | [<img src="run-1/kinetic/pan.gif" width="190" alt="A camera pan across a tiled scene">](run-1/kinetic/pan.gif) | |

### Run 2

| | | |
|:---:|:---:|:---:|
| [<img src="run-2/small.gif" width="190" alt="A ball dropping and settling in three decaying bounces">](run-2/small.gif) | [<img src="run-2/medium.gif" width="190" alt="A Newton's cradle swinging on cosine keys">](run-2/medium.gif) | [<img src="run-2/colour/ember-hop.gif" width="190" alt="A mint gumdrop creature hopping in decaying arcs">](run-2/colour/ember-hop.gif) |
| [<img src="run-2/colour/moonpool.gif" width="190" alt="A jellyfish drifting with trailing tentacles">](run-2/colour/moonpool.gif) | [<img src="run-2/colour/night-rain.gif" width="190" alt="An ASCII neon skyline in the rain">](run-2/colour/night-rain.gif) | [<img src="run-2/kinetic/a1-bounce.gif" width="190" alt="A white outline ball bouncing with geometric decay">](run-2/kinetic/a1-bounce.gif) |
| [<img src="run-2/kinetic/a2-arc.gif" width="190" alt="A white outline token arcing between two points">](run-2/kinetic/a2-arc.gif) | [<img src="run-2/kinetic/a3-pan.gif" width="190" alt="A parallax camera pan with a return">](run-2/kinetic/a3-pan.gif) | |

### Run 3

Seven motion briefs, one session each, no notes file. The figures are calls and the end-of-run context counter, which equalled the peak in every run; time was not recorded and there is no per-animation division. Briefs, verdicts, the rules each session bent and the gaps the round exposed are in [run-3/results.md](run-3/results.md).

| job | calls | context tokens |
|---|---:|---:|
| roll down a ramp | 39 | 89,429 |
| wall bounce to ground | 21 | 99,428 |
| soft ball squash | 41 | 80,510 |
| heavy against light drop | 45 | 96,430 |
| ramp up and back | 32 | 82,538 |
| curve launch and flight | 59 | 147,214 |
| zigzag between walls | 66 | 144,656 |

One correction: the light ball stopped short of its last hops. The fix went back into the same session as one sentence and added 17 calls and 38,982 tokens on the peak it started from. The corrected clip is `heavy-vs-light-2.gif`.

| | | |
|:---:|:---:|:---:|
| [<img src="run-3/01-roll-down-ramp/roll-down-ramp.gif" width="190" alt="A ball rolling down a ramp and settling on the floor">](run-3/01-roll-down-ramp/roll-down-ramp.gif) | [<img src="run-3/02-wall-to-ground/wall-to-ground.gif" width="190" alt="A ball thrown at a wall, bouncing off and settling">](run-3/02-wall-to-ground/wall-to-ground.gif) | [<img src="run-3/03-soft-drop/soft-drop.gif" width="190" alt="A soft rubber ball squashing on each landing">](run-3/03-soft-drop/soft-drop.gif) |
| [<img src="run-3/04-heavy-vs-light/heavy-vs-light-2.gif" width="190" alt="An iron ball and a plastic ball dropping and settling">](run-3/04-heavy-vs-light/heavy-vs-light-2.gif) | [<img src="run-3/05-ramp-up-down/ramp-up-down.gif" width="190" alt="A ball rolling through a valley and turning around twice">](run-3/05-ramp-up-down/ramp-up-down.gif) | [<img src="run-3/06-curve-launch/curve-launch.gif" width="190" alt="A ball leaving a curved chute and landing twice">](run-3/06-curve-launch/curve-launch.gif) |
| [<img src="run-3/07-zigzag-walls/zigzag-walls.gif" width="190" alt="A ball bouncing between two walls and settling">](run-3/07-zigzag-walls/zigzag-walls.gif) | | |

## Method

The figures are the provider's own counters, read from `session_message.data` in the OpenCode database in read-only mode. The window size is not recorded in the local configuration, so the report prints tokens, not a share. Sessions, briefs and notes are in [test-tools/sessions.csv](test-tools/sessions.csv), [test-tools/prompts](test-tools/prompts/) and the `run-1` and `run-2` folders.
