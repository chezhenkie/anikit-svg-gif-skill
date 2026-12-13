# Debrief

The report a subagent writes after a task. It stands as a session report to the owner: its time and token figures belong here, in the report, and are not published as cost tables in the repo reports. The debrief reports the run and never changes the output or the skill.

## Run

The brief as given, the output path, the route and settings, and the result: file exists, frames, duration, size. One short paragraph.

## Cost

The time and token figures for the run: wall time, calls, context tokens and generated tokens, and the same figures for the previous run of the same job. A rise is a regression; name the step that caused it. The output is never edited to improve the figures.

## Errors in the instructions

Places where the skill or a project document stated something wrong. Quote the exact line or section, state the observed behaviour and its effect. A missing rule that produced a wrong result is an error of omission and is named as one. Plain statements, no hedging. Write "None" when there is nothing.

## Vagueness and ambiguity

Places where an instruction allowed more than one reading. Quote the line, list the readings, state which one was chosen and why. An ambiguity is a missing decision, not a wrong one, and is not listed as an error. Write "None" when there is nothing.

## Pain points

The steps that took longest, longest first. State the attempts and retries, the failed commands and the tool calls, and name the exact step. The cost figures belong in the Cost section.

## Rule bending

Name every physics or motion rule the run bent, the beat where it happened, the reason, and whether the bend makes the clip richer or worse. A bend that reads worse is a defect, not a liberty. The owner's eye decides.

## Lessons learned

The agent decides what a lesson is; write at least one. Each lesson names its evidence and the change it implies: a rule to add, a check to run, a step to avoid. No generic self-assessment.

## Rules

- Quote the criticised line; never paraphrase it.
- One finding per bullet; do not repeat a finding across sections.
- Report the run, not the art. The owner judges the animation.
- The agent animates; it does not write history or litigate rules. Keep the big picture: the read and the owner's eye.
- A debrief with no findings still says "None" in both finding sections; silence is not a result.
- Keep it short enough to act on.
