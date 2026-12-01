const DATE_ONLY_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export function getTodayManila() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function toDateInputValue(value) {
  if (!value) return "";
  const str = String(value).trim();
  const match = str.match(/^(\d{4}-\d{2}-\d{2})/);
  return match ? match[1] : "";
}

export function formatDate(value) {
  if (!value) return "—";
  const str = String(value).trim();
  const match = str.match(DATE_ONLY_REGEX);
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    const utcDate = new Date(Date.UTC(year, month, day));
    return new Intl.DateTimeFormat("en-US", {
      timeZone: "UTC",
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(utcDate);
  }
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return str;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsed);
}

export function formatDateTime(value) {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsed);
}

const STATUS_CLASS_MAP = {
  Submitted: "status-submitted",
  "Under Review": "status-review",
  "In Progress": "status-progress",
  Resolved: "status-resolved",
  Closed: "status-closed",
};

export function getStatusBadgeClass(status) {
  return STATUS_CLASS_MAP[status] || "status-submitted";
}
