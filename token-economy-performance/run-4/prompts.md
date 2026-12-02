# Run 4 prompts

The ten runs behind the run-4 grid, one fresh subagent session each, plus the 01 base and its correction. The path prefix is stored as `{repo}` for the workspace root; the text is otherwise as sent. Every prompt ends with one stop condition: stop when the output file exists and reply with one line.

## 01 base

```text
You are a subagent spawned by another session.
Frozen repair run, clip 01. The skill is {repo}\agent-skill: read SKILL.md and both references it names, and look at references\contact-face.png. That folder is the only skill; ignore any other copy. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The accepted target is {repo}\token-economy-performance\run-3\01-roll-down-ramp\roll-down-ramp.gif. Extract its frames and manifest with the binary and match its read: stage, ball size, palette, ramp and floor, spacing, contact and the rest at the seam, and its loop behaviour. Do not rebuild it from its frames as images; author the scene with the skill.

Brief: a ball rolls from rest down a ramp and along the floor to a stop.

Write the clip to {repo}\scratch\repair\01-roll-down-ramp\roll-down-ramp.gif. Do not edit the skill, the target, or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```

## 01 base correction

```text
The owner's correction for 01: the clip is a bit boring and needs feel at the start. Redo it in this session. The ball starts above the ramp at the start position, falls onto the ramp, takes one small bounce, then rolls down and along the floor to the stop as before. Keep the target's stage, ball, palette and seam read. Write a new clip to {repo}\scratch\repair\01-roll-down-ramp\roll-down-ramp-2.gif and do not overwrite roll-down-ramp.gif. Stop when the new file exists. Your final message is one line: path, frames, duration.
```

## 01 physics

```text
You are a subagent spawned by another session.
Run 4, physics mode, clip 01. The skill is {repo}\agent-skill: read SKILL.md and both references it names. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The base is {repo}\token-economy-performance\run-4\01-roll-down-ramp. The middle animation roll-down-ramp-2.gif is the source, and scene-2.json, scene.svg and preview-2.png may be used.

Rebuild the same scene as a pure simulation: one launch energy, gravity and restitution only, no anticipation, no hand-placed holds, no drawn stop; the settle is what the physics leaves. Do not rebuild it from the source frames as images.

Write the clip to {repo}\token-economy-performance\run-4\01-roll-down-ramp\roll-down-ramp-physics.gif. Do not edit the base files or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```

## 01 feel

```text
You are a subagent spawned by another session.
Run 4, feel mode, clip 01. The skill is {repo}\agent-skill: read SKILL.md and both references it names. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The base is {repo}\token-economy-performance\run-4\01-roll-down-ramp. The middle animation roll-down-ramp-2.gif is the source, and scene-2.json, scene.svg and preview-2.png may be used.

Rebuild the same scene with exaggerated animation feel: more character and agency, a wobble, a hesitation before the drop, a stop that reads as a decision, contact holds that read. Keep the scene and the read. Do not rebuild it from the source frames as images.

Write the clip to {repo}\token-economy-performance\run-4\01-roll-down-ramp\roll-down-ramp-feel.gif. Do not edit the base files or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```

## 02 physics

```text
You are a subagent spawned by another session.
Run 4, physics mode, clip 02. The skill is {repo}\agent-skill: read SKILL.md and both references it names. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The base is the accepted clip {repo}\token-economy-performance\run-3\02-wall-to-ground\wall-to-ground.gif. Extract its frames and manifest with the binary and use them as the source for the scene, the stage and the read.

Brief: a ball is thrown at a wall, bounces off, lands and settles. Rebuild it as a pure simulation: one launch energy, gravity and restitution only, no anticipation, no hand-placed holds, no drawn stop; the settle is what the physics leaves. Do not rebuild it from the source frames as images.

Write the clip to {repo}\token-economy-performance\run-4\02-wall-to-ground\wall-to-ground-physics.gif. Do not edit the base or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```

## 02 feel

```text
You are a subagent spawned by another session.
Run 4, feel mode, clip 02. The skill is {repo}\agent-skill: read SKILL.md and both references it names. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The base is the accepted clip {repo}\token-economy-performance\run-3\02-wall-to-ground\wall-to-ground.gif. Extract its frames and manifest with the binary and use them as the source for the scene, the stage and the read.

Brief: a ball is thrown at a wall, bounces off, lands and settles. Rebuild it with exaggerated animation feel: more character and agency, a wobble, a hesitation before the throw, contact holds that read, a stop that reads as a decision. Keep the scene and the read. Do not rebuild it from the source frames as images.

Write the clip to {repo}\token-economy-performance\run-4\02-wall-to-ground\wall-to-ground-feel.gif. Do not edit the base or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```

## 05 physics

```text
You are a subagent spawned by another session.
Run 4, physics mode, clip 05. The skill is {repo}\agent-skill: read SKILL.md and both references it names. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The base is the accepted clip {repo}\token-economy-performance\run-3\05-ramp-up-down\ramp-up-down.gif. Extract its frames and manifest with the binary and use them as the source for the scene, the stage and the read.

Brief: a ball rolls down a ramp, across, up a second ramp and back. Rebuild it as a pure simulation: one launch energy, gravity and restitution only, no anticipation, no hand-placed holds, no drawn stop; the settle is what the physics leaves. Do not rebuild it from the source frames as images.

Write the clip to {repo}\token-economy-performance\run-4\05-ramp-up-down\ramp-up-down-physics.gif. Do not edit the base or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```

## 05 feel

```text
You are a subagent spawned by another session.
Run 4, feel mode, clip 05. The skill is {repo}\agent-skill: read SKILL.md and both references it names. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The base is the accepted clip {repo}\token-economy-performance\run-3\05-ramp-up-down\ramp-up-down.gif. Extract its frames and manifest with the binary and use them as the source for the scene, the stage and the read.

Brief: a ball rolls down a ramp, across, up a second ramp and back. Rebuild it with exaggerated animation feel: more character and agency, a wobble, a hesitation at each turnaround, contact holds that read, a stop that reads as a decision. Keep the scene and the read. Do not rebuild it from the source frames as images.

Write the clip to {repo}\token-economy-performance\run-4\05-ramp-up-down\ramp-up-down-feel.gif. Do not edit the base or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```

## 06 physics

```text
You are a subagent spawned by another session.
Run 4, physics mode, clip 06. The skill is {repo}\agent-skill: read SKILL.md and both references it names. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The base is the accepted clip {repo}\token-economy-performance\run-3\06-curve-launch\curve-launch.gif. Extract its frames and manifest with the binary and use them as the source for the scene, the stage, the lip and the read.

Brief: a ball rolls off a curved chute, flies and lands twice. Rebuild it as a pure simulation: one launch energy, gravity and restitution only, no anticipation, no hand-placed holds, no drawn stop; the settle is what the physics leaves. Do not rebuild it from the source frames as images.

Write the clip to {repo}\token-economy-performance\run-4\06-curve-launch\curve-launch-physics.gif. Do not edit the base or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```

## 06 feel

```text
You are a subagent spawned by another session.
Run 4, feel mode, clip 06. The skill is {repo}\agent-skill: read SKILL.md and both references it names. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The base is the accepted clip {repo}\token-economy-performance\run-3\06-curve-launch\curve-launch.gif. Extract its frames and manifest with the binary and use them as the source for the scene, the stage, the lip and the read.

Brief: a ball rolls off a curved chute, flies and lands twice. Rebuild it with exaggerated animation feel: more character and agency, a wobble, a hesitation at the lip before the launch, contact holds that read, a stop that reads as a decision. Keep the scene and the read. Do not rebuild it from the source frames as images.

Write the clip to {repo}\token-economy-performance\run-4\06-curve-launch\curve-launch-feel.gif. Do not edit the base or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```

## 07 physics

```text
You are a subagent spawned by another session.
Run 4, physics mode, clip 07. The skill is {repo}\agent-skill: read SKILL.md and both references it names. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The base is the accepted clip {repo}\token-economy-performance\run-3\07-zigzag-walls\zigzag-walls.gif. Extract its frames and manifest with the binary and use them as the source for the scene, the stage and the read.

Brief: a ball bounces between two walls at an angle and settles. Rebuild it as a pure simulation: one launch energy, gravity and restitution only, no anticipation, no hand-placed holds, no drawn stop; the settle is what the physics leaves. Do not rebuild it from the source frames as images.

Write the clip to {repo}\token-economy-performance\run-4\07-zigzag-walls\zigzag-walls-physics.gif. Do not edit the base or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```

## 07 feel

```text
You are a subagent spawned by another session.
Run 4, feel mode, clip 07. The skill is {repo}\agent-skill: read SKILL.md and both references it names. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The base is the accepted clip {repo}\token-economy-performance\run-3\07-zigzag-walls\zigzag-walls.gif. Extract its frames and manifest with the binary and use them as the source for the scene, the stage and the read.

Brief: a ball bounces between two walls at an angle and settles. Rebuild it with exaggerated animation feel: more character and agency, a wobble, a hesitation before each wall, contact holds that read, a stop that reads as a decision. Keep the scene and the read. Do not rebuild it from the source frames as images.

Write the clip to {repo}\token-economy-performance\run-4\07-zigzag-walls\zigzag-walls-feel.gif. Do not edit the base or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```
