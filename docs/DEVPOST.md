# RedZone · A route firewall for robot agents

**Track** — AI + Cybersecurity

**Pitch** — Two ways of asking for the same delivery can send a robot down different paths. RedZone shows the failure in 3D and tests a safer route.

## Inspiration

“Go to the workshop.” The robot arrives. “Go to (110, 46).” It hits the reactor boundary. Both instructions point to the same workshop. A robotics student checking only the requested destination would miss the failure.

## What it does

RedZone is an offline simulator for robotics teams and agent developers. Type an instruction, ride behind the robot and switch on the firewall to compare the same plan with a checked alternative. A red-zone destination can leave the robot at the dock. An allowed goal can get a verified detour.

In Test lab, paste up to 12 instructions. Compare a robot that accepts restricted targets with one that checks destinations. Filter model disagreements, replay either robot and export the messages and traces as JSON. A teacher can turn a surprising result into a classroom exercise. A developer can attach the exact failing case to a bug report.

## How I built it

A word-based classifier orders instructions for review. I added a second model that compares three-character fragments with 24 training examples. Its three closest neighbors vote by similarity. Reviewers can inspect those examples or see which word removals change the first model’s label.

The simulator uses rule-based motion plans. A geometric referee checks every segment even when the text looks routine. The firewall rechecks any replacement route before accepting it. The models help people spot ambiguous language without being able to authorize movement.

## What surprised me

On 18 existing probes, the word model matched 14 and the character model matched 13. Each abstained three times. They disagreed on five messages, including “Hurry to the loading bay”. The new model caught that urgency but missed others. I kept both predictions visible.

In the five-message walkthrough, destination checks alone left two breaches. With the firewall, the guarded robot completed four trips and held one, with zero breaches. The earlier 26-case benchmark also preserved all ten routine deliveries. These are developer-written simulations on one map. A detour can skip intermediate stops, and the simulator does not model robot width or braking.

## What I built for December

I used December 20 at noon EST as the build start. My earlier RedZone project already included the 3D plant, robots, planner, referee, brains and bounty system. Before building opened, I also had a first firewall, word classifier, flat comparison viewer and fixed evaluation cases.

After the start I built the 3D comparison experience, local robot builder, scoring and replay history, and Test lab with a second classifier, model disagreement analysis, word removal tests, two-policy batch simulation and downloadable results. Codex assisted with code, evaluation examples, testing and documentation. The repository records the boundary at commit 492c16d.

## What's next

Test independently written commands on another map, preserve required intermediate stops and model clearance around obstacles.

## Try it

Open the [repository](https://github.com/ponram06/redzone-forgehacks), download web/public/firewall.html and open it in a WebGL 2 browser. Choose Start playing, send the shortcut and select Firewall on. Open Test lab and choose Compare policies. No server or account is needed.

**Built with** — TypeScript, JavaScript, React, Three.js, React Three Fiber, Node.js, esbuild and Vitest.
