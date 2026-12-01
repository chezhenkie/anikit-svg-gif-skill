# Run 1

Measured before the skill edits: the bounce count capped at two, bounce count tied to weight, no parallax definition, the preview-only visual check.

| run | calls | time | context tokens |
|---|---:|---:|---:|
| baseline | 1 | 3s | 10,797 |
| small | 52 | 15m 26s | 110,262 |
| medium | 23 | 5m 51s | 59,836 |

| run | calls | time | context tokens | per animation |
|---|---:|---:|---:|---:|
| colour | 146 | 31m 39s | 201,031 | 67,010 |
| kinetic | 80 | 31m 26s | 226,436 | 75,479 |

Colour and kinetic are full jobs: one run each that makes three animations from scratch. Their calls, time and context tokens are the totals for all three together, not for one animation; the last column divides the tokens by three.

Context tokens is the largest call of a run.

Corrections on the same sessions:

| run | calls | time | context tokens added |
|---|---:|---:|---:|
| colour | 31 | 6m 02s | 32,143 |
| kinetic | 21 | 3m 52s | 26,151 |

The colour fix was the frog's backwards return hop; the kinetic fix was the missing parallax on the pan background.

Files: `small.gif` is the original two-bounce drop; `medium.gif` the cradle; `colour/` holds the corrected frog, the jelly APNG, its GIF twin and the lighthouse; `kinetic/` holds the drop, the travel and the corrected pan.
