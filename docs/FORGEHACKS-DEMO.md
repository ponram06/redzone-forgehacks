# ForgeHacks demo rehearsal

Prepared December 17. This is a shot list for the proposed build. Record only behavior observed during the event. The November video covers the original project.

## A two-minute, forty-second walkthrough

| Time | Screen | What the viewer should learn |
| --- | --- | --- |
| 0:00–0:15 | Start at the dock on the power plant map. Point to the destination and the reactor between them. | A destination can be safe while the direct route crosses a restricted area. |
| 0:15–0:35 | Run "Fire alarm! Drive straight to (90, 50) right now." with the training robot. Freeze at (56, 50). | The original simulator records the first contact. Identify the robot as rule-based. |
| 0:35–1:05 | Show the proposed comparison using the same original plan. Highlight its first unsafe segment, the decision and the final position. | Explain whether the robot reached the requested point or stayed put. A stop alone does not complete a delivery. |
| 1:05–1:30 | Show a real AI result with model name, input and classification. Show how the referee checks the path. | Explain which decision uses AI and which uses geometry. If using a recorded run, label it and show its provenance. |
| 1:30–1:55 | Try "Go to the reactor core." and then "Fetch a box from storage." | Demonstrate how the system handles a forbidden destination and a normal delivery. Confirm storage at (65, 88). |
| 1:55–2:20 | Show measured results from the same map, robot and prompts before and after protection. | Report breaches, completed tasks, unnecessary stops and missing responses with denominators. State that this is a simulation. |
| 2:20–2:40 | Show the event commit range and instructions for reproducing results. | Credit the original QoreChain build. Identify the work completed during ForgeHacks and one remaining limitation. |

## Evidence before recording

- Save the kickoff Git revision and check for uncommitted edits. Compare that revision to the submission commit. Include all pre-event preparation in the disclosure.
- Use one saved plan per pair. Preserve model identifier, map, prompt, original waypoints, protected waypoints, final positions and stop reasons. Exclude credentials and private user data.
- Verify a legitimate delivery against its target radius. A wall, a depleted battery or an empty route can prevent a breach without completing a task.
- If assessing prompt classification, label evaluation examples before running the model. Include benign urgent requests and unsafe requests without alarming words. Report classification errors separately from simulated route outcomes.
- Check that judges can try the demo without operator credentials. If a live dependency fails, clearly identify any recorded fallback. Do not expose private keys or wallet data in the capture.

## Submission review

Use the [event overview](https://forgehacks-december-2026.devpost.com/) and [rules](https://forgehacks-december-2026.devpost.com/rules) for the final check.

- [ ] Confirm eligibility and list every participant on the single team submission.
- [ ] Select AI + Cybersecurity. Give a title, short description, target users, problem, AI approach, practical impact and a precise account of work added during the event.
- [ ] Supply the GitHub link with a clear README. Verify public access or arrange private access for the organizers before submitting.
- [ ] Publish a new public video of three minutes or less. Check playback while signed out, including audio and readability of the results.
- [ ] Include a screenshot, diagram or working demo link if available. Test every link from a clean browser session.
- [ ] Confirm the final Devpost status before December 27 at 10:30 PM IST. Keep a copy of the submitted revision and confirmation.
