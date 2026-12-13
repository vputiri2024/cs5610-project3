import { useEffect, useId, useRef } from "react";
import PropTypes from "prop-types";
import { Button, Card, Form, Table } from "react-bootstrap";

const STATUSES = ["passed", "failed", "skipped"];
const NEW_TEST = {
  suite: "",
  name: "",
  status: "passed",
  durationMs: "0",
  errorMessage: "",
};

export default function TestResultsEditor({ tests, onChange }) {
  const idPrefix = useId();
  const focusRow = useRef(null);

  useEffect(() => {
    if (focusRow.current === null) return;
    document.getElementById(`${idPrefix}-suite-${focusRow.current}`)?.focus();
    focusRow.current = null;
  }, [tests, idPrefix]);

  const update = (index, field, value) =>
    onChange(
      tests.map((test, i) =>
        i === index ? { ...test, [field]: value } : test,
      ),
    );
  const remove = (index) => onChange(tests.filter((_, i) => i !== index));
  function add() {
    focusRow.current = tests.length;
    onChange([...tests, NEW_TEST]);
  }

  return (
    <Card as="section" className="shadow-sm" aria-labelledby={idPrefix}>
      <Card.Header className="d-flex align-items-center gap-2 bg-body">
        <h2 className="h5 mb-0" id={idPrefix}>
          Tests <span className="text-body-secondary">({tests.length})</span>
        </h2>
        <Button
          variant="outline-primary"
          size="sm"
          className="ms-auto"
          onClick={add}
        >
          + Add test
        </Button>
      </Card.Header>
      {tests.length > 0 ? (
        <Table responsive size="sm" className="align-middle mb-0">
          <thead className="table-light">
            <tr>
              <th scope="col">Suite</th>
              <th scope="col">Test name</th>
              <th scope="col">Status</th>
              <th scope="col">Duration (ms)</th>
              <th scope="col">Error message</th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {tests.map((test, index) => {
              const label = `test ${index + 1}`;
              const field = (name) => ({
                size: "sm",
                value: test[name],
                onChange: (event) => update(index, name, event.target.value),
              });
              return (
                <tr key={index}>
                  <td>
                    <Form.Control
                      {...field("suite")}
                      id={`${idPrefix}-suite-${index}`}
                      aria-label={`Suite for ${label}`}
                      required
                    />
                  </td>
                  <td>
                    <Form.Control
                      {...field("name")}
                      aria-label={`Name for ${label}`}
                      required
                    />
                  </td>
                  <td>
                    <Form.Select
                      {...field("status")}
                      aria-label={`Status for ${label}`}
                    >
                      {STATUSES.map((status) => (
                        <option key={status}>{status}</option>
                      ))}
                    </Form.Select>
                  </td>
                  <td>
                    <Form.Control
                      {...field("durationMs")}
                      type="number"
                      min="0"
                      aria-label={`Duration in ms for ${label}`}
                    />
                  </td>
                  <td>
                    <Form.Control
                      {...field("errorMessage")}
                      disabled={test.status !== "failed"}
                      aria-label={`Error message for ${label}`}
                    />
                  </td>
                  <td>
                    <Button
                      variant="outline-danger"
                      size="sm"
                      onClick={() => remove(index)}
                      aria-label={`Remove ${label}`}
                    >
                      Remove
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <Card.Body>
          <p className="text-body-secondary mb-0">
            No tests yet. Add each test the run ran, or paste a JSON summary
            above to fill them in.
          </p>
        </Card.Body>
      )}
    </Card>
  );
}

TestResultsEditor.propTypes = {
  tests: PropTypes.arrayOf(
    PropTypes.shape({
      suite: PropTypes.string.isRequired,
      name: PropTypes.string.isRequired,
      status: PropTypes.string.isRequired,
      durationMs: PropTypes.string.isRequired,
      errorMessage: PropTypes.string.isRequired,
    }),
  ).isRequired,
  onChange: PropTypes.func.isRequired,
};
