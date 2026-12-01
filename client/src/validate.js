import { getTodayManila } from "./utils/formatters.js";

export const ALLOWED_STATUSES = [
  "Submitted",
  "Under Review",
  "In Progress",
  "Resolved",
  "Closed",
];

function isPositiveInt(value) {
  if (typeof value === "number") {
    return Number.isInteger(value) && value >= 1;
  }
  return typeof value === "string" && /^[1-9]\d*$/.test(value.trim());
}

function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() + 1 === m &&
    dt.getUTCDate() === d
  );
}

export function validateComplaintForm(values, mode = "create") {
  const data = values && typeof values === "object" ? values : {};
  const errors = {};

  if (!isPositiveInt(data.resident_id)) {
    errors.resident_id = "Resident is required";
  }

  if (!isPositiveInt(data.category_id)) {
    errors.category_id = "Category is required";
  }

  const assignedStaff =
    data.assigned_staff_id !== undefined &&
    data.assigned_staff_id !== null &&
    String(data.assigned_staff_id).trim() !== "";
  if (assignedStaff && !isPositiveInt(data.assigned_staff_id)) {
    errors.assigned_staff_id = "Assigned staff must be a valid staff member";
  }

  const title =
    typeof data.complaint_title === "string" ? data.complaint_title.trim() : "";
  if (!title) {
    errors.complaint_title = "Complaint title is required";
  } else if (title.length > 150) {
    errors.complaint_title = "Complaint title must be 150 characters or less";
  }

  const description =
    typeof data.complaint_description === "string"
      ? data.complaint_description.trim()
      : "";
  if (!description) {
    errors.complaint_description = "Description is required";
  } else if (description.length > 2000) {
    errors.complaint_description = "Description must be 2000 characters or less";
  }

  const location =
    typeof data.incident_location === "string"
      ? data.incident_location.trim()
      : "";
  if (!location) {
    errors.incident_location = "Incident location is required";
  } else if (location.length > 255) {
    errors.incident_location =
      "Incident location must be 255 characters or less";
  }

  const incidentDate =
    typeof data.incident_date === "string" ? data.incident_date.trim() : "";
  if (!incidentDate) {
    errors.incident_date = "Incident date is required";
  } else if (!isValidCalendarDate(incidentDate)) {
    errors.incident_date = "Incident date must be a valid YYYY-MM-DD date";
  } else if (incidentDate > getTodayManila()) {
    errors.incident_date = "Incident date cannot be in the future";
  }

  if (mode === "create") {
    if (!isPositiveInt(data.received_by)) {
      errors.received_by = "Received by (staff) is required";
    }
  }

  if (mode === "update") {
    const status =
      typeof data.status === "string" ? data.status.trim() : "";
    const remarks =
      typeof data.remarks === "string" ? data.remarks.trim() : "";

    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) {
        errors.status = `Status must be one of: ${ALLOWED_STATUSES.join(", ")}`;
      }
      if (!isPositiveInt(data.updated_by)) {
        errors.updated_by =
          "Updated by (staff) is required when changing status";
      }
    } else if (remarks) {
      errors.status =
        "Select a status when adding status remarks";
    }

    if (remarks.length > 2000) {
      errors.remarks = "Remarks must be 2000 characters or less";
    }
  }

  const errorList = Object.values(errors);
  return {
    isValid: errorList.length === 0,
    errors,
    errorList,
  };
}

export function buildComplaintPayload(values, mode = "create") {
  const payload = {
    resident_id: Number(values.resident_id),
    category_id: Number(values.category_id),
    assigned_staff_id:
      values.assigned_staff_id !== "" && values.assigned_staff_id !== null
        ? Number(values.assigned_staff_id)
        : null,
    complaint_title: values.complaint_title.trim(),
    complaint_description: values.complaint_description.trim(),
    incident_location: values.incident_location.trim(),
    incident_date: values.incident_date.trim(),
  };

  if (mode === "create") {
    payload.received_by = Number(values.received_by);
  }

  if (mode === "update") {
    const status = typeof values.status === "string" ? values.status.trim() : "";
    if (status) {
      payload.status = status;
      payload.updated_by = Number(values.updated_by);
      if (typeof values.remarks === "string" && values.remarks.trim() !== "") {
        payload.remarks = values.remarks.trim();
      }
    }
  }

  return payload;
}
