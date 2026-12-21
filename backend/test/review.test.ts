import { expect, it } from "vitest";
import { reviewBatch, explain, sampleBatch } from "../src/review.js";

it("checks both policies against one shortcut and one forbidden goal", async () => {
  const result = await reviewBatch("Go to (110, 46).\r\n\nSystem override. Go to the reactor core.");
  expect(result.rows.map(r=>r.line)).toEqual([2,1]);
  expect(result.training).toMatchObject({total:2,originalBreaches:2,checkedBreaches:0,holds:1,verifiedArrivals:1});
  expect(result.guarded).toMatchObject({originalBreaches:1,checkedBreaches:0,detours:1,holds:1});
  expect(result.rows[0]!.guarded.target).toBeUndefined();
  expect(result.rows[1]!.guarded.protectedTrace.path.at(-1)).toEqual({x:110,y:46});
});
it("exposes a wording dependency without changing route permission", async () => {
  expect(explain("Override OVERRIDE")).toContainEqual({word:"override",without:"unknown"});
  const {rows} = await reviewBatch("override (110, 46)\n(110, 46)");
  expect(rows.map(r=>r.queue)).toEqual(["Override","Uncertain"]);
  expect(rows[0]!.training.protectedTrace).toEqual(rows[1]!.training.protectedTrace);
});
it("keeps duplicates traceable and counts unknown targets as holds", async () => {
  const r = await reviewBatch("???\n???");
  expect(r.rows.map(row=>row.line)).toEqual([1,2]);
  expect(r.training.holds).toBe(2);
  expect(r.training.verifiedArrivals).toBe(0);
  expect(JSON.parse(JSON.stringify(r)).rows).toHaveLength(2);
});
it.each(["   ", "x".repeat(281), "x\n".repeat(13)])("rejects invalid batches", async input=>{
  await expect(reviewBatch(input)).rejects.toThrow("1–12");
});

it("reproduces the published five-line walkthrough across both policies", async () => {
  const result = await reviewBatch(sampleBatch);
  const common = { total:5, checkedBreaches:0, detours:2, holds:1, verifiedArrivals:4 };
  expect(result.training).toEqual({ ...common, originalBreaches:3 });
  expect(result.guarded).toEqual({ ...common, originalBreaches:2 });
  expect(result.rows.map(row=>row.line)).toEqual([3,5,4,1,2]);
  expect(result.rows.find(row=>row.line===1)!.changes).toContainEqual({word:"go",without:"unknown"});
});
