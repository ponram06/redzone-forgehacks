import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Use npm's own JS entry point so the same command works on Windows and Linux.
const npm = process.env.npm_execpath;
if (!npm) throw new Error("Run npm --prefix backend run verify from the repository root.");

function run(folder, ...args) {
  console.log("\n> " + folder + " / npm " + args.join(" "));
  const cwd = fileURLToPath(new URL("../../" + folder + "/", import.meta.url));
  const result = spawnSync(process.execPath, [npm, ...args], { cwd, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

run("backend", "run", "typecheck");
run("backend", "run", "baseline", "--", "--check");
run("backend", "run", "baseline:practice", "--", "--check");
run("backend", "run", "survey");
run("backend", "run", "report");
run("backend", "run", "paired");
run("backend", "run", "demo", "--", "--check");
run("backend", "test");
run("web", "run", "build");
console.log("\nVerified both baselines and the plant survey, backend tests and the production web build.");
