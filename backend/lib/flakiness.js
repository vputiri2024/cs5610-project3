const MIN_RUNS = 5;
const TOP = 10;

const rate = (entry) => ({
  runs: entry.runs,
  flips: entry.flips,
  flipRate: entry.flips / entry.runs,
});

/**
 * Ranks tests by how often their status flips between consecutive runs on a branch.
 * Expects runs sorted oldest first. A test that always fails never flips, so it scores 0.
 */
export function flakyTests(runs) {
  const byBranch = new Map();
  for (const run of runs) {
    for (const { name, suite, status } of run.tests) {
      if (status === "skipped") continue;
      const key = `${run.branch}|${suite}|${name}`;
      const entry = byBranch.get(key) ?? {
        name,
        suite,
        branch: run.branch,
        runs: 0,
        flips: 0,
        last: status,
      };
      if (status !== entry.last) entry.flips++;
      entry.runs++;
      entry.last = status;
      byBranch.set(key, entry);
    }
  }

  const byTest = new Map();
  for (const entry of byBranch.values()) {
    const key = `${entry.suite}|${entry.name}`;
    const test = byTest.get(key) ?? {
      name: entry.name,
      suite: entry.suite,
      runs: 0,
      flips: 0,
      branches: [],
    };
    test.runs += entry.runs;
    test.flips += entry.flips;
    test.branches.push({ branch: entry.branch, ...rate(entry) });
    byTest.set(key, test);
  }

  return [...byTest.values()]
    .filter((test) => test.runs >= MIN_RUNS && test.flips > 0)
    .map((test) => ({
      name: test.name,
      suite: test.suite,
      ...rate(test),
      branches: test.branches
        .filter((branch) => branch.flips > 0)
        .sort((a, b) => b.flipRate - a.flipRate),
    }))
    .sort((a, b) => b.flipRate - a.flipRate)
    .slice(0, TOP);
}
