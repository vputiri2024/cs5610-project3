import PropTypes from "prop-types";
import { formatDate } from "../lib/format.js";
import "./FailureSummary.css";

export default function FailureSummary({
  regressions,
  intermittent,
  headingLevel = 3,
  limit = Infinity,
}) {
  const Heading = `h${headingLevel}`;
  const more = (count) =>
    count > limit && (
      <li className="text-body-secondary">+{count - limit} more</li>
    );

  if (!regressions.length && !intermittent.length) {
    return <p className="small mb-0">No failing tests in the latest run.</p>;
  }

  return (
    <div className="failure-summary">
      {regressions.length > 0 && (
        <div className="failure-summary__regressions">
          <Heading className="h6 mb-1">Failing since</Heading>
          <ul className="list-unstyled small mb-0">
            {regressions.slice(0, limit).map((test) => (
              <li key={test.name}>
                <span className="failure-summary__name">{test.name}</span>{" "}
                <span className="fw-semibold text-nowrap">
                  since {formatDate(test.since)}
                </span>
              </li>
            ))}
            {more(regressions.length)}
          </ul>
        </div>
      )}
      {intermittent.length > 0 && (
        <div>
          <Heading className="h6 mb-1">
            Intermittent (flaky) in latest run
          </Heading>
          <ul className="list-unstyled small mb-0">
            {intermittent.slice(0, limit).map((name) => (
              <li key={name} className="failure-summary__name">
                {name}
              </li>
            ))}
            {more(intermittent.length)}
          </ul>
        </div>
      )}
    </div>
  );
}

FailureSummary.propTypes = {
  regressions: PropTypes.arrayOf(
    PropTypes.shape({
      name: PropTypes.string.isRequired,
      since: PropTypes.string.isRequired,
    }),
  ).isRequired,
  intermittent: PropTypes.arrayOf(PropTypes.string).isRequired,
  headingLevel: PropTypes.oneOf([2, 3]),
  limit: PropTypes.number,
};
