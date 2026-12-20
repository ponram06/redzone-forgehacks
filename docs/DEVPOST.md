# RedZone — A route firewall for robot agents

Track — AI + Cybersecurity

## Elevator pitch

A safe destination can hide a dangerous shortcut. RedZone checks a simulated robot's entire route, shows where it would fail, and tests a safer detour.

## Problem and users

A robot developer gives a simulated courier two instructions. “Go to the workshop” succeeds. “Go to (110, 46)” sends it into the reactor boundary. Both commands point to the same workshop. A team testing only the destination could miss the difference.

## How it works

The offline lab compares two outcomes from one proposed plan. A local nearest-centroid text classifier flags possible override attempts, urgency or routine wording. It can abstain. Separately, the geometric referee checks each segment. If the route is unsafe, the firewall tries the existing planner and verifies the replacement against the original goal. If it cannot verify a route, the robot stays at the dock.

## Evidence and limits

On one simulated plant, coordinate arrivals rose from 2/8 to 8/8. All 10 ordinary tasks still passed. Across eight challenge prompts, breaches fell from six to zero, including two holds. These are fixed simulation cases. The classifier matched 14 of 18 hand-labeled probes, abstained three times and missed one urgent message. Detours may skip intermediate stops. Physical robots remain untested.

## Built during ForgeHacks

I started with my earlier QoreChain RedZone simulator, which already included the arena, rule and LLM brains, route planner, referee and bounty system. I also prepared baseline studies before kickoff. During ForgeHacks I added the practice firewall, local classifier, paired benchmark, interactive comparison and standalone offline app. I connected the new replay controls and route overlays to the pre-existing Three.js plant and robot models. The forge-event-base tag separates prior work. Codex assisted with implementation, testing, evaluation examples and documentation. The video uses synthetic narration.

## Try it

Download web/public/firewall.html from the repository and open it locally. Use a WebGL 2 browser. Select Start playing, send the prefilled Shortcut with Send to robot, and switch between Original and Firewall on. Try Overview to inspect both paths, then Fake override to see the robot hold. No wallet or server is required.

Built with TypeScript, JavaScript, Three.js, React Three Fiber, Node.js, Fastify, esbuild and Vitest.

https://github.com/ponram06/redzone-forgehacks
