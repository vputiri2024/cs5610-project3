import { useEffect, useId, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Alert, Button, Card, Col, Form, Row } from "react-bootstrap";
import { apiGet, apiPost, apiPut } from "../lib/api.js";
import useApiGet from "../lib/useApiGet.js";
import PageHeader from "./PageHeader.jsx";
import TestResultsEditor from "./TestResultsEditor.jsx";

const STATUSES = ["passed", "failed", "cancelled"];
const TEXT_FIELDS = [
  ["repo", "Repository"],
  ["release", "Release"],
  ["branch", "Branch"],
];
const PASSED_WITH_FAILURES =
  "A passed run can't have failed tests. Set the status to failed or fix the test results.";

// datetime-local inputs take "YYYY-MM-DDTHH:mm" in local time.
function toLocalInput(value) {
  const date = new Date(value ?? Date.now());
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function toForm(run = {}) {
  return {
    repo: run.repo ?? "",
    release: run.release ?? "",
    branch: run.branch ?? "",
    commitSha: run.commitSha ?? "",
    status: STATUSES.includes(run.status) ? run.status : "passed",
    startedAt: toLocalInput(run.startedAt),
    durationSec: String(run.durationSec ?? ""),
    tests: (Array.isArray(run.tests) ? run.tests : []).map((test) => ({
      suite: test.suite ?? "",
      name: test.name ?? "",
      status: test.status ?? "passed",
      durationMs: String(test.durationMs ?? 0),
      errorMessage: test.errorMessage ?? "",
    })),
  };
}

function saveWarnings(form) {
  if (!form.tests.length) {
    return [
      "This run has no test results. Add the tests it ran, or save it without them if it stopped before any tests ran.",
    ];
  }
  if (
    form.status === "failed" &&
    !form.tests.some((t) => t.status === "failed")
  ) {
    return [
      "This run is marked failed, but none of its tests failed. That's only expected if the build failed outside the tests.",
    ];
  }
  return [];
}

export default function RunForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const formId = useId();
  const [form, setFormState] = useState(toForm);
  const [json, setJson] = useState("");
  const [jsonMessage, setJsonMessage] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const errorRef = useRef(null);
  const warningRef = useRef(null);

  const repo = form.repo.trim();
  const { data: allOptions } = useApiGet("/api/runs/filters");
  const knownRepo = Boolean(allOptions?.repos.includes(repo));
  const { data: repoOptions } = useApiGet(
    knownRepo && `/api/runs/filters?repo=${encodeURIComponent(repo)}`,
  );
  const scoped = knownRepo ? repoOptions : allOptions;
  const suggestions = {
    repo: allOptions?.repos ?? [],
    release: scoped?.releases ?? [],
    branch: scoped?.branches ?? [],
  };

  useEffect(() => {
    if (!id) return;
    apiGet(`/api/runs/${id}`)
      .then((run) => setFormState(toForm(run)))
      .catch((err) => setError(err.message));
  }, [id]);

  useEffect(() => {
    if (warnings.length) warningRef.current?.focus();
  }, [warnings]);
  useEffect(() => {
    if (error) errorRef.current?.focus();
  }, [error]);

  function setForm(next) {
    setFormState(next);
    setWarnings([]);
  }
  const setField = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  // Parsing stays in the browser; a bad paste leaves the form untouched.
  function fillFromJson(text) {
    try {
      const parsed = JSON.parse(text);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("expected an object");
      }
      setForm(toForm({ ...form, ...parsed }));
      setJsonMessage({
        ok: true,
        text: "Filled the form from the JSON. Check the values below, then save.",
      });
    } catch (err) {
      setJsonMessage({
        ok: false,
        text: `Invalid JSON: ${err.message}. Fix the JSON and try again.`,
      });
    }
  }

  async function save() {
    setError("");
    setWarnings([]);
    setSaving(true);
    const body = {
      ...form,
      startedAt: new Date(form.startedAt).toISOString(),
      durationSec: Number(form.durationSec),
      tests: form.tests.map((test) => ({
        ...test,
        durationMs: Number(test.durationMs),
      })),
    };
    try {
      const saved = id
        ? await apiPut(`/api/runs/${id}`, body)
        : await apiPost("/api/runs", body);
      navigate(`/runs/${saved._id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (
      form.status === "passed" &&
      form.tests.some((t) => t.status === "failed")
    ) {
      setError(PASSED_WITH_FAILURES);
      return;
    }
    const found = saveWarnings(form);
    if (found.length) setWarnings(found);
    else save();
  }

  return (
    <>
      <PageHeader
        title={id ? "Edit run" : "Log run"}
        description={
          id
            ? "Change this run's details or test results. Every run field is required."
            : "Record a CI run and its test results. Paste the JSON summary from your CI tool, or fill in the form. Every run field is required."
        }
      />

      <Card body className="mb-4">
        <Form.Group controlId={`${formId}-json`}>
          <Form.Label>
            {id
              ? "Paste a JSON run summary to replace these values (optional)"
              : "Paste a JSON run summary (optional)"}
          </Form.Label>
          <Form.Control
            as="textarea"
            rows={4}
            className="font-monospace"
            value={json}
            onChange={(event) => setJson(event.target.value)}
            onPaste={(event) =>
              fillFromJson(event.clipboardData.getData("text"))
            }
            aria-describedby={`${formId}-json-help`}
          />
          <Form.Text id={`${formId}-json-help`}>
            Pasting fills in the form automatically.
          </Form.Text>
        </Form.Group>
        <div className="d-flex flex-wrap align-items-center gap-3 mt-2">
          <Button
            variant="primary"
            onClick={() => fillFromJson(json)}
            disabled={!json.trim()}
          >
            Fill form from JSON
          </Button>
          <span
            className={
              jsonMessage?.ok ? "text-success-emphasis" : "text-danger"
            }
            role={jsonMessage?.ok ? "status" : "alert"}
          >
            {jsonMessage?.text}
          </span>
        </div>
      </Card>

      <Form onSubmit={handleSubmit}>
        <Row className="g-3 mb-3">
          {TEXT_FIELDS.map(([name, label]) => (
            <Form.Group
              as={Col}
              md={4}
              key={name}
              controlId={`${formId}-${name}`}
            >
              <Form.Label>{label}</Form.Label>
              <Form.Control
                name={name}
                value={form[name]}
                onChange={setField}
                list={`${formId}-${name}-options`}
                autoComplete="off"
                required
              />
              <datalist id={`${formId}-${name}-options`}>
                {suggestions[name].map((value) => (
                  <option key={value} value={value} />
                ))}
              </datalist>
            </Form.Group>
          ))}
        </Row>
        <Row className="g-3 mb-4">
          <Form.Group as={Col} md={3} controlId={`${formId}-commit`}>
            <Form.Label>Commit</Form.Label>
            <Form.Control
              name="commitSha"
              value={form.commitSha}
              onChange={setField}
              pattern="[a-fA-F0-9]{7,40}"
              title="7 to 40 hex characters"
              required
            />
          </Form.Group>
          <Form.Group as={Col} md={3} controlId={`${formId}-status`}>
            <Form.Label>Status</Form.Label>
            <Form.Select name="status" value={form.status} onChange={setField}>
              {STATUSES.map((status) => (
                <option key={status}>{status}</option>
              ))}
            </Form.Select>
          </Form.Group>
          <Form.Group as={Col} md={3} controlId={`${formId}-started`}>
            <Form.Label>Started at</Form.Label>
            <Form.Control
              type="datetime-local"
              name="startedAt"
              value={form.startedAt}
              onChange={setField}
              required
            />
          </Form.Group>
          <Form.Group as={Col} md={3} controlId={`${formId}-duration`}>
            <Form.Label>Duration (sec)</Form.Label>
            <Form.Control
              type="number"
              min="0"
              name="durationSec"
              value={form.durationSec}
              onChange={setField}
              required
            />
          </Form.Group>
        </Row>

        <TestResultsEditor
          tests={form.tests}
          onChange={(tests) => setForm({ ...form, tests })}
        />

        {warnings.length > 0 && (
          <Alert
            variant="warning"
            className="mt-3"
            ref={warningRef}
            tabIndex={-1}
          >
            <Alert.Heading as="h2" className="h6">
              Check before saving
            </Alert.Heading>
            <ul>
              {warnings.map((warning) => (
                <li key={warning}>{warning}</li>
              ))}
            </ul>
            <div className="d-flex gap-2">
              <Button variant="warning" onClick={save} disabled={saving}>
                Save anyway
              </Button>
              <Button
                variant="outline-secondary"
                onClick={() => setWarnings([])}
              >
                Keep editing
              </Button>
            </div>
          </Alert>
        )}
        {error && (
          <Alert variant="danger" className="mt-3" ref={errorRef} tabIndex={-1}>
            {error}
          </Alert>
        )}
        <div className="d-flex gap-2 mt-4">
          <Button type="submit" variant="primary" disabled={saving}>
            Save run
          </Button>
          <Link
            to={id ? `/runs/${id}` : "/runs"}
            className="btn btn-outline-secondary"
          >
            Cancel
          </Link>
        </div>
      </Form>
    </>
  );
}
