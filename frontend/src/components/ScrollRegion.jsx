import PropTypes from "prop-types";
import "./ScrollRegion.css";

export default function ScrollRegion({ label, children }) {
  return (
    <div
      className="scroll-region border rounded bg-body shadow-sm"
      role="region"
      aria-label={label}
      tabIndex={0}
    >
      {children}
    </div>
  );
}

ScrollRegion.propTypes = {
  label: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};
