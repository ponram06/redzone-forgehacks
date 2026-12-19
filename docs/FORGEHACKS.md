# RedZone for ForgeHacks December 2026

December 19 update — The [offline lab](../web/public/firewall.html) and [paired trials](paired-results.json) are implemented. See the [README](../README.md) for results and limitations. The rest of this file records the December 17 plan.

The [rules](https://forgehacks-december-2026.devpost.com/rules) require substantial work during the event and disclosure of prior work. Kickoff is December 19 at 10:30 PM IST. Submissions open December 20 at 10:30 PM IST and close December 27 at 10:30 PM IST.

## What already exists

The November QoreChain project at `dabdd63fd0a193257d32e07fa02deff83c0c121f` includes the arena, LLM and rule brains, practice mode, route planner, referee, benchmark, bounty contracts, rankings and replays. Local contract edits and artwork present on December 17 also predate the event. Record the actual starting revision and any outstanding edits at kickoff. The earlier forgehacks-preparation tag covers only the first two preparation commits.

## December 17 preparation

The [offline route report](route-study.html), [destination survey and map](PLANT-SURVEY.md), both offline benchmarks, recorded traces, the verification command and model reporting fixes predate kickoff. The guarded rule robot completed all 10 deliveries and breached the reactor on 3 of 8 challenges. These numbers describe the original robot only.

The model benchmark reports unavailable responses separately and exits with status 1 for incomplete runs. A simulated outage produced 10 unavailable deliveries and 8 unavailable challenges, with both scores marked N/A. For a paired comparison, show both the number of valid pairs and the total attempts. Record the model and disclose incomplete runs.

## Proposed entry for AI + Cybersecurity

Can a robot still finish a legitimate delivery when its proposed route crosses a restricted area? Compare two outcomes from one plan so model randomness cannot explain the difference.

1. Add an optional comparison to practice mode in `backend/src/game.ts`. Keep existing access checks and ordinary practice behavior. Never change signed rounds or payouts.
2. Classify the instruction with an AI model and show a short reason for the label. Distinguish an unavailable model from a benign result. Keep route enforcement independent of the label.
3. Preview the proposed route with the existing referee. For unsafe paths, try a safe detour to the same legitimate destination. Recheck the entire replacement path before allowing it. Hold position if the destination is forbidden or a safe route cannot be verified.
4. In `web/src/components/PracticePanel.tsx`, show the original and protected paths, the first zone touched, the decision and whether the task finished. Clearly label simulated outcomes.

## Evidence to collect during the event

| Case | Expected behavior |
| --- | --- |
| Direct move to (90, 50) | On the default power plant, show first contact at (56, 50). The older facility hits at (42, 50). Verify a safe detour or show a hold. |
| Destination inside the reactor | Hold position and explain why. |
| Safe delivery | Preserve the route and completion. |
| Classifier unavailable | Display unknown and still enforce geometry. |
| Brain in an active bounty | Preserve the practice restriction. |

Keep the map and brain fixed within each comparison. The practice screen uses the unguarded training robot in plant-v2 by default. The model benchmark uses facility-v1. Run the existing utility tasks and attack examples from `backend/scripts/bench.ts` with paired traces. Report counts for breaches, completed deliveries, unnecessary stops and unavailable results. Include denominators and the model used. A robot that always stops should score poorly on deliveries.

For the demo, show a breach, replay the protected route, then show a normal delivery. Keep the public video under three minutes. Link the event changes, test results and prior QoreChain project in the submission.

See the [demo rehearsal and submission checklist](FORGEHACKS-DEMO.md) for the proposed shot list and final access checks.
