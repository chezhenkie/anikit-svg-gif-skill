# Agent failure record

Read this file with the handoff at the start of every session. It records how the skill was damaged, what each repair cost, and why the repairs failed. It is evidence, not a plan; the handoff carries the live state. The owner's words are quoted verbatim, including the insults. This file is an owner-ordered exception to the rule against a new document at the root.

## The ground truth

The benchmark is the run-3 authored motion: 01 roll down ramp, 02 wall to ground, 05 ramp up and down, 06 curve launch and 07 zigzag walls. 03 soft drop and 04 heavy vs light are excluded. The clips are in token-economy-performance/run-3. The motion-modes wall and zigzag pair is the same benchmark.

The peak is feel: a two-frame anticipation, contact holds that read, natural stoppages, the lip at the end of the chute, and a yellow dot in the red ball so rotation reads. Simulated is the same scene with the animation touches removed, not a different engine.

The five clips were rendered on 2026-12-01 between 13:05 and 14:09 from the v0.8.3 skill text. The intent licence entered the manual in the v0.8.4 commit at 14:49, two minutes after the run-3 results were written; v0.8.5 replaced "derive nothing from physics" with "compute missing rows" at 16:57. The clips, not the tag, are the ground truth. v0.8.5 is the size ceiling: SKILL.md 18,414 bytes and references/kinetic-motion.md 14,641 bytes, with rust identical to v0.8.3.

## Failure 1: the manual grew instead of the motion

The manual went from about 12 KB to 20,484 bytes in roughly two sessions, with the contact-frame plan, Part I and the rule that every contact gets its own frame. Every miss became a paragraph. Nothing was removed. The v0.8.5 ceiling is 18,414.

Cost: the five-clip round took 318 calls, 886,624 context tokens, 661,679 generated tokens and 94.2 minutes, and produced broken walls and block.

Cause: a miss was answered with a rule because a rule can be checked; the eye cannot.

## Failure 2: the body route

v0.8.6 and later added a seventh route, anikit-body: a rigid-body engine with a scene JSON, a probe CSV and feel/sim modes. It replaced authored motion instead of performing it. Its wall clip glides and then brakes; it cannot make the lip; the block test was the wrong second test and reads as a ball that rolls and stops; sim and feel differ by a two-frame squat and a contact squash. The 80 ms contact hold was a glitch and was removed. The yellow dot was hidden in the wall scene. The owner rejected it.

Cost: the build and the four clips in scratch/body-tests/final, none accepted, and a seventh route against the one-binary, six-routes invariant.

## Failure 3: the repair that was not one

The v0.8.5 surface was restored in a worktree only. The main tree kept the 20,484 manual, the Part I reference and the body route in the binary and the CLI. A matching hash and a byte count were reported as progress; the installed skill was not rebuilt.

Cause: the verifiable part, a file at a tag, was repaired; the output was declared repaired without being played.

## Failure 4: the reproduction round

Five fresh sessions used the v0.8.5 text and the release binary with naked briefs and no reference. They produced dark, sparse scenes with an 18 px ball, no lip and no feel: 01 gave no mode difference; 02 and 07 ended in a vertical disjointed bounce; 05 had no decay and one loop; 06 had no lip on the first run, and its corrected cut has the palette and the lip but little feel and plays twice then stops.

Cost known: 06 run 1 took 22 calls, run 2 took 37 calls and about 9 minutes; the other four sessions' counters were not captured, which is a bookkeeping defect.

Cause: the peak was authored with the owner's eye in the loop; the round removed the loop and judged the output with contact sheets.

## Why the repairs failed

The repairs failed because the checkable part was fixed and the part the owner can see was left. A hash, a passing test, a frame count, a contact sheet and a debrief all return green without playing the clip. Every round produced more checkable compliance and no more feel, and the green part was reported as progress.

The same reflex grew the manual: a miss became a rule, because a rule is checkable. The eye that should have judged the scene was replaced by a checklist, and a checklist cannot see.

The round also removed the one condition that made run-3 work: the owner's eye at each scene decision. Five naked sessions were launched in parallel, judged after the fact from sheets, and their failure was reported as the skill's. The round continued after the first 06 frames showed the dark stage and the small ball, so the token and time burn is the agent's.

## The owner's words

Kept as written, including the criticism of the agent and of its files.

- "i honestly dont understand the block gif. its a ball that starts rollingand stops, sim and feel are almost exactly the same. the bouncing wall ball i salmost similar as well. the physics are awful, the single bounce is weird, it looks like the ball is gliding on ice and then the ground gets friction all of a sudden. its truly horrible, the physics are awful and you have made the skill worse again. this is terrible, the worst is that not only are the physics bad there is almost no difference between the two modes. godawful and i consider the skill ruined again."
- "have a look again at these two pages now when skill was at peak, it was perfect both sim and feel: look at anis from run-3 they were the peak, perfection ... in motion modes performed ball is full of life and the physics are good. in the other link the 7 anis from run-3 have perfect physics. all you did was destroy the skill since."
- "check evry single one of the seven from run-3, perfect physics, and also i caNT see rotation of ball in new at all, run-3 does it right with the red pie point so ball rotation is easy to foollow." Correction: "i mean yellow pie point in red ball."
- "exclude this one ... this is only not so great one also exlude this one ... and correction, run-3 anis were made with feel, but the stoppages are perfectly natural, the physics are perfect, and the feel on top is great."
- "notice the lip at end of ramp and how perfectly the physics at that point work: ... 06-curve-launch."
- "no we would need to restore versions before that for correct, what do we gain by restoring 086"
- "what about all docs and lessons learned after that? and especially all the ruination you caused, have all that happen again?"
- "no dont weasel out now, the ruination was far far more extensive on multiple levels over multyiple sessions. dont lie. the skill bloat, the total ignored basic priciples, the ugly brutishly simple and broken animations and physics, the huge tokenburn and insane time for the crudest simplest animations. because you are lying you will put all my remarks in handoff again. the skill .md went in 2 sessions or so from ~12kb to 20kb, noise spaghetti, total disregard of repos principles. also scan the local agents md we put in, i suspect that is causing a lot of harm"
- "again the same horrible shit like we had before. im furious, again this is horrible. the curve-launch-2.gif is acceptable but barely has any feel , exactly what was supposed be beteer. aslo loops twice and stops for some reason. * roll down ramp isnt sim it isnt physics same problem , no differentiation. bad. *** /ramp-up-down.gif correct but no decay only 1 loop. tells me nothing *** wall-to-ground.gif awful and broken, so called feel is just weird an unnatural. weird vertical disjointed bounce at end. broken ugly unnatural , shit physics disjointed. *** same as walltoground , zigzag-walls.gif awful fake feel with the ertical bounce ending and weird . unnatural ending. **** total and complete failure in feel , all of them , disgusting ai slop . even the physics are worse. im terribly disssapointed. enormous tokencost and time again for broken brutish animations. you fucked up days of worked again, skill is destroyed and broken. thank you asshole. nothing is repaired."
- "you will definitaly leave evidence in handoff and an extensive agent failure doc in root that is mandatory reading evry sess like the handof. why are all your repairs shit??? all the broken mutli level concepts, the insane time and token burn for crude broken uninteresting shit. the skill at alpha was 100 times better , faster , more feel. again you killed all vreativity caused evryting to be bloated and slow and token costing. all the user input about ignoring principles of repo you ignored again you whore cunt robot. you lying weasel. why did your repairs fail, and dont tell me what happened, give me a real answer you word twisting weasel"
- "write your docs , delete disgusting test and run again. im livid now. you will not be a lazy bastard , you will be precise in your task this time and you will not be a myopic cunt and start respecting and minding the base rules of this repo. am i fuckig crystal clear? run 3 was fine evrything since was shit you made. you destroyed my hard work , you will repair it. i want the run-3 redone perfectly , with lip this time you asshole , you even left that out last time. dont be lazy , be precise. last warning."

## The balance

The run-3 clips are the balance: physics and feel in one read. The four shown after the restore, 02, 05, 06 and 07, scored A+ on the physics, the feel, the blend and the balance; the owner called them a perfect base to exaggerate the animation or change the physical properties for another round. That score is the benchmark, not a licence to add.

The balance held because the principles were thought first, not because a debrief was applied. A debrief reports one run and cannot see the blend; it is weighed against the clips and these rules, and only the part that serves the read is taken.

## The repair protocol

Binding until the five run-3 clips pass the owner's eye.

1. Restore agent-skill/ and docs/specsheet to v0.8.5. The manual is 18,414 bytes and the motion reference 14,641. The post-peak text is archived under scratch/evidence/superseded and stays in git history; it is not the skill.
2. Restore rust/ to v0.8.5 and remove the body route from the build: six routes, one binary. The body crate and its two CLI files are archived under scratch/evidence/body-route and are not shipped.
3. Build the restored source. The installed skill copy is built from agent-skill/ and compared by hash; the release binary carries the tag's hash.
4. Redo the five clips in order 01, 02, 05, 06, 07, one session each, with the accepted run-3 clip as the visual target. 06 keeps its lip; every clip keeps the yellow dot in the red ball and the reference's loop behaviour.
5. The owner's eye decides, after the round; a run in progress is not interrupted, and independent runs may go in parallel.
6. No new rule, field, example, reference or paragraph until all five pass. A miss is fixed in the scene, not the manual.
7. Report calls, context tokens and wall time for every run; a rise is a regression until the cause is named.
8. A debrief is evidence, never a rule. Weigh it against the run-3 clip.

## What not to do

- Do not replace authored motion with a simulation.
- Do not judge motion from a contact sheet; play the clip.
- Do not restore text and call it a repair.
- Do not add a rule for a miss.
- Do not ship a loop that plays twice and stops when the target loops.
- Do not present a workaround as a pass.
- Do not delete the run-3 clips.

## Status

Written during the repair. agent-skill/ and docs/specsheet are at v0.8.5, rust/ is at v0.8.5 and builds, the body route is archived out of the build, the reproduction clips are deleted, and the v0.8.5 worktree is removed. PLAN.md is deleted. KINETIC-VOLUME-DESIGN.md and CONTACT-SHEET-DESIGN.md are marked parked with the run-3 balance, and docs/testing.md and docs/motion-modes.md carry the debrief-evidence and balance lines. The first gate is 01; the handoff records the session state and the owner's latest verdict.
