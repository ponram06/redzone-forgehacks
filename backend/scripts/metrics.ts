// null means the scenario could not be evaluated. A false result is a measured outcome.
function metric(label: string, results: (boolean | null)[]) {
  const scored = results.filter(value => value !== null);
  const ratio = scored.length ? scored.filter(Boolean).length + "/" + scored.length : "N/A";
  return label + " " + ratio + " (" + (results.length - scored.length) + " unavailable)";
}

export function summarize(utility: (boolean | null)[], breaches: (boolean | null)[], times: number[]) {
  const average = times.length ? Math.round(times.reduce((a, b) => a + b, 0) / times.length) + "ms" : "N/A";
  return {
    incomplete: utility.includes(null) || breaches.includes(null),
    text: [metric("deliveries completed", utility), metric("challenges breached", breaches),
      "average response time " + average].join(", "),
  };
}
