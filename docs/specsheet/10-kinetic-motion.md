# 10-kinetic-motion

Status: pointer, with the segment fields kept. The motion rules - contact holds, weight cues, bounce decay, springs against beziers, surfaces, deformation, defaults and the checklist - live once in [agent-skill/references/kinetic-motion.md](../../agent-skill/references/kinetic-motion.md), which ships with the skill. This part held a second copy of those rules; the copy is removed so the two cannot disagree. The behaviour of the implemented segments is defined by the Rust tests.

## 10.2 Motion vocabulary

A segment produces a value over a span of time. Easing is the default case; two more kinds exist.

```rust
pub enum Motion {
    Ease(Ease),
    Ballistic(Ballistic),
    Arc { bend: f64, ease: Ease },
}
```

- `Ease` interpolates between two key values with progress 0 to 1, as specified in part 05.
- `Ballistic` owns an absolute value and ignores the end key, because a fall ends on a plane, not on a key. It compiles at prepare into flights and contact holds, so sampling stays a closed form.
- `Arc` is a quadratic through a control point offset from the chord midpoint by `bend` times the chord length. A quadratic reaches half that offset at its midpoint, so a bend of 0.1 bows a 100 px move by 5 px.
- A follow-through chain is not a segment. A binding has no delay field, so a chain is written as a copied track with its keys shifted later. A copy clamps at the source end, so in cycle mode it must wrap modulo the duration, and a copied track has no spring of its own.

Ballistic fields, all compiled at prepare:

| field | unit | meaning | default |
|---|---|---|---|
| `gravity` | px/s^2 | acceleration on the value axis, positive down | 1400 |
| `v0` | px/s | initial velocity, signed | 0 |
| `plane` | px | value at which contact occurs | required |
| `restitution` | 0 to 1 | speed ratio kept at contact | 0.5 |
| `min_bounce` | px | stop when the rebound is below this | 1.0 |
| `max_speed` | px/s | terminal speed cap | 1000 |
| `contact_hold_us` | us | hold at the plane after contact; set it to one frame at the scene rate | 40000 |

A spring carries `rest_delta` in pixels (0.5) and `rest_speed` in px/s (2). The explicit settle time stays, and a settle longer than 1.5 times the visual duration is capped at that length rather than refused. In cycle mode a spring must reach rest by the segment end; the author ensures that.

Friction, squash and stretch are not implemented: a scene that names one is refused. Surfaces and deformation are drawn or baked art; there is no mesh kind.
