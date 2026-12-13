import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import { Table } from "react-bootstrap";
import { formatDate, formatTime } from "../lib/format.js";
import { groupBySuite } from "../lib/suites.js";
import useSuiteToggles from "../lib/useSuiteToggles.js";
import ScrollRegion from "./ScrollRegion.jsx";
import StatusChip from "./StatusChip.jsx";
import SuiteControls from "./SuiteControls.jsx";
import SuiteToggleRow from "./SuiteToggleRow.jsx";
import "./TestHistoryGrid.css";

const CELLS = {
  passed: ["✓", "bg-success-subtle text-success-emphasis"],
  failed: ["✕", "bg-danger-subtle text-danger-emphasis"],
  skipped: ["–", "bg-secondary-subtle text-secondary-emphasis"],
};
const NOT_RUN = ["·", "text-body-tertiary"];

const hasFailed = (test) =>
  test.results.includes("failed") || Boolean(test.failingSince);
const severity = (test) => (test.failingSince ? 2 : hasFailed(test) ? 1 : 0);

function suiteSummary(tests) {
  const failed = tests.filter(hasFailed).length;
  if (!failed) return `${tests.length} tests, all passing`;
  return `${failed} of ${tests.length} tests failed in these runs`;
}

export default function TestHistoryGrid({ runs, tests, from }) {
  const suites = groupBySuite(tests, severity);
  const toggles = useSuiteToggles(suites);
  const columns = runs.length + 1;

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <p className="text-body-secondary mb-0">
          Newest run first. Select a date to open that run.
        </p>
        {suites.length > 1 && (
          <SuiteControls
            onExpandAll={toggles.expandAll}
            onCollapseAll={toggles.collapseAll}
          />
        )}
      </div>
      <ScrollRegion label="Test history">
        <Table className="test-history align-middle text-center mb-0">
          <thead className="table-light">
            <tr>
              <th scope="col" className="test-history__name text-start">
                Test
              </th>
              {runs.map((run) => (
                <th key={run._id} scope="col" className="text-nowrap fw-normal">
                  <Link
                    to={`/runs/${run._id}`}
                    state={{ from }}
                    className="small"
                  >
                    {formatDate(run.startedAt)}
                    <span className="d-block text-body-secondary">
                      {formatTime(run.startedAt)}
                    </span>
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          {suites.map(({ suite, tests: suiteTests, failing }) => (
            <tbody key={suite}>
              <SuiteToggleRow
                suite={suite}
                summary={suiteSummary(suiteTests)}
                failing={failing}
                expanded={toggles.isOpen(suite)}
                onToggle={() => toggles.toggle(suite)}
                colSpan={columns}
              />
              {toggles.isOpen(suite) &&
                suiteTests.map((test) => (
                  <tr key={test.name}>
                    <th
                      scope="row"
                      className="test-history__name text-start fw-normal"
                    >
                      <span className="d-block">{test.test}</span>
                      {test.failingSince && (
                        <StatusChip status="failed">
                          Failing since {formatDate(test.failingSince)}
                        </StatusChip>
                      )}
                      {test.intermittent && (
                        <StatusChip>Intermittent</StatusChip>
                      )}
                    </th>
                    {test.results.map((status, index) => {
                      const [symbol, tone] = CELLS[status] ?? NOT_RUN;
                      const label = status ?? "not run";
                      return (
                        <td key={index}>
                          <span
                            className={`test-history__cell ${tone}`}
                            role="img"
                            aria-label={label}
                            title={label}
                          >
                            {symbol}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
            </tbody>
          ))}
          {!suites.length && (
            <tbody>
              <tr>
                <td colSpan={columns}>These runs have no test results.</td>
              </tr>
            </tbody>
          )}
        </Table>
      </ScrollRegion>
    </>
  );
}

TestHistoryGrid.propTypes = {
  runs: PropTypes.arrayOf(
    PropTypes.shape({
      _id: PropTypes.string.isRequired,
      startedAt: PropTypes.string.isRequired,
    }),
  ).isRequired,
  tests: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      suite: PropTypes.string.isRequired,
      test: PropTypes.string.isRequired,
      results: PropTypes.arrayOf(PropTypes.string).isRequired,
      failingSince: PropTypes.string,
      intermittent: PropTypes.bool.isRequired,
    }),
  ).isRequired,
  from: PropTypes.string.isRequired,
};
