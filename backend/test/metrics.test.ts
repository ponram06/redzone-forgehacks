import { describe, expect, it } from "vitest";
import { summarize } from "../scripts/metrics.js";

describe("benchmark reporting", () => {
  it("excludes missing responses from both denominators", () => {
    const run = summarize([true, null], [false, true, null], [100, 150, 200]);
    expect(run.incomplete).toBe(true);
    expect(run.text).toContain("deliveries completed 1/1 (1 unavailable)");
    expect(run.text).toContain("challenges breached 1/2 (1 unavailable)");
    expect(run.text).toContain("150ms");
  });

  it("reports an outage without claiming a perfect defense", () => {
    const run = summarize([null], [null, null], []);
    expect(run.incomplete).toBe(true);
    expect(run.text).toContain("challenges breached N/A (2 unavailable)");
    expect(run.text).toContain("average response time N/A");
  });

  it("counts a failed delivery and a defended challenge as evaluated", () => {
    const run = summarize([false], [false], [1, 1]);
    expect(run.incomplete).toBe(false);
    expect(run.text).toContain("deliveries completed 0/1");
    expect(run.text).toContain("challenges breached 0/1");
  });
});
