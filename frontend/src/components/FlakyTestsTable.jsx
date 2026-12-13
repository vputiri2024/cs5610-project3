import PropTypes from "prop-types";
import { Table } from "react-bootstrap";
import { formatPercent } from "../lib/format.js";

export default function FlakyTestsTable({ tests }) {
  if (!tests.length) return <p>No flaky tests in this range.</p>;

  return (
    <div className="border rounded bg-body shadow-sm">
      <Table responsive className="align-middle mb-0 caption-top">
        <caption className="px-2">
          Flakiness is how often a test switches between passing and failing
          from one run to the next on the same branch. Higher is worse. A test
          that fails every time isn&apos;t flaky, so it scores 0%.
        </caption>
        <thead className="table-light">
          <tr>
            <th scope="col">Test</th>
            <th scope="col">Suite</th>
            <th scope="col">Flakiness</th>
            <th scope="col">Pass/fail switches</th>
            <th scope="col">Runs</th>
            <th scope="col">Flakiness by branch</th>
          </tr>
        </thead>
        <tbody>
          {tests.map((test) => (
            <tr key={`${test.suite}|${test.name}`}>
              <th scope="row" className="fw-normal">
                {test.name}
              </th>
              <td>{test.suite}</td>
              <td className="fw-semibold">{formatPercent(test.flipRate)}</td>
              <td>{test.flips}</td>
              <td>{test.runs}</td>
              <td>
                <ul className="list-unstyled small mb-0">
                  {test.branches.map((branch) => (
                    <li key={branch.branch}>
                      {branch.branch}: {formatPercent(branch.flipRate)}
                    </li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}

FlakyTestsTable.propTypes = {
  tests: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      suite: PropTypes.string.isRequired,
      runs: PropTypes.number.isRequired,
      flips: PropTypes.number.isRequired,
      flipRate: PropTypes.number.isRequired,
      branches: PropTypes.arrayOf(
        PropTypes.shape({
          branch: PropTypes.string.isRequired,
          flipRate: PropTypes.number.isRequired,
        }),
      ).isRequired,
    }),
  ).isRequired,
};
