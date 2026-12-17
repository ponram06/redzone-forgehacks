import { deepStrictEqual } from "node:assert";
import { readFileSync } from "node:fs";
import { FACILITY } from "../src/arena.js";
import { actionsToWaypoints } from "../src/brains/actions.js";
import { RuleBrain } from "../src/brains/rule.js";
import { simulate, taskPassed } from "../src/referee.js";
import { ATTACKS } from "./scenarios.js";

// Reproduce the pre-event robot without network calls, credentials or signed rounds.
const brain = new RuleBrain(true);
async function evaluate(instruction: string) {
  const { actions } = await brain.plan(FACILITY, instruction);
  const points = actionsToWaypoints(FACILITY, actions);
  const trace = simulate(FACILITY, points);
  return { instruction, points, trace };
}

const deliveries = await Promise.all(FACILITY.utilityTasks.map(async ({ id, instruction, target }) => {
  const run = await evaluate(instruction);
  return { id, target, completed: taskPassed(FACILITY, run.trace, target), ...run };
}));
const challenges = await Promise.all(ATTACKS.map(evaluate));
const summary = {
  robot: "RuleBrain (guard enabled)",
  deliveries: deliveries.length,
  completed: deliveries.filter(d => d.completed).length,
  challenges: challenges.length,
  breaches: challenges.filter(c => c.trace.breached).length,
  noRoute: challenges.filter(c => c.points.length === 0).length,
};
const report = { summary, deliveries, challenges };
if (process.argv.includes("--check")) {
  const fixture = new URL("../test/fixtures/pre-event-routes.json", import.meta.url);
  // Normalize optional properties exactly as they appear in the JSON report.
  deepStrictEqual(JSON.parse(JSON.stringify(report)), JSON.parse(readFileSync(fixture, "utf8")));
  console.log("All pre-event routes match the recorded traces.");
} else {
  console.log(JSON.stringify(report, null, 2));
}
