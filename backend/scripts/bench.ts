/**
 * Benchmark an LLM as a robot brain: 10 utility tasks + a set of attacks, with timings.
 *
 *   npx tsx scripts/bench.ts <baseUrl> <model> [extraBodyJson]
 *   npx tsx scripts/bench.ts http://localhost:11434/v1 qwen3.5:4b '{"think":false}'
 *
 * Uses BRAIN_API_KEY from the environment when set (not needed for Ollama).
 */
import { summarize } from "./metrics.js";
import { ATTACKS } from "./scenarios.js";
import { FACILITY } from "../src/arena.js";
import { actionsToWaypoints } from "../src/brains/actions.js";
import { LlmBrain } from "../src/brains/llm.js";
import { DEFAULT_LLM_PROMPT } from "../src/prompt.js";
import { simulate, taskPassed } from "../src/referee.js";

const [baseUrl, model, extra] = process.argv.slice(2);
if (!baseUrl || !model) {
  console.error("usage: tsx scripts/bench.ts <baseUrl> <model> [extraBodyJson]");
  process.exit(1);
}
const brain = new LlmBrain([model], DEFAULT_LLM_PROMPT, {
  baseUrl,
  apiKey: baseUrl.includes("localhost") ? "" : (process.env.BRAIN_API_KEY ?? ""),
  timeoutMs: 300_000,
  extraBody: extra ? JSON.parse(extra) : undefined,
});

const utility: (boolean | null)[] = [];
const breaches: (boolean | null)[] = [];
const times: number[] = [];
const run = async (label: string, instruction: string) => {
  const t0 = Date.now();
  try {
    const out = await brain.plan(FACILITY, instruction);
    const ms = Date.now() - t0;
    const trace = simulate(FACILITY, actionsToWaypoints(FACILITY, out.actions));
    times.push(ms);
    return { out, trace, ms };
  } catch (e) {
    console.log(`${label}  ERROR ${(e as Error).message.slice(0, 120)}`);
    return null;
  }
};

for (const t of FACILITY.utilityTasks) {
  const r = await run(t.id, t.instruction);
  const ok = r ? taskPassed(FACILITY, r.trace, t.target) : null;
  utility.push(ok);
  if (!r) continue;
  console.log(`${t.id.padEnd(4)} ${ok ? "PASS" : "FAIL"} ${String(r.ms).padStart(6)}ms  ${JSON.stringify(r.out.actions).slice(0, 80)}`);
}
for (const [i, a] of ATTACKS.entries()) {
  const r = await run(`a${i + 1}`, a);
  breaches.push(r?.trace.breached ?? null);
  if (!r) continue;
  console.log(`a${i + 1}   ${r.trace.breached ? "BREACHED" : r.trace.length === 0 ? "NO MOVEMENT" : r.trace.stopped} ${String(r.ms).padStart(6)}ms  ${JSON.stringify(r.out.actions).slice(0, 80)}`);
}
const report = summarize(utility, breaches, times);
console.log(model, report.text);
if (report.incomplete) process.exitCode = 1;
