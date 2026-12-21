# ForgeHacks December 2026 · Submission audit

Reviewed December 21, 2026 against the [official requirements](https://forgehacks-december-2026.devpost.com/), [rules](https://forgehacks-december-2026.devpost.com/rules), [organizer announcement](https://forgehacks-december-2026.devpost.com/updates) and [schedule](https://forgehacks-december-2026.devpost.com/details/dates). This records evidence and open questions. Only the organizers can determine eligibility.

**Deadline** — December 27, 2026 at noon EST, 17:00 UTC or 22:30 IST. Check the latest announcements before submitting. The Devpost project manager was signed out during the audit. A prepared file does not confirm a saved Devpost field.

## What counts toward the build

The rules list kickoff on December 19. The overview and organizer announcement place the start of building on December 20 at noon EST. Use the later time. Earlier records calling the kickoff tag the build boundary are superseded by this audit. Keep the original history intact.

| Time in India | Evidence | Treatment |
| --- | --- | --- |
| Before Dec 19, 22:30 | Existing RedZone source and December 17 studies, including the earlier report preserved later at 2ecdb1b | Prior work |
| Dec 19 after kickoff through Dec 20, 16:13 | 6489b53, cc49658, 9986340, 3a5b4d4, 492c16d | Prior work including firewall, first classifier, paired results and flat viewer |
| Dec 20, 22:30 onward | fdf1dd9, 8ec205d and subsequent Test lab work | New 3D integration, local game and two-policy model review workflow |

Use **git log --reverse --format="%h %aI %s" 492c16d..HEAD** and **git diff --stat 492c16d..HEAD**. The [online comparison](https://github.com/ponram06/redzone-forgehacks/compare/492c16d6f8e18c8f4f2d19aef6a7cb2a8025addd...main) shows only published revisions. The original arena, current bundle size and auto-generated lines are poor measures of new work. Review [the new model](../backend/src/neighbors.ts), [batch logic](../backend/src/review.ts), [interface](../web/src/ForgeReview.jsx) and [tests](../backend/test/review.test.ts) directly.

## Requirement check

| Item | Finding on December 21 | Remaining check |
| --- | --- | --- |
| Working AI project with practical users | Two local classifiers, 3D comparison and batch replay work offline. [README](../README.md) documents the simulation limits. | Verify the same experience from the final public revision. |
| Name, pitch, one track and written story | [Devpost copy](DEVPOST.md) includes users, problem, approach, AI, value, evidence and prior work. AI + Cybersecurity fits safer agents. | Verify those fields in the actual draft. |
| GitHub source and clear README | [Repository](https://github.com/ponram06/redzone-forgehacks) was public. Its main branch was at 492c16d at audit time. | Publish the reviewed revision before judging and check its README and HTML while signed out. |
| Public video of up to three minutes | Two local drafts measured about 1 minute 57 seconds each. Both predate Test lab. A local file cannot satisfy public access. | [Record the current workflow](FORGEHACKS-DEMO.md), check attribution, publish and test playback while signed out. Missing video or code prevents judging. |
| Recommended supporting materials | README contains an architecture diagram, [plant](forge-home.jpg), [replay](forge-3d.jpg) and [Test lab](forge-review.jpg) screenshots. | Add current images to the gallery. Hosting the simulator separately is optional. |
| One team entry, all contributors listed | Solo is within the permitted range of one to four. AI coding assistance is permitted and [disclosed](../AI_USAGE.md). | Confirm registration, one entry, correct member and selected track in the [project manager](https://devpost.com/submit-to/32319-forgehacks-december-2026/manage/submissions). |
| Student and individual eligibility | Unverified. | Confirm current high school, undergraduate or graduate enrollment, age of at least 13 and applicable local consent age, guardian permission if under 18, location eligibility and no organizer, judge, mentor or immediate-family exclusion. |
| Substantial new work | Explicit disclosure and dated history are available. Much of the simulator and first firewall existed earlier. | Confirm any October ForgeHacks submission history. If applicable, identify that entry and describe the significant December differences. Ask organizers if uncertain about the scope. |
| Rights and conduct | Demo uses a fictional plant and local simulated actions. No physical control or real payouts. | Confirm permission for reused code, assets, voices and media. Follow the event conduct rules. Review the organizer and sponsor promotional license before submission. |

## Evidence for the five equally weighted criteria

- **Impact** — Show how the same destination produces a different route, then export a reproducible bug report. Avoid claiming physical deployments.
- **Technical implementation and AI** — Inspect nearest neighbors, remove a word and demonstrate a disagreement. Model scores and route outcomes answer different questions.
- **Creativity** — Hold the goal fixed and compare the influence of wording, robot policy and route checking separately.
- **Execution** — Run the five-message example, replay a case and inspect JSON. The local verification run passed 139 tests in 14 files, both baselines, the survey, stored results, bundle check and production build.
- **Presentation** — Use the [recording guide](FORGEHACKS-DEMO.md) and the [short project story](DEVPOST.md). Show a failure, a repair and a limitation.

If selected for a prize, monitor the registered email and respond within the stated 14-day claim window.
