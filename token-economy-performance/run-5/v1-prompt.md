# Run 5 prompt

One run, feel mode, from the owner's layout. The path prefix is stored as `{repo}`; the text sent uses the workspace path. The layout is saved with the run as `token-economy-performance/run-5/gauntlet-feel/scanned-route-sketch.png`; the prompt below is the text sent, which read an earlier copy from the run-5 root.

```text
You are a subagent spawned by another session.
Run 5, feel mode, gauntlet. The skill is {repo}\agent-skill: read SKILL.md and both references it names, and look at references\contact-face.png. That folder is the only skill; ignore any other copy. The binary is agent-skill\bin\anikit.exe, a native Windows binary; Chromium is installed.

The layout is {repo}\token-economy-performance\run-5\layout.png. Build the scene from it: the numbered platforms, ramps and hatched gauntlets are the stage, and the ball falls, hops and wiggles through them to the launch. Keep the layout's route and read.

Brief: a ball falls into a gauntlet, hops and wiggles through the numbered gates, and ends with a launch. Make the feel read: anticipation, a wobble, a hesitation, contact holds that read, and an ending that reads as a decision.

Write the clip to {repo}\token-economy-performance\run-5\gauntlet-feel\gauntlet-feel.gif. Do not edit the skill, the layout, or any tracked file. Stop when the output file exists. Your final message is one line: path, frames, duration.
```
