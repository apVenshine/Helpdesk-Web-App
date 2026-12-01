import { formatDateTime } from "../utils/formatters.js";
import StatusBadge from "./StatusBadge.jsx";

export default function StatusTimeline({ history = [] }) {
  if (!Array.isArray(history) || history.length === 0) {
    return <p className="muted-note">No status updates recorded yet.</p>;
  }

  return (
    <ol className="timeline-list">
      {history.map((entry) => (
        <li key={entry.history_no} className="timeline-item">
          <div className="timeline-header">
            <div className="timeline-status-group">
              <span className="timeline-step">#{entry.history_no}</span>
              <StatusBadge status={entry.status} />
            </div>
            <time className="timeline-date" dateTime={entry.status_date}>
              {formatDateTime(entry.status_date)}
            </time>
          </div>
          <p className="timeline-meta">
            Updated by <strong>{entry.updated_by_name}</strong>
          </p>
          {entry.remarks ? (
            <p className="timeline-remarks">{entry.remarks}</p>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
