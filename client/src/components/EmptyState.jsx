import { Link } from "react-router-dom";

export default function EmptyState({
  title = "No complaints match",
  description = "No complaints matched your search or filter criteria.",
  actionLabel,
  onAction,
  secondaryTo,
  secondaryLabel,
}) {
  return (
    <div className="empty-state-box">
      <div>
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="empty-state-actions">
        {typeof onAction === "function" && actionLabel ? (
          <button type="button" className="btn-secondary" onClick={onAction}>
            {actionLabel}
          </button>
        ) : null}
        {secondaryTo && secondaryLabel ? (
          <Link to={secondaryTo} className="btn-primary">
            {secondaryLabel}
          </Link>
        ) : null}
      </div>
    </div>
  );
}
