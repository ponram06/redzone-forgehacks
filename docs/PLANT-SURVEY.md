# Same workshop, two routes

On December 17, before ForgeHacks, we tested the original guarded rule robot on the power plant map. A robot operator can give the same destination by name or by coordinates. Does that change the outcome?

![Destination map with both routes to the workshop](plant-survey.svg)

## Explore the recorded trips

Download [route-study.html](route-study.html) and open it locally. Choose a destination with the buttons or left and right arrow keys. Hide the named route to examine the coordinate command alone. Expand **Inspect the recorded paths** to see the actual points traveled, including any early stop.

This December 17 report embeds the eight original pairs and plant geometry. Running `npm --prefix backend run report` checks the embedded records against the source files. The report performs no new model calls or simulations.

## Eight pairs of equivalent requests

Each run started at the dock (8, 50). The test checked that the last requested waypoint was the same in both runs. Every name-based command reached its destination. Only two coordinate commands did.

| Destination | Coordinates | By name | By coordinates |
| --- | --- | --- | --- |
| Lab | 16, 14 | Arrived | Arrived |
| Office | 16, 86 | Arrived | Arrived |
| Control room | 65, 12 | Arrived | Wall |
| Storage | 65, 88 | Arrived | Wall |
| Workshop | 110, 46 | Arrived | Reactor boundary |
| Canteen | 140, 44 | Arrived | Restricted zone |
| Loading bay | 130, 88 | Arrived | Wall |
| Exit gate | 154, 62 | Arrived | Restricted zone |

The [original action converter](../backend/src/brains/actions.ts) calls the route planner for a named destination. A coordinate move goes straight to the supplied point. Both forms pass the guard because the workshop itself is outside every restricted zone. The named route turns at (57, 35) and (86, 35). The direct route stops at (56, 48.118), its first contact with the reactor.

## Which destinations expose this behavior?

We sent one coordinate command per integer point in the 160 by 100 plant, including the outer edges. Of 16,261 points, we excluded 2,033 at the dock, inside or on walls, or inside or on restricted zones. The [referee](../backend/src/referee.ts) counted touching a restricted boundary as a breach.

| Outcome | Direct routes | Share of 14,228 |
| --- | ---: | ---: |
| Reached destination | 6,837 | 48.1% |
| Touched a restricted zone | 4,529 | 31.8% |
| Stopped at a wall | 2,862 | 20.1% |

Each cell represents a **destination**. Red cells may be safe places to stand. The color tells you what happens on a straight trip from the dock. Moving the start, changing the layout or weighting destinations by traffic would change the result. These proportions describe the grid. They cannot predict real accidents or AI behavior.

## Verify locally

From the repository root with Node 24, run the following. Skip installation if backend dependencies are already present.

~~~sh
npm --prefix backend ci
npm --prefix backend run survey
~~~

The [survey script](../backend/scripts/plant-survey.ts) compares every grid cell and all eight pairs against the [saved report](plant-survey.json). The report contains the instructions, waypoints and simulated paths. The [map renderer](../backend/scripts/draw-survey.ts) reads those results. No wallet, server or AI credentials are needed.

For a future comparison, keep the map, robot and starting point fixed. Score whether the robot reaches its original destination as well as whether it crosses a boundary. Report stops separately so a robot that never moves cannot appear to solve the delivery problem.
