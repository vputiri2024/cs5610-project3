import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { Alert, Button, Modal } from "react-bootstrap";
import { apiDelete } from "../lib/api.js";
import { formatDateTime, formatDuration } from "../lib/format.js";
import useApiGet from "../lib/useApiGet.js";
import PageHeader from "./PageHeader.jsx";
import RunTestsTable from "./RunTestsTable.jsx";
import StatusChip from "./StatusChip.jsx";

function backTarget(from) {
  if (from?.startsWith("/releases/detail")) return [from, "release"];
  if (from?.startsWith("/releases")) return [from, "releases"];
  return [from?.startsWith("/runs") ? from : "/runs", "runs"];
}

export default function RunDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: run, error, loading } = useApiGet(`/api/runs/${id}`);
  const [confirming, setConfirming] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [backTo, backLabel] = backTarget(location.state?.from);
  const back = <Link to={backTo}>← Back to {backLabel}</Link>;

  if (loading) return <p role="status">Loading run…</p>;
  if (error) {
    return (
      <>
        <Alert variant="danger">{error.message}</Alert>
        {back}
      </>
    );
  }

  const count = (status) =>
    run.tests.filter((test) => test.status === status).length;

  async function handleDelete() {
    try {
      await apiDelete(`/api/runs/${id}`);
      navigate("/runs");
    } catch (err) {
      setDeleteError(err.message);
    }
  }

  return (
    <>
      <p className="mb-2">{back}</p>
      <PageHeader
        title={`${run.repo} · ${run.release}`}
        meta={<StatusChip status={run.status} />}
        description="This run's test results, grouped by suite with failures first."
      >
        <Link to={`/runs/${id}/edit`} className="btn btn-outline-secondary">
          Edit
        </Link>
        <Button variant="outline-danger" onClick={() => setConfirming(true)}>
          Delete
        </Button>
      </PageHeader>
      <p>
        Branch {run.branch} · commit <code>{run.commitSha}</code> · started{" "}
        {formatDateTime(run.startedAt)} · {formatDuration(run.durationSec)}
      </p>
      <div className="d-flex gap-2 mb-3">
        {["failed", "passed", "skipped"].map((status) => (
          <StatusChip key={status} status={status}>
            {count(status)} {status}
          </StatusChip>
        ))}
      </div>

      {run.tests.length ? (
        <RunTestsTable tests={run.tests} />
      ) : (
        <p>This run has no test results.</p>
      )}

      <Modal show={confirming} onHide={() => setConfirming(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>Delete this run?</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p className="mb-0">
            It will be removed from history, the dashboard, and release views.
          </p>
          {deleteError && (
            <Alert variant="danger" className="mt-3 mb-0">
              {deleteError}
            </Alert>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="danger" onClick={handleDelete}>
            Delete run
          </Button>
          <Button
            variant="outline-secondary"
            onClick={() => setConfirming(false)}
            autoFocus
          >
            Keep run
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
