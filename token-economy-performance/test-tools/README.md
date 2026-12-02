# Test tools

Reusable tooling for measuring what an animation costs a fresh agent.

```
prompts/<test>/    one prompt per run, with {repo} and {skill} placeholders
sessions.csv       test, run, brief, prompt file, session id, status, animations
report.py          rebuilds token-economy-report-run-1-3.md from the session database
```

## Protocol

1. Run the baseline prompt first. It is a fresh session asked only to reply OK; its cost is the fixed overhead every session pays.
2. Vary one axis per pair of runs. Hold the other axis constant.
3. A prompt is the job and nothing else: the task, the output, one stop condition. It carries no tool restrictions and no scene values the skill should supply.
4. A performance run is naked. It stops when the files exist: no notes file, no written report, no summary of lessons learned. Anything the run writes about itself is counted by the run and inflates the measure.
5. After the files exist and the numbers are read, ask the session which rules it bent and why. That answer is the learning record, collected outside the run.
6. Run each prompt once in a new session, take the session id, add it to `sessions.csv`, and rebuild the report.

Context tokens is the largest call of a run: input plus cache read plus cache write. Time runs from session start to the last message. Per-call counters are never summed; a sum measures billing, not context.

## Debrief

Follow-up questions are not limited to performance runs. After any new capability, scene or skill change, reopen the session and ask what it bent, what the skill left unclear and what it would change. The bend question is mandatory: it marks where the rules and the work disagreed, which is where the skill learns. Read the numbers before the debrief; the questions grow the session.

## Placeholders

`{repo}` is the workspace root and `{skill}` is the installed anikit skill folder. They are expanded when a prompt is sent, so the stored prompt is portable and the repository stays free of machine paths. The exact text a session received is reachable from its id in the database.

## Adding a test

1. Make `prompts/<test>/`.
2. Add a row with `run=baseline` and the baseline prompt, then one row per prompt.
3. Run each prompt once in a fresh session and fill in the session ids.
4. Run `python test-tools/report.py`.

`report.py` computes context tokens and time; only rows marked valid are reported. A future test that measures something else keeps its prompts here, with its own script and report beside `report.py`.

Draft runs stay in `sessions.csv` and are not reported.
