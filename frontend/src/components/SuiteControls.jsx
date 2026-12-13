import PropTypes from "prop-types";
import { Button } from "react-bootstrap";

export default function SuiteControls({ onExpandAll, onCollapseAll }) {
  return (
    <div className="d-flex gap-2">
      <Button variant="outline-secondary" size="sm" onClick={onExpandAll}>
        Expand all suites
      </Button>
      <Button variant="outline-secondary" size="sm" onClick={onCollapseAll}>
        Collapse all suites
      </Button>
    </div>
  );
}

SuiteControls.propTypes = {
  onExpandAll: PropTypes.func.isRequired,
  onCollapseAll: PropTypes.func.isRequired,
};
