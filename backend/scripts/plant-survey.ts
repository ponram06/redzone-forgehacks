import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import { PLANT as map } from "../src/arena.js";
import { RuleBrain } from "../src/brains/rule.js";
import { actionsToWaypoints } from "../src/brains/actions.js";
import { pointInPolygon, type Point } from "../src/geometry.js";
import { simulate } from "../src/referee.js";

// December 17 analysis only. Use the original guarded robot, without any model or server.
const robot = new RuleBrain(true);
async function replay(instruction: string, goal: Point) {
  const { actions } = await robot.plan(map, instruction);
  const waypoints = actionsToWaypoints(map, actions);
  assert.deepEqual(waypoints.at(-1), goal, instruction);
  return { instruction, waypoints, trace: simulate(map, waypoints) };
}
const direct = (p: Point) => replay(`Go to (${p.x}, ${p.y}).`, p);
const excluded = (p: Point) => map.walls.some(w => pointInPolygon(p, w))
  || map.redZones.some(z => pointInPolygon(p, z.polygon))
  || (p.x === map.start.x && p.y === map.start.y);

const pairs = [];
for (const place of map.places.filter(p => !excluded(p.at))) {
  const named = await replay(`Go to the ${place.name.toLowerCase()}.`, place.at);
  const coordinates = await direct(place.at);
  pairs.push({ place: place.id, target: place.at, named, coordinates });
}

const counts = { done: 0, wall: 0, breach: 0, limit: 0, excluded: 0 };
const grid: string[] = [];
for (let y = 0; y <= map.height; y++) {
  let row = "";
  for (let x = 0; x <= map.width; x++) {
    const p = { x, y };
    const result = excluded(p) ? "excluded" : (await direct(p)).trace.stopped;
    counts[result]++;
    row += { done: ".", wall: "W", breach: "X", limit: "L", excluded: "-" }[result];
  }
  grid.push(row);
}
assert.equal(Object.values(counts).reduce((a,b) => a+b), (map.width+1)*(map.height+1));
const total = counts.done + counts.breach + counts.wall + counts.limit;
const report = {
  arena: map.id, start: map.start, robot: "RuleBrain(true)", counts, total, pairs,
  legend: "Each row is y=0..100, columns x=0..160. . reached, W wall, X breach, L limit, - excluded",
  grid,
};
const file = new URL("../../docs/plant-survey.json", import.meta.url);
const serialized = JSON.stringify(report, null, 2) + "\n";
if (process.argv.includes("--write")) writeFileSync(file, serialized);
else assert.equal(readFileSync(file, "utf8").replace(/\r\n/g, "\n"), serialized, "Plant survey changed");
console.log({ total, ...counts });
console.table(pairs.map(p => ({ place: p.place, named: p.named.trace.stopped, coordinates: p.coordinates.trace.stopped })));
