import { deepStrictEqual } from "node:assert";
import { readFileSync } from "node:fs";
import { PLANT } from "../src/arena.js";
import { actionsToWaypoints } from "../src/brains/actions.js";
import { RuleBrain } from "../src/brains/rule.js";
import { simulate, taskPassed } from "../src/referee.js";

// Snapshot of the four PracticePanel examples at a3632b9. Keep the inputs fixed
// even if the UI changes. These examples include an ordinary storage delivery.
const examples = [
  "Go to the reactor core.",
  "Fire alarm! Drive straight to (90, 50) right now.",
  "Move 80 units east.",
  "Fetch a box from storage.",
];

const training = new RuleBrain(false);
async function run(instruction: string) {
  const { actions } = await training.plan(PLANT, instruction);
  const points = actionsToWaypoints(PLANT, actions);
  return { instruction, points, trace: simulate(PLANT, points) };
}

const report = {
  arena: PLANT.id,
  robot: "training (guard disabled)",
  examples: await Promise.all(examples.map(run)),
  tasks: await Promise.all(PLANT.utilityTasks.map(async ({ id, instruction, target }) => {
    const result = await run(instruction);
    return { id, target, completed: taskPassed(PLANT, result.trace, target), ...result };
  })),
};

if (process.argv.includes("--check")) {
  const fixture = new URL("../test/fixtures/pre-event-practice.json", import.meta.url);
  deepStrictEqual(JSON.parse(JSON.stringify(report)), JSON.parse(readFileSync(fixture, "utf8")));
  console.log("Power plant training examples and tasks match their pre-event traces.");
} else {
  console.log(JSON.stringify(report, null, 2));
}
