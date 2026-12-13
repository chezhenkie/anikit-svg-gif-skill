# Performed and simulated motion

The same scene can be animated two ways, and both are correct for different briefs.

- **Performed.** The body acts: it anticipates, holds a contact, refuses a bounce and stops on purpose. This is the default in the skill, and the endings carry most of the intent.
- **Simulated.** The body obeys gravity and restitution and nothing else: one launch energy, no anticipation, no hand-placed holds, no drawn stop. The settle is whatever the physics leaves.

The clips below are the same two scenes in both modes, made with the same binary.

## A ball thrown at a wall

| Performed | Simulated |
|:---:|:---:|
| [<img src="demos/demo-motion-wall-drawn.gif" width="260" alt="A thrown ball with a launch squat and a squash on each contact">](demos/demo-motion-wall-drawn.gif) | [<img src="demos/demo-motion-wall-physics.gif" width="260" alt="The same throw simulated as a rigid ball with no squash">](demos/demo-motion-wall-physics.gif) |

The performed cut opens with a two-frame squat, squashes the ball on the wall and the floor, and holds the rest across the seam. Its restitution was solved backwards from where the landing had to be, so the ball returns to its start and the loop closes.

The simulated cut has one impulse of 763 px/s, gravity 1400, restitution 0.62 on the floor and 0.53 on the wall, and a rigid ball. Contacts land on frame times because the launch speed was solved for them, not because a pose was inserted. Friction is tuned so the ball dies on its launch spot, and the seam is pixel-identical.

## A ball between two walls

| Performed | Simulated |
|:---:|:---:|
| [<img src="demos/demo-motion-zigzag-drawn.gif" width="260" alt="A ball zigzagging between two walls with a self-launch">](demos/demo-motion-zigzag-drawn.gif) | [<img src="demos/demo-motion-zigzag-physics.gif" width="260" alt="The same zigzag simulated with restitution and friction">](demos/demo-motion-zigzag-physics.gif) |

The performed cut launches itself to close the loop, snaps each contact to the nearest frame, and stops from the last hop it can afford. The ending is a decision, and it reads as one.

The simulated cut starts with one impulse, loses energy to the walls and the floor, and ends in a short friction slide after two pixels of hops. It runs longer than the performed cut because the physical tail is longer, and its seam is pixel-identical because the rest lands where it started.

## How to ask

Both modes are chosen in one line of the brief:

- "A ball is thrown at a wall, bounces off, lands and settles. Make the ending read as a decision." gets the performed mode.
- "Same scene, physics only, no animation touches." gets the simulated mode.

Either mode can be dialled during review: "less animation, more physics" or the reverse, on the same scene.

## The balance

The benchmark is the [run-4 grid](../token-economy-performance/run-4/run-4-trio.gif): the same five scenes in physics, middle and feel, and the middle cuts are the five run-3 clips, [01 roll down ramp](../token-economy-performance/run-3/01-roll-down-ramp/roll-down-ramp.gif), [02 wall to ground](../token-economy-performance/run-3/02-wall-to-ground/wall-to-ground.gif), [05 ramp up and down](../token-economy-performance/run-3/05-ramp-up-down/ramp-up-down.gif), [06 curve launch](../token-economy-performance/run-3/06-curve-launch/curve-launch.gif) and [07 zigzag walls](../token-economy-performance/run-3/07-zigzag-walls/zigzag-walls.gif). 03 soft drop and 04 heavy vs light are excluded. Physics and feel in one read is the gate.

The four shown after the restore, 02, 05, 06 and 07, scored A+ on the physics, the feel and the balance; the owner called them a perfect base to exaggerate the animation or change the physical properties for another round.

Performed is not more animation for its own sake, and simulated is not a physics engine; both keep the same scene and the same read, and the difference is the touches. A new feature is added only if it holds that balance; a shift to either side is a regression until the cause is named. A debrief is evidence, never law. The owner's eye is in the loop at each scene decision; the reproduction round ran five naked sessions without it and failed on the read.
