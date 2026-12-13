export function groupBySuite(tests, severity) {
  const groups = new Map();
  for (const test of tests) {
    if (!groups.has(test.suite)) groups.set(test.suite, []);
    groups.get(test.suite).push(test);
  }
  return [...groups]
    .map(([suite, list]) => {
      const sorted = [...list].sort((a, b) => severity(b) - severity(a));
      return { suite, tests: sorted, score: severity(sorted[0]) };
    })
    .sort((a, b) => b.score - a.score || a.suite.localeCompare(b.suite))
    .map(({ suite, tests: list, score }) => ({
      suite,
      tests: list,
      failing: score > 0,
    }));
}
