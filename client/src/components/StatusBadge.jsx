import { getStatusBadgeClass } from "../utils/formatters.js";

export default function StatusBadge({ status }) {
  const label = status || "Unknown";
  return (
    <span className={`status-badge ${getStatusBadgeClass(label)}`}>
      {label}
    </span>
  );
}
