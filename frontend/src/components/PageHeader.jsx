import PropTypes from "prop-types";
import usePageTitle from "../lib/usePageTitle.js";

export default function PageHeader({ title, meta, description, children }) {
  usePageTitle(title);
  return (
    <header className="mb-4">
      <div className="d-flex flex-wrap align-items-center gap-3">
        <h1 className="mb-0">{title}</h1>
        {meta}
        {children && (
          <div className="d-flex flex-wrap align-items-center gap-2 ms-auto">
            {children}
          </div>
        )}
      </div>
      {description && (
        <p className="text-body-secondary mt-2 mb-0">{description}</p>
      )}
    </header>
  );
}

PageHeader.propTypes = {
  title: PropTypes.string.isRequired,
  meta: PropTypes.node,
  description: PropTypes.node,
  children: PropTypes.node,
};
