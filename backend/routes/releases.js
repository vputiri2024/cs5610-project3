import express from "express";
import { getDb } from "../db/connection.js";
import {
  buildHistory,
  dailyPassRate,
  failureTrends,
  passRate,
} from "../lib/releaseHistory.js";

const router = express.Router();

const runs = () => getDb().collection("runs");
const text = (value) => (typeof value === "string" ? value.trim() : "");

const HISTORY_PROJECTION = {
  release: 1,
  status: 1,
  startedAt: 1,
  "tests.name": 1,
  "tests.suite": 1,
  "tests.status": 1,
};

function summarize(list) {
  const finished = list.filter((run) => run.status !== "cancelled");
  const passed = finished.filter((run) => run.status === "passed").length;
  return {
    passRate: passRate(passed, finished.length),
    totalRuns: list.length,
  };
}

router.get("/", async (req, res) => {
  const repo = text(req.query.repo);
  if (!repo) return res.status(400).json({ error: "Choose a repository." });

  const list = await runs()
    .find({ userId: req.user._id, repo }, { projection: HISTORY_PROJECTION })
    .sort({ startedAt: 1 })
    .toArray();

  const byRelease = new Map();
  for (const run of list) {
    if (!byRelease.has(run.release)) byRelease.set(run.release, []);
    byRelease.get(run.release).push(run);
  }

  const releases = [...byRelease].map(([release, history]) => {
    const latest = history.at(-1);
    const { regressions, intermittent } = failureTrends(history);
    return {
      release,
      ...summarize(history),
      latestRun: {
        _id: latest._id,
        status: latest.status,
        startedAt: latest.startedAt,
      },
      regressions,
      intermittent,
    };
  });

  releases.sort(
    (a, b) =>
      (b.regressions.length > 0) - (a.regressions.length > 0) ||
      b.latestRun.startedAt - a.latestRun.startedAt,
  );
  res.json(releases);
});

// Release names contain dots, so they come in as query parameters.
router.get("/detail", async (req, res) => {
  const repo = text(req.query.repo);
  const release = text(req.query.release);
  if (!repo || !release) {
    return res.status(400).json({ error: "Choose a repository and release." });
  }

  const list = await runs()
    .find(
      { userId: req.user._id, repo, release },
      { projection: HISTORY_PROJECTION },
    )
    .sort({ startedAt: 1 })
    .toArray();
  if (!list.length) {
    return res.status(404).json({ error: "Release not found." });
  }

  const { regressions, intermittent } = failureTrends(list);
  res.json({
    repo,
    release,
    ...summarize(list),
    firstRunAt: list[0].startedAt,
    lastRunAt: list.at(-1).startedAt,
    daily: dailyPassRate(list),
    regressions,
    intermittent,
    ...buildHistory(list),
  });
});

export default router;
