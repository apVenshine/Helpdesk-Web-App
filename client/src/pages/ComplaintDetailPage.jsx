import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { deleteComplaint, getComplaint } from "../api.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import Loading from "../components/Loading.jsx";
import Message from "../components/Message.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import StatusTimeline from "../components/StatusTimeline.jsx";
import { formatDate, formatDateTime } from "../utils/formatters.js";
import NotFound from "./NotFound.jsx";

export default function ComplaintDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setError("");

    getComplaint(id, controller.signal)
      .then((data) => {
        setComplaint(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        if (err.status === 404 || err.status === 400) {
          setNotFound(true);
        } else {
          setError(err.message || "Unable to load complaint details.");
        }
        setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  async function handleConfirmDelete() {
    if (!complaint) return;
    setDeleting(true);
    setError("");
    try {
      await deleteComplaint(complaint.complaint_id);
      navigate("/", {
        state: {
          successMessage: `Complaint "${complaint.complaint_title}" was deleted.`,
        },
      });
    } catch (err) {
      setError(err.message || "Unable to delete complaint.");
      setConfirmOpen(false);
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <section>
        <Link to="/" className="back-link">
          &larr; Back to Complaints
        </Link>
        <Loading message="Loading complaint details..." />
      </section>
    );
  }

  if (notFound) {
    return (
      <NotFound
        title="Complaint not found"
        message="The complaint record you requested does not exist or may have been removed."
      />
    );
  }

  if (error && !complaint) {
    return (
      <section>
        <Link to="/" className="back-link">
          &larr; Back to Complaints
        </Link>
        <Message type="error" message={error} />
      </section>
    );
  }

  return (
    <section>
      <Link to="/" className="back-link">
        &larr; Back to Complaints
      </Link>

      <div className="page-header">
        <div>
          <div className="detail-title-row">
            <h1>{complaint.complaint_title}</h1>
            <StatusBadge status={complaint.current_status} />
          </div>
          <p className="page-subtitle">
            Complaint #{complaint.complaint_id} &middot; Submitted{" "}
            {formatDateTime(complaint.submission_date)}
          </p>
        </div>

        <div className="detail-actions">
          <Link
            to={`/complaints/${complaint.complaint_id}/edit`}
            className="btn-primary"
          >
            Edit Complaint
          </Link>
          <button
            type="button"
            className="btn-danger"
            onClick={() => setConfirmOpen(true)}
          >
            Delete
          </button>
        </div>
      </div>

      <Message
        type="error"
        message={error}
        onDismiss={() => setError("")}
      />

      <div className="detail-grid">
        <div className="detail-box">
          <h2>Complaint Details</h2>
          <div className="info-row">
            <span className="info-label">Category</span>
            <span className="info-value">{complaint.category_name}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Filed by Resident</span>
            <span className="info-value">{complaint.resident_name}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Assigned Staff</span>
            <span className="info-value">
              {complaint.assigned_staff_name || "Unassigned"}
            </span>
          </div>
          <div className="info-row">
            <span className="info-label">Incident Location</span>
            <span className="info-value">{complaint.incident_location}</span>
          </div>
          <div className="info-row">
            <span className="info-label">Incident Date</span>
            <span className="info-value">
              {formatDate(complaint.incident_date)}
            </span>
          </div>
          <div className="info-row">
            <span className="info-label">Submitted On</span>
            <span className="info-value">
              {formatDateTime(complaint.submission_date)}
            </span>
          </div>
          <div className="info-row">
            <span className="info-label">Description</span>
            <span className="info-value detail-description">
              {complaint.complaint_description}
            </span>
          </div>
        </div>

        <div className="detail-box">
          <h2>Respondents</h2>
          {Array.isArray(complaint.respondents) &&
          complaint.respondents.length > 0 ? (
            <ul className="respondent-list">
              {complaint.respondents.map((resp) => (
                <li key={resp.respondent_id} className="respondent-item">
                  <p className="respondent-name">{resp.respondent_name}</p>
                  <p className="respondent-meta">
                    {resp.contact_number || "No contact number on file"}
                    {resp.address ? ` \u00b7 ${resp.address}` : ""}
                  </p>
                  {resp.involvement_description ? (
                    <p className="respondent-involvement">
                      {resp.involvement_description}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted-note">
              No respondents linked to this complaint.
            </p>
          )}
        </div>
      </div>

      <div className="detail-box">
        <h2>Status History Timeline</h2>
        <StatusTimeline history={complaint.history} />
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete Complaint"
        itemName={complaint.complaint_title}
        isSubmitting={deleting}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
