const GRID_RUNS = 20;
const REGRESSION_MIN_RUNS = 8;
const REGRESSION_FAIL_RATE = 0.9;

const testKey = (test) => `${test.suite} › ${test.name}`;
const isFailed = (result) => result.status === "failed";

export function passRate(passed, total) {
  return total ? passed / total : null;
}

/** Pass rate per day, leaving out cancelled runs. Expects runs sorted oldest first. */
export function dailyPassRate(runs) {
  const days = new Map();
  for (const run of runs) {
    if (run.status === "cancelled") continue;
    const day = run.startedAt.toISOString().slice(0, 10);
    const entry = days.get(day) ?? { day, runs: 0, passed: 0 };
    entry.runs++;
    if (run.status === "passed") entry.passed++;
    days.set(day, entry);
  }
  return [...days.values()].map(({ day, runs: count, passed }) => ({
    day,
    passRate: passRate(passed, count),
  }));
}

function resultsByTest(runs) {
  const tests = new Map();
  for (const run of runs) {
    for (const test of run.tests) {
      if (test.status === "skipped") continue;
      const key = testKey(test);
      if (!tests.has(key)) tests.set(key, []);
      tests.get(key).push({ status: test.status, startedAt: run.startedAt });
    }
  }
  return tests;
}

/**
 * Returns when a test started failing in nearly every run, or null. That's the
 * start of the longest recent stretch of 8+ runs where it failed 90% of the time,
 * as long as it failed in one of its last 2 runs. Flaky tests rarely qualify.
 */
export function failingSince(results) {
  if (!results.slice(-2).some(isFailed)) return null;
  let failures = 0;
  let since = null;
  for (let i = results.length - 1; i >= 0; i--) {
    const seen = results.length - i;
    if (!isFailed(results[i])) continue;
    failures++;
    if (
      seen >= REGRESSION_MIN_RUNS &&
      failures / seen >= REGRESSION_FAIL_RATE
    ) {
      since = results[i].startedAt;
    }
  }
  return since;
}

export function failureTrends(runs) {
  const byTest = resultsByTest(runs);
  const trends = new Map();
  for (const [name, results] of byTest) {
    trends.set(name, { since: failingSince(results) });
  }
  const latestFailing = (runs.at(-1)?.tests ?? [])
    .filter(isFailed)
    .map(testKey);

  const regressions = [...trends]
    .filter(([, trend]) => trend.since)
    .map(([name, trend]) => ({ name, since: trend.since }))
    .sort((a, b) => a.since - b.since);
  const intermittent = latestFailing.filter((name) => !trends.get(name)?.since);
  return { trends, regressions, intermittent };
}

/**
 * Builds a test by run grid from the last 20 runs, newest first. Each test's
 * results line up with the returned runs; a test missing from a run gets null.
 */
export function buildHistory(runs) {
  const recent = runs.slice(-GRID_RUNS).reverse();
  const { trends, intermittent } = failureTrends(runs);
  const tests = new Map();
  recent.forEach((run, index) => {
    for (const test of run.tests) {
      const key = testKey(test);
      if (!tests.has(key)) {
        tests.set(key, {
          name: key,
          suite: test.suite,
          test: test.name,
          results: Array(recent.length).fill(null),
        });
      }
      tests.get(key).results[index] = test.status;
    }
  });

  return {
    runs: recent.map(({ _id, status, startedAt }) => ({
      _id,
      status,
      startedAt,
    })),
    tests: [...tests.values()]
      .map((test) => ({
        ...test,
        failingSince: trends.get(test.name)?.since ?? null,
        intermittent: intermittent.includes(test.name),
      }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}
