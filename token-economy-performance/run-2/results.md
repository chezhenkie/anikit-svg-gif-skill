# Run 2

Measured after the skill edits: the bounce count follows the decay, weight no longer sets it, the parallax rule is defined, and the workflow checks key frames before polishing. Prompts: baseline, small (ball drop), medium (Newton's cradle), colour (three animations, any route), kinetic (three white-outline studies).

Colour and kinetic are full jobs: one run each that makes three animations from scratch. Their calls, time and context tokens are the totals for all three together, not for one animation.

| run | calls | time | context tokens |
|---|---:|---:|---:|
| baseline | 1 | 2s | 10,797 |
| small | 28 | 12m 02s | 85,893 |
| medium | 40 | 9m 42s | 70,564 |

| run | calls | time | context tokens | per animation |
|---|---:|---:|---:|---:|
| colour | 91 | 27m 36s | 155,454 | 51,818 |
| kinetic | 70 | 31m 33s | 174,737 | 58,246 |

Context tokens is the largest call of a run.

Files: `small.gif` is the decaying drop; `medium.gif` the cradle; `colour/` holds the gumdrop hop, the jellyfish pool and the rainy skyline; `kinetic/` holds the bounce, the arc and the pan.
