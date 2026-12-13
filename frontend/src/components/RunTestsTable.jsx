import PropTypes from "prop-types";
import { Table } from "react-bootstrap";
import { formatMs } from "../lib/format.js";
import { groupBySuite } from "../lib/suites.js";
import useSuiteToggles from "../lib/useSuiteToggles.js";
import ScrollRegion from "./ScrollRegion.jsx";
import StatusChip from "./StatusChip.jsx";
import SuiteControls from "./SuiteControls.jsx";
import SuiteToggleRow from "./SuiteToggleRow.jsx";
import "./RunTestsTable.css";

const STATUS_ORDER = { failed: 0, skipped: 1, passed: 2 };
const COLUMNS = ["Status", "Test", "Duration", "Error message"];

function suiteSummary(tests) {
  return ["failed", "skipped", "passed"]
    .map((status) => [status, tests.filter((t) => t.status === status).length])
    .filter(([, count]) => count > 0)
    .map(([status, count]) => `${count} ${status}`)
    .join(" · ");
}

export default function RunTestsTable({ tests }) {
  const sorted = [...tests].sort(
    (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status],
  );
  const suites = groupBySuite(sorted, (test) =>
    Number(test.status === "failed"),
  );
  const toggles = useSuiteToggles(suites);

  return (
    <>
      {suites.length > 1 && (
        <div className="d-flex justify-content-end mb-2">
          <SuiteControls
            onExpandAll={toggles.expandAll}
            onCollapseAll={toggles.collapseAll}
          />
        </div>
      )}
      <ScrollRegion label="Test results">
        <Table className="align-middle mb-0">
          <thead className="table-light">
            <tr>
              {COLUMNS.map((column) => (
                <th key={column} scope="col">
                  {column}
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
                colSpan={COLUMNS.length}
              />
              {toggles.isOpen(suite) &&
                suiteTests.map((test) => (
                  <tr key={test.name}>
                    <td>
                      <StatusChip status={test.status} />
                    </td>
                    <th scope="row" className="fw-normal text-nowrap">
                      {test.name}
                    </th>
                    <td>{formatMs(test.durationMs)}</td>
                    <td>
                      {test.errorMessage && (
                        <pre className="run-error bg-danger-subtle text-danger-emphasis rounded mb-0">
                          {test.errorMessage}
                        </pre>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          ))}
        </Table>
      </ScrollRegion>
    </>
  );
}

RunTestsTable.propTypes = {
  tests: PropTypes.arrayOf(
    PropTypes.shape({
      suite: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired,
      durationMs: PropTypes.number.isRequired,
      errorMessage: PropTypes.string,
    }),
  ).isRequired,
};
