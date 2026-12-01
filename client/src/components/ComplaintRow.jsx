import { Link } from "react-router-dom";
import { formatDate } from "../utils/formatters.js";
import StatusBadge from "./StatusBadge.jsx";

export default function ComplaintRow({ complaint, onDeleteClick }) {
  return (
    <tr>
      <td>
        <Link
          to={`/complaints/${complaint.complaint_id}`}
          className="table-title-link"
        >
          {complaint.complaint_title}
        </Link>
      </td>
      <td>{complaint.category_name}</td>
      <td>{complaint.resident_name}</td>
      <td>{complaint.assigned_staff_name || "Unassigned"}</td>
      <td>{formatDate(complaint.incident_date)}</td>
      <td>{formatDate(complaint.submission_date)}</td>
      <td>
        <StatusBadge status={complaint.current_status} />
      </td>
      <td>
        <div className="action-cell">
          <Link
            to={`/complaints/${complaint.complaint_id}`}
            className="btn-sm"
          >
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
      </td>
    </tr>
  );
}
