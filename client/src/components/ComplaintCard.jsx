import { Link } from "react-router-dom";
import { formatDate } from "../utils/formatters.js";
import StatusBadge from "./StatusBadge.jsx";

export default function ComplaintCard({ complaint, onDeleteClick }) {
  return (
    <article className="complaint-card">
      <div className="complaint-card-header">
        <Link
          to={`/complaints/${complaint.complaint_id}`}
          className="complaint-card-title"
        >
          {complaint.complaint_title}
        </Link>
        <StatusBadge status={complaint.current_status} />
      </div>

      <dl className="complaint-card-meta">
        <div>
          <dt>Category</dt>
          <dd>{complaint.category_name}</dd>
        </div>
        <div>
          <dt>Resident</dt>
          <dd>{complaint.resident_name}</dd>
        </div>
        <div>
          <dt>Assigned Staff</dt>
          <dd>{complaint.assigned_staff_name || "Unassigned"}</dd>
        </div>
        <div>
          <dt>Incident Date</dt>
          <dd>{formatDate(complaint.incident_date)}</dd>
        </div>
        <div>
          <dt>Submitted</dt>
          <dd>{formatDate(complaint.submission_date)}</dd>
        </div>
      </dl>

      <div className="action-cell complaint-card-actions">
        <Link to={`/complaints/${complaint.complaint_id}`} className="btn-sm">
          View
        </Link>
        <Link
          to={`/complaints/${complaint.complaint_id}/edit`}
          className="btn-sm"
        >
          Edit
        </Link>
        <button
          type="button"
          className="btn-danger"
          onClick={() => onDeleteClick(complaint)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
