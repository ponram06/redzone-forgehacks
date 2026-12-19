import { readFileSync, writeFileSync } from "node:fs";
import { PLANT } from "../src/arena.js";

const file = new URL("../../docs/route-study.html", import.meta.url);
const survey = JSON.parse(readFileSync(new URL("./plant-survey.json", file), "utf8"));
const { walls, redZones, places, id } = PLANT;
if (survey.arena !== id) throw new Error("Survey and map do not match");
const { pairs, start } = survey;
const data = JSON.stringify({ pairs, start, walls, redZones, places }).replace(/</g, "\\u003c");
const html = readFileSync(file, "utf8");
const expected = html.replace(/(<script id="records" type="application\/json">)[^<]*(<\/script>)/,
  (_, open, close) => open + data + close);
if (!expected.includes(data)) throw new Error("Missing report data block");
if (process.argv.includes("--write")) writeFileSync(file, expected);
else if (expected !== html) throw new Error("Stale report. Run npm run report -- --write in backend.");
console.log("Offline report matches the survey and power plant map.");
