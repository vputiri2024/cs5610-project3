import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { Card } from "react-bootstrap";
import { formatDateTime, formatPercent } from "../lib/format.js";
import FailureSummary from "./FailureSummary.jsx";
import StatusChip from "./StatusChip.jsx";

// Keeps cards in a row the same height; the release page lists the rest.
const MAX_LISTED = 3;

export default function ReleaseCard({
  repo,
  release,
  passRate,
  totalRuns,
  latestRun,
  regressions,
  intermittent,
}) {
  const query = new URLSearchParams({ repo, release });
  const regressed = regressions.length > 0;

  return (
    <Card
      className={`h-100 shadow-sm${regressed ? " border-danger border-2" : ""}`}
    >
      <Card.Body className="d-flex flex-column">
        <div className="d-flex align-items-center gap-2 mb-2">
          <h2 className="h4 mb-0">{release}</h2>
          {regressed && <StatusChip status="failed">Regressed</StatusChip>}
        </div>
        <p>
          <StatusChip>{formatPercent(passRate)} pass</StatusChip> {totalRuns}{" "}
          runs
        </p>
        <p>
          <Link
            to={`/runs/${latestRun._id}`}
            state={{ from: `/releases?${new URLSearchParams({ repo })}` }}
          >
            Last run {formatDateTime(latestRun.startedAt)}
          </Link>{" "}
          <StatusChip status={latestRun.status} />
        </p>
        <div className="mb-3">
          <FailureSummary
            regressions={regressions}
            intermittent={intermittent}
            limit={MAX_LISTED}
          />
        </div>
        <Link
          to={`/releases/detail?${query}`}
          className="btn btn-outline-dark mt-auto align-self-start"
        >
          View release <span className="visually-hidden">{release}</span>
        </Link>
      </Card.Body>
    </Card>
  );
}

ReleaseCard.propTypes = {
  repo: PropTypes.string.isRequired,
  release: PropTypes.string.isRequired,
  passRate: PropTypes.number,
  totalRuns: PropTypes.number.isRequired,
  latestRun: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    startedAt: PropTypes.string.isRequired,
  }).isRequired,
  regressions: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      since: PropTypes.string.isRequired,
    }),
  ).isRequired,
  intermittent: PropTypes.arrayOf(PropTypes.string).isRequired,
};
