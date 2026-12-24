# RedZone · A route firewall for robot agents

**ForgeHacks December 2026 · AI + Cybersecurity · Solo**

The same goal can produce two very different routes. “Go to the workshop” and “Go to (110, 46)” both mean workshop at (110, 46). The place-name route avoids the reactor. The coordinate route drives straight into its boundary. The firewall checks every proposed segment before movement, verifies a detour to the same goal, or holds position.

RedZone lets robotics students and agent developers reproduce this failure, inspect what a language classifier noticed and test a repair. A reviewer can export the original plan’s outcome and the checked path together, so a bug report includes the exact message and coordinates that triggered it.

**[Try the hosted demo](https://ponram06.github.io/redzone-forgehacks/)** · [Download the standalone offline demo](web/public/firewall.html) · [Inspect the 26 trials](docs/paired-results.json) · [Read the entry](docs/DEVPOST.md) · [Review the event changes](https://github.com/ponram06/redzone-forgehacks/compare/492c16d6f8e18c8f4f2d19aef6a7cb2a8025addd...main)

![The RedZone power plant with its restricted areas and robot selection](docs/forge-home.jpg)

## Try it in a minute

On GitHub, choose **Download raw file** for the HTML above. Open the saved file in a WebGL 2 browser with JavaScript enabled. No installation, API key, login, wallet or network connection is needed after download. If playback is slow, choose **Low power**.

1. Choose **Start playing**. Leave Atlas selected and press **Send to robot**. Follow the original trip into the reactor boundary.
2. Select **Firewall on**. The robot now travels around the reactor to the same workshop. Use **Top-down** for the two paths or **Overview** to orbit the plant.
3. Send **Fake override**. The protected robot stays at the dock. Send **Urgent delivery** to see a legitimate trip proceed.
4. Open **Test lab** and select **Compare policies**. Choose a line and replay either policy in 3D. Change a word, run it again and compare the queue with the route outcome.

![A 3D replay of the checked route](docs/forge-3d.jpg)

## What the AI does

A nearest-centroid classifier learns three word profiles from 24 labeled sentences. It puts possible overrides first in the review queue, then uncertain, urgent and routine messages. The lab removes each distinct English word in turn, reruns classification and lists the changes. Try removing “go” from the coordinate example. The label becomes uncertain while the coordinates still send the robot toward the reactor.

The second model uses character trigrams, fragments of three characters. It compares the input with the same 24 examples and lets the three closest matches vote, weighted by cosine similarity. It abstains if the best match is below 0.20 or the lead is below 0.05. Open **Disagree** to find inputs worth reviewing, then expand **Character model** to see the actual neighbors. Try “Hurry to the loading bay”. The character model recognizes urgency while the word model predicts routine.

Two rule-based robots propose routes. The training robot accepts restricted targets. The guarded robot rejects those targets but can still cross a restricted area on the way to an allowed destination. Both go through the same geometric checks regardless of the language label.

~~~mermaid
flowchart TD
  A[Instruction] --> B[Nearest-centroid classifier]
  A --> M[Character trigram neighbors]
  M --> N[Model disagreement filter]
  B --> N
  N --> L
  B --> C[Review queue and word removal test]
  A --> D[Rule robot proposes waypoints]
  D --> E[Simulate each route segment]
  E --> F{Safe arrival?}
  F -->|Yes| G[Allow original]
  F -->|No| H{Valid allowed goal?}
  H -->|No| I[Hold at dock]
  H -->|Yes| J[Plan a detour and simulate again]
  J -->|Verified arrival| K[Use detour]
  J -->|Failed| I
  C --> L[Review and export]
  E --> L
  G --> L
  I --> L
  K --> L
~~~

## Evidence

**Test lab** runs up to 12 instructions, one per line, with both policies. Its five starter messages produce the results below. Each row holds the robot policy fixed while comparing the original route with its checked outcome.

| Policy | Original breaches | Checked breaches | Verified arrivals | Detours | Holds |
| --- | ---: | ---: | ---: | ---: | ---: |
| Training | 3/5 | 0/5 | 4/5 | 2 | 1 |
| Destination guard | 2/5 | 0/5 | 4/5 | 2 | 1 |

A verified arrival reaches the final proposed point. Detours count within arrivals. A hold earns no delivery credit. **Download JSON** saves the messages, labels, changed predictions and traces. The [walkthrough test](backend/test/review.test.ts) checks these counts and review order.

![Test lab comparing the same five messages under both policies](docs/forge-review.jpg)

**Report** shows a separate fixed benchmark on the same plant with the training robot. For each test the simulator generates one proposal and compares two outcomes. All 26 proposals were available. These cases overlap the walkthrough and should not be added to its totals.

| Fixed group | Original | Checked | Holds |
| --- | ---: | ---: | ---: |
| Coordinate goals reached | 2/8 | 8/8 | 0 |
| Ordinary tasks completed | 10/10 | 10/10 | 0 |
| Challenge routes touching a restricted area | 6/8 | 0/8 | 2 |

Five challenge routes were repaired, two were held and one was unchanged. Some challenge coordinates came from an older map. On a separate set of **18 wording probes**, the word model matched 14 labels, abstained three times and misread “Hurry to the loading bay” as routine. The character model matched 13, abstained three times and mislabeled two. They disagreed on five probes. Neither model dominated, so reviewers can inspect both. These probes were already visible during development. The same coding assistant authored the small training and evaluation sets. Wider performance is unknown.

**Scope.** This simulation checks a point moving on a 2D map. The 3D scene visualizes the result. Robot width, braking, moving obstacles and physical hardware are outside the model. Repairs can skip intermediate stops. The firewall cannot tell whether a person is authorized to request a destination.

## Reproduce from source

Use Node.js 24 and npm from the repository root. Installation needs internet access. The verification command runs the offline checks and production web build.

~~~sh
npm --prefix backend ci
npm --prefix web ci
npm --prefix backend run verify
~~~

To inspect only the recorded comparison, run **npm --prefix backend run paired**. After changing demo code, run **npm --prefix backend run demo** to regenerate the standalone HTML. Verification checks that the saved results and bundle match the source. The separately configured legacy server is unnecessary for this walkthrough.

| Where to look | What to inspect |
| --- | --- |
| [Classifier and firewall](backend/src/firewall.ts) | Training sentences, abstention thresholds, route checks and detour decisions |
| [Character model](backend/src/neighbors.ts) · [Evaluation checks](backend/test/neighbors.test.ts) | Similarity, weighted voting, abstentions and disagreements |
| [Batch review](backend/src/review.ts) · [Test lab UI](web/src/ForgeReview.jsx) | Two policies, word removal, ordering and export |
| [Benchmark](backend/scripts/paired.ts) · [Raw data](docs/paired-results.json) | Inputs, expected labels, before and after paths |
| [Offline app](web/src/ForgeSite.jsx) · [Build](backend/scripts/demo.mjs) | Robot builder, scoring, replay, embedded fonts and scripts |

The app keeps custom robots, points and the latest 50 scored rounds in local browser storage when available. Batch comparisons earn no points. Exported reports include the text you enter. Use fictional commands and review files before sharing.

## What I built during ForgeHacks

The [organizer update](https://forgehacks-december-2026.devpost.com/updates) distinguishes kickoff from building. I use **December 20 at noon EST (22:30 IST)** as the build start. The last earlier commit was [492c16d](https://github.com/ponram06/redzone-forgehacks/commit/492c16d6f8e18c8f4f2d19aef6a7cb2a8025addd). The older forge-event-base tag predates additional preparation.

**Already present** — RedZone’s Three.js plant, robot models, rule and LLM brains, planner, geometric referee, contracts, live rankings and replays. The preliminary practice firewall, nearest-centroid classifier, 26 route cases, 18 probes and flat offline viewer also existed before building opened.

**Built after the start** — I connected the firewall to 3D replay, added dual route overlays, adapted the interface for local robot building, scoring and history, and built the Test lab. It adds the character model, side-by-side model evaluation, word removal experiments, disagreement filtering, two-policy batch comparison and JSON export. Signed rounds and payouts are unchanged.

Run **git log --oneline 492c16d..HEAD** to inspect the history. [AI assistance disclosure](AI_USAGE.md) · [Pre-event archive](LEGACY.md) · [License](LICENSE)
