# Testing the skill

Dev test protocol. It is not part of the skill bundle and never ships in `agent-skill/`.

## The brief

A test brief is the job, the output path and one stop condition. It carries no tool restrictions and no scene values the skill should supply. The run is naked: it stops when the output file exists, and the brief does not ask for a report.

A brief that names the skill, binary or browser is guided; its cost is a lower bound, not a baseline.

The test is frozen while it runs. No follow-up prompt, no edit to its inputs, the skill or the files it reads, and no kill; every run finishes, even on a wrong brief, and the unintended result is evidence. Record contamination; never repair a run in place.

A debrief is evidence, not law. Weigh every finding against the run-4 benchmark (the run-4 grid; its middle cuts are the run-3 clips) and the repo principles before any change; a finding that only explains one scene does not become a rule. The owner's eye decides at each scene decision, not only at the end, and a sheet supports the look without overruling it.

## The gate

A run passes only on the benchmark in [motion-modes.md](motion-modes.md): the run-4 trio grid. The grid is the [run-4 trio grid](../token-economy-performance/run-4/run-4-trio.gif); its middle cuts are the five run-3 clips, [01 roll down ramp](../token-economy-performance/run-3/01-roll-down-ramp/roll-down-ramp.gif), [02 wall to ground](../token-economy-performance/run-3/02-wall-to-ground/wall-to-ground.gif), [05 ramp up and down](../token-economy-performance/run-3/05-ramp-up-down/ramp-up-down.gif), [06 curve launch](../token-economy-performance/run-3/06-curve-launch/curve-launch.gif), [07 zigzag walls](../token-economy-performance/run-3/07-zigzag-walls/zigzag-walls.gif). Play the whole clip before calling it finished: first frame, last frame, the seam and the loop count. A frame count, a passing test or a contact sheet does not stand in for the look, and a loop that plays twice and stops when the target loops is a failure.

A miss is fixed in the scene, not in the manual. No rule, field, example or reference is added to cover a miss until the clip reproduces the benchmark.

## After the run

Read the run's numbers before the follow-up. The debrief question is mandatory after every new capability. A correction is a new run in the same session, measured from its current peak. A finished result is never edited to improve it.

Every run reports its cost: calls, context tokens and wall time, against the previous run of the same job. A run that costs more is a regression until the cause is named. Cost is part of the test, not a separate performance round.

### The owner's ruling

The owner is the final arbiter: the owner watches the clip and decides what is a defect and what is a feature. A debrief finding is evidence, not a verdict. No correction run starts until the owner has reviewed the debrief and the clip and given the correction in their words.

## Two test sizes

A heavy test starts from scratch: drawing, stage, scene and motion. A light test starts from a supplied drawing, background or timing. They measure different work, so their costs are not comparable: the heavy test measures invention, and the light test is the everyday loop for a change to motion.

## Debrief format

The agent writes `debrief.md` in the job folder after the stop condition. It reports the run and never changes the output or the skill.

### Run

The brief as given, the output path, the route and settings, and the result: file exists, frames, duration, size. One short paragraph.

### Cost

The calls, context tokens and wall time for the run, and the same figures for the previous run of this job. A rise is a regression; name the step that caused it. The output is never edited to improve the figures.

### Errors in the instructions

Places where the skill or a project document stated something wrong. Quote the exact line or section, state the observed behaviour and what it cost. A missing rule that produced a wrong result is an error of omission and is named as one. Plain statements, no hedging. Write "None" when there is nothing.

### Vagueness and ambiguity

Places where an instruction allowed more than one reading. Quote the line, list the readings, state which one was chosen and why. An ambiguity is a missing decision, not a wrong one, and is not listed as an error. Write "None" when there is nothing.

### Pain points

The steps that took longest, longest first. State the attempts and retries, the failed commands and the tool calls, and name the exact step. The cost figures belong in the Cost section.

### Rule bending

Name every physics or motion rule the run bent, the beat where it happened, the reason, and whether the bend makes the clip richer or worse. A bend that reads worse is a defect, not a liberty. The owner's eye decides.

### Lessons learned

The agent decides what a lesson is; write at least one. Each lesson names its evidence and the change it implies: a rule to add, a check to run, a step to avoid. No generic self-assessment.

### Rules

- Quote the criticised line; never paraphrase it.
- One finding per bullet; do not repeat a finding across sections.
- Report the run, not the art. The owner judges the animation.
- The agent animates; it does not write history or litigate rules. Keep the big picture: the read, the owner's eye, the cost.
- A debrief with no findings still says "None" in both finding sections; silence is not a result.
- Keep it short enough to act on.
