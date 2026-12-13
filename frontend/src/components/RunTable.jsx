import PropTypes from "prop-types";
import { Link, useLocation } from "react-router-dom";
import { Table } from "react-bootstrap";
import { formatDateTime, formatDuration } from "../lib/format.js";
import ScrollRegion from "./ScrollRegion.jsx";
import StatusChip from "./StatusChip.jsx";
import "./RunTable.css";

const COLUMNS = [
  "Started",
  "Repo",
  "Release",
  "Branch",
  "Commit",
  "Status",
  "Duration",
  "Tests passed",
];

export default function RunTable({ runs }) {
  const { pathname, search } = useLocation();
  const from = `${pathname}${search}`;

  return (
    <ScrollRegion label="Run history">
      <Table hover className="run-table align-middle mb-0">
        <thead className="table-light">
          <tr>
            {COLUMNS.map((column) => (
              <th key={column} scope="col" className="text-nowrap">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <tr key={run._id}>
              <td className="text-nowrap">
                <Link
                  to={`/runs/${run._id}`}
                  state={{ from }}
                  className="stretched-link"
                >
                  {formatDateTime(run.startedAt)}
                  <span className="visually-hidden">
                    , {run.repo} {run.release}
                  </span>
                </Link>
              </td>
              <td>{run.repo}</td>
              <td>{run.release}</td>
              <td>{run.branch}</td>
              <td>
                <code>{run.commitSha.slice(0, 7)}</code>
              </td>
              <td>
                <StatusChip status={run.status} />
              </td>
              <td className="text-nowrap">{formatDuration(run.durationSec)}</td>
              <td className="text-nowrap">
                {run.passedTests} of {run.totalTests}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </ScrollRegion>
  );
}

RunTable.propTypes = {
  runs: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      startedAt: PropTypes.string.isRequired,
      repo: PropTypes.string.isRequired,
      release: PropTypes.string.isRequired,
      branch: PropTypes.string.isRequired,
      commitSha: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired,
      durationSec: PropTypes.number.isRequired,
      passedTests: PropTypes.number.isRequired,
      totalTests: PropTypes.number.isRequired,
    }),
  ).isRequired,
};
