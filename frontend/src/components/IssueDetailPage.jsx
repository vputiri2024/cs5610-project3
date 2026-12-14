import { useEffect, useState } from "react";
import { apiGet } from "../lib/api.js";
import { Link, useNavigate, useParams } from "react-router-dom";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { Alert } from "react-bootstrap";

export default function IssueDetailPage() {
  // fetch for single issue detail
  const [issue, setIssue] = useState(null);
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newUpdate, setNewUpdate] = useState({
    note: "",
    outcome: "no-change",
  });
  const { id } = useParams();
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  useEffect(() => {
    async function loadIssue() {
      try {
        const [issueData, updateData] = await Promise.all([
          apiGet(`/api/issues/${id}`),
          apiGet(`/api/updates?issueId=${id}`),
        ]);
        setIssue(issueData);
        setUpdates(updateData);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }
    loadIssue();
  }, [id]);

  function formatDate(value) {
    return new Date(value)
      .toLocaleString("en-US", {
        weekday: "short",
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
      .replace(/,/g, "");
  }

  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error}</p>;

  async function deleteIssue() {
    const res = await fetch(`/api/issues/${id}`, {
      method: "DELETE",
    });
    if (!res.ok) return setError("Item not deleted!");
    navigate("/issues");
  }
  function handleUpdateChange(e) {
    setNewUpdate({ ...newUpdate, [e.target.name]: e.target.value });
  }

  async function addUpdate(e) {
    e.preventDefault();

    const res = await fetch("/api/updates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ issueId: id, ...newUpdate }),
    });
    if (!res.ok) return setError("The update was not saved.");

    const savedUpdate = await res.json();
    setUpdates([savedUpdate, ...updates]);
    setNewUpdate({ note: "", outcome: "no-change" });
  }

  const handleClose = () => {
    setConfirming(false);
    setDeleteError("");
  };

  return (
    <>
      <section className="d-flex justify-content-between align-items-center">
        <h1>{issue.title}</h1>
        <div className="d-flex gap-2">
          <Link to={`/issues/${id}/edit`} className="btn btn-outline-secondary">
            Edit
          </Link>
          <Button
            variant="btn btn-outline-danger"
            onClick={() => setConfirming(true)}
          >
            Delete
          </Button>

          <Modal show={confirming} onHide={handleClose} centered>
            <Modal.Header closeButton>
              <Modal.Title>Delete this issue?</Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <p className="mb-0">This issue will be deleted.</p>
              {deleteError && (
                <Alert variant="danger" className="mt-3 mb-0">
                  {deleteError}
                </Alert>
              )}
            </Modal.Body>
            <Modal.Footer>
              <Button variant="danger" onClick={deleteIssue}>
                Delete
              </Button>
              <Button variant="outline-secondary" onClick={handleClose}>
                Cancel
              </Button>
            </Modal.Footer>
          </Modal>
        </div>
      </section>
      <div className="row g-4 pt-3">
        <div className="col-12 col-md card border-2 p-3 align-self-start">
          <h2 className="text-lg-center-start fw-bold upper fs-4">Details</h2>
          <dl className="row">
            <div className="col-6">
              <dt>Repository</dt>
              <dd>{issue.repo}</dd>
              <dt>Test/Job</dt>
              <dd>{issue.testOrJob}</dd>
            </div>
            <div className="col-6">
              <dt>Affected Releases</dt>
              <dd>{issue.affectedReleases}</dd>
              <dt>Category</dt>
              <dd>{issue.category}</dd>
            </div>
            <dt>Error</dt>
            <dd className="card border-2 p-3 warden-surface">
              {issue.errorSnippet}
            </dd>
            <dt className="pt-3">Fix Notes</dt>
            <dd>{issue.fixNotes}</dd>
          </dl>
          <button
            className="btn btn-primary align-self-start"
            onClick={() => navigate(-1)}
          >
            ← Back to Search Results
          </button>
        </div>
        <div className="col-12 col-md">
          <div className="col-12 col-md card border-2 p-3 warden-surface">
            <h2 className="text-lg-center-start fw-bold upper fs-4">
              Investigation Log
            </h2>
            <div className="px-3">
              <form onSubmit={addUpdate}>
                <label htmlFor="note" className="form-label">
                  Status Updates
                </label>
                <textarea
                  id="note"
                  name="note"
                  className="form-control"
                  rows="3"
                  value={newUpdate.note}
                  onChange={handleUpdateChange}
                />

                <label htmlFor="outcome" className="form-label">
                  Outcome
                </label>
                <select
                  id="outcome"
                  name="outcome"
                  className="form-select"
                  value={newUpdate.outcome}
                  onChange={handleUpdateChange}
                >
                  <option value="no-change">No change</option>
                  <option value="fixed">Fixed</option>
                  <option value="workaround">Workaround</option>
                  <option value="escalated">Escalated</option>
                </select>

                <div className="pt-3 d-flex justify-content-end">
                  <button type="submit" className="btn btn-accent">
                    Provide Update
                  </button>
                </div>
              </form>
            </div>
            <ul>
              {updates.map((u) => (
                <li key={u._id}>
                  <div className="col-12 col-md card p-3 border-0 bg-transparent">
                    <p className="small text-body-secondary mb-1">
                      {formatDate(u.createdAt)}
                    </p>
                    <p className="mb-1">{u.note}</p>
                    <p className="mb-0">{u.outcome}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
}
