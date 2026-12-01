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
  if (typeof value === "string" && /^[1-9]\d*$/.test(value.trim())) {
    return true;
  }
  return false;
}

function getTodayManila() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(
    new Date()
  );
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

export function validateComplaint(body, mode = "create") {
  const errors = [];
  const data = body && typeof body === "object" ? body : {};

  const title = typeof data.complaint_title === "string" ? data.complaint_title.trim() : "";
  const description =
    typeof data.complaint_description === "string" ? data.complaint_description.trim() : "";
  const location =
    typeof data.incident_location === "string" ? data.incident_location.trim() : "";
  const incidentDate =
    typeof data.incident_date === "string" ? data.incident_date.trim() : "";

  if (!title) {
    errors.push("Complaint title is required");
  } else if (title.length > 150) {
    errors.push("Complaint title must be 150 characters or less");
  }

  if (!description) {
    errors.push("Description is required");
  } else if (description.length > 2000) {
    errors.push("Description must be 2000 characters or less");
  }

  if (!location) {
    errors.push("Incident location is required");
  } else if (location.length > 255) {
    errors.push("Incident location must be 255 characters or less");
  }

  if (!incidentDate) {
    errors.push("Incident date is required");
  } else if (!isValidCalendarDate(incidentDate)) {
    errors.push("Incident date must be a valid YYYY-MM-DD date");
  } else if (incidentDate > getTodayManila()) {
    errors.push("Incident date cannot be in the future");
  }

  if (!isPositiveInt(data.resident_id)) {
    errors.push("Resident is required");
  }

  if (!isPositiveInt(data.category_id)) {
    errors.push("Category is required");
  }

  const hasAssignedStaff =
    data.assigned_staff_id !== undefined &&
    data.assigned_staff_id !== null &&
    String(data.assigned_staff_id).trim() !== "";
  if (hasAssignedStaff && !isPositiveInt(data.assigned_staff_id)) {
    errors.push("Assigned staff must be a valid staff member");
  }

  if (mode === "create") {
    if (!isPositiveInt(data.received_by)) {
      errors.push("Received by (staff) is required");
    }
  }

  if (mode === "update") {
    const hasStatus =
      data.status !== undefined &&
      data.status !== null &&
      String(data.status).trim() !== "";

    if (hasStatus) {
      const status = String(data.status).trim();
      if (!ALLOWED_STATUSES.includes(status)) {
        errors.push(
          `Status must be one of: ${ALLOWED_STATUSES.join(", ")}`
        );
      }
      if (!isPositiveInt(data.updated_by)) {
        errors.push("Updated by (staff) is required when changing status");
      }
    }

    if (
      data.remarks !== undefined &&
      data.remarks !== null &&
      typeof data.remarks === "string" &&
      data.remarks.trim().length > 2000
    ) {
      errors.push("Remarks must be 2000 characters or less");
    }
  }

  return errors;
}

export function sanitizeComplaintPayload(body) {
  const hasAssignedStaff =
    body.assigned_staff_id !== undefined &&
    body.assigned_staff_id !== null &&
    String(body.assigned_staff_id).trim() !== "";

  return {
    resident_id: Number(body.resident_id),
    category_id: Number(body.category_id),
    assigned_staff_id: hasAssignedStaff ? Number(body.assigned_staff_id) : null,
    complaint_title: body.complaint_title.trim(),
    complaint_description: body.complaint_description.trim(),
    incident_location: body.incident_location.trim(),
    incident_date: body.incident_date.trim(),
    received_by:
      body.received_by !== undefined && body.received_by !== null && String(body.received_by).trim() !== ""
        ? Number(body.received_by)
        : null,
    status:
      body.status !== undefined && body.status !== null && String(body.status).trim() !== ""
        ? String(body.status).trim()
        : null,
    updated_by:
      body.updated_by !== undefined && body.updated_by !== null && String(body.updated_by).trim() !== ""
        ? Number(body.updated_by)
        : null,
    remarks:
      typeof body.remarks === "string" && body.remarks.trim() !== ""
        ? body.remarks.trim()
        : null,
  };
}
