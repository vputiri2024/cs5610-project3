import PropTypes from "prop-types";
import "./SuiteToggleRow.css";

export default function SuiteToggleRow({
  suite,
  summary,
  failing,
  expanded,
  onToggle,
  colSpan,
}) {
  return (
    <tr className={`suite-row${failing ? " suite-row--failing" : ""}`}>
      <th scope="rowgroup" colSpan={colSpan} className="text-start">
        <button
          type="button"
          className="suite-row__toggle"
          aria-expanded={expanded}
          onClick={onToggle}
        >
          <span className="suite-row__chevron" aria-hidden="true">
            {expanded ? "▾" : "▸"}
          </span>
          <span className="font-monospace">{suite}</span>
          <span className="suite-row__summary">{summary}</span>
        </button>
      </th>
    </tr>
  );
}

SuiteToggleRow.propTypes = {
  suite: PropTypes.string.isRequired,
  summary: PropTypes.string.isRequired,
  failing: PropTypes.bool.isRequired,
  expanded: PropTypes.bool.isRequired,
  onToggle: PropTypes.func.isRequired,
  colSpan: PropTypes.number.isRequired,
};
