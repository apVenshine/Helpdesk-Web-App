import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { getTodayManila } from "../utils/formatters.js";
import { buildComplaintPayload, validateComplaintForm } from "../validate.js";
import Message from "./Message.jsx";
import StatusBadge from "./StatusBadge.jsx";

export default function ComplaintForm({
  mode = "create",
  initialValues,
  currentStatus = "",
  residents = [],
  categories = [],
  staff = [],
  statuses = [],
  onSubmit,
  submitting = false,
  serverError = "",
  serverErrors = [],
  cancelTo = "/",
}) {
  const [values, setValues] = useState(() => ({
    resident_id: initialValues?.resident_id ?? "",
    category_id: initialValues?.category_id ?? "",
    assigned_staff_id: initialValues?.assigned_staff_id ?? "",
    complaint_title: initialValues?.complaint_title ?? "",
    complaint_description: initialValues?.complaint_description ?? "",
    incident_location: initialValues?.incident_location ?? "",
    incident_date: initialValues?.incident_date ?? "",
    received_by: initialValues?.received_by ?? "",
    status: initialValues?.status ?? "",
    updated_by: initialValues?.updated_by ?? "",
    remarks: initialValues?.remarks ?? "",
  }));

  const [fieldErrors, setFieldErrors] = useState({});
  const formRef = useRef(null);

  const todayManila = getTodayManila();
  const statusOptions = statuses.filter((st) => st !== currentStatus);
  const hasNewStatus = mode === "update" && Boolean(values.status);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "status" && !value) {
        next.updated_by = "";
        next.remarks = "";
      }
      return next;
    });

    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[name];
      if (name === "status") {
        delete next.updated_by;
        delete next.remarks;
      }
      return next;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const { isValid, errors } = validateComplaintForm(values, mode);
    if (!isValid) {
      setFieldErrors(errors);
      const firstKey = Object.keys(errors)[0];
      if (firstKey && formRef.current) {
        const target = formRef.current.querySelector(`[name="${firstKey}"]`);
        target?.focus();
      }
      return;
    }

    setFieldErrors({});
    const payload = buildComplaintPayload(values, mode);
    await onSubmit(payload);
  }

  return (
    <form
      ref={formRef}
      className="form-card"
      onSubmit={handleSubmit}
      noValidate
    >
      <Message type="error" message={serverError} errors={serverErrors} />

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="resident_id">
            Resident <span className="req" aria-hidden="true">*</span>
          </label>
          <select
            id="resident_id"
            name="resident_id"
            value={values.resident_id}
            onChange={handleChange}
            className={fieldErrors.resident_id ? "input-error" : ""}
            aria-invalid={Boolean(fieldErrors.resident_id)}
            aria-describedby={
              fieldErrors.resident_id ? "resident_id-error" : undefined
            }
          >
            <option value="">Select resident</option>
            {residents.map((resident) => (
              <option
                key={resident.resident_id}
                value={String(resident.resident_id)}
              >
                {resident.full_name}
                {resident.purok ? ` (${resident.purok})` : ""}
              </option>
            ))}
          </select>
          {fieldErrors.resident_id ? (
            <p id="resident_id-error" className="error-text">
              {fieldErrors.resident_id}
            </p>
          ) : null}
        </div>

        <div className="form-group">
          <label htmlFor="category_id">
            Category <span className="req" aria-hidden="true">*</span>
          </label>
          <select
            id="category_id"
            name="category_id"
            value={values.category_id}
            onChange={handleChange}
            className={fieldErrors.category_id ? "input-error" : ""}
            aria-invalid={Boolean(fieldErrors.category_id)}
            aria-describedby={
              fieldErrors.category_id ? "category_id-error" : undefined
            }
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat.category_id} value={String(cat.category_id)}>
                {cat.category_name}
              </option>
            ))}
          </select>
          {fieldErrors.category_id ? (
            <p id="category_id-error" className="error-text">
              {fieldErrors.category_id}
            </p>
          ) : null}
        </div>

        <div className="form-group">
          <label htmlFor="assigned_staff_id">Assigned Staff (Optional)</label>
          <select
            id="assigned_staff_id"
            name="assigned_staff_id"
            value={values.assigned_staff_id}
            onChange={handleChange}
            className={fieldErrors.assigned_staff_id ? "input-error" : ""}
            aria-invalid={Boolean(fieldErrors.assigned_staff_id)}
            aria-describedby={
              fieldErrors.assigned_staff_id
                ? "assigned_staff_id-error"
                : undefined
            }
          >
            <option value="">Unassigned</option>
            {staff.map((member) => (
              <option key={member.staff_id} value={String(member.staff_id)}>
                {member.full_name} &mdash; {member.position}
              </option>
            ))}
          </select>
          {fieldErrors.assigned_staff_id ? (
            <p id="assigned_staff_id-error" className="error-text">
              {fieldErrors.assigned_staff_id}
            </p>
          ) : null}
        </div>

        <div className="form-group">
          <label htmlFor="incident_date">
            Incident Date <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            id="incident_date"
            name="incident_date"
            type="date"
            max={todayManila}
            value={values.incident_date}
            onChange={handleChange}
            className={fieldErrors.incident_date ? "input-error" : ""}
            aria-invalid={Boolean(fieldErrors.incident_date)}
            aria-describedby={
              fieldErrors.incident_date ? "incident_date-error" : undefined
            }
          />
          {fieldErrors.incident_date ? (
            <p id="incident_date-error" className="error-text">
              {fieldErrors.incident_date}
            </p>
          ) : null}
        </div>

        {mode === "create" ? (
          <div className="form-group form-span-full">
            <label htmlFor="received_by">
              Received by (staff){" "}
              <span className="req" aria-hidden="true">*</span>
            </label>
            <select
              id="received_by"
              name="received_by"
              value={values.received_by}
              onChange={handleChange}
              className={fieldErrors.received_by ? "input-error" : ""}
              aria-invalid={Boolean(fieldErrors.received_by)}
              aria-describedby={
                fieldErrors.received_by ? "received_by-error" : undefined
              }
            >
              <option value="">Select receiving staff</option>
              {staff.map((member) => (
                <option key={member.staff_id} value={String(member.staff_id)}>
                  {member.full_name} &mdash; {member.position}
                </option>
              ))}
            </select>
            {fieldErrors.received_by ? (
              <p id="received_by-error" className="error-text">
                {fieldErrors.received_by}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="form-group form-span-full">
          <label htmlFor="complaint_title">
            Complaint Title <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            id="complaint_title"
            name="complaint_title"
            type="text"
            maxLength={150}
            placeholder="Brief summary of the complaint"
            value={values.complaint_title}
            onChange={handleChange}
            className={fieldErrors.complaint_title ? "input-error" : ""}
            aria-invalid={Boolean(fieldErrors.complaint_title)}
            aria-describedby={
              fieldErrors.complaint_title ? "complaint_title-error" : undefined
            }
          />
          {fieldErrors.complaint_title ? (
            <p id="complaint_title-error" className="error-text">
              {fieldErrors.complaint_title}
            </p>
          ) : null}
        </div>

        <div className="form-group form-span-full">
          <label htmlFor="incident_location">
            Incident Location <span className="req" aria-hidden="true">*</span>
          </label>
          <input
            id="incident_location"
            name="incident_location"
            type="text"
            maxLength={255}
            placeholder="Street, purok, or landmark where it happened"
            value={values.incident_location}
            onChange={handleChange}
            className={fieldErrors.incident_location ? "input-error" : ""}
            aria-invalid={Boolean(fieldErrors.incident_location)}
            aria-describedby={
              fieldErrors.incident_location
                ? "incident_location-error"
                : undefined
            }
          />
          {fieldErrors.incident_location ? (
            <p id="incident_location-error" className="error-text">
              {fieldErrors.incident_location}
            </p>
          ) : null}
        </div>

        <div className="form-group form-span-full">
          <label htmlFor="complaint_description">
            Description <span className="req" aria-hidden="true">*</span>
          </label>
          <textarea
            id="complaint_description"
            name="complaint_description"
            rows={4}
            maxLength={2000}
            placeholder="Describe what happened, when it occurred, and key details"
            value={values.complaint_description}
            onChange={handleChange}
            className={fieldErrors.complaint_description ? "input-error" : ""}
            aria-invalid={Boolean(fieldErrors.complaint_description)}
            aria-describedby={
              fieldErrors.complaint_description
                ? "complaint_description-error"
                : undefined
            }
          />
          {fieldErrors.complaint_description ? (
            <p id="complaint_description-error" className="error-text">
              {fieldErrors.complaint_description}
            </p>
          ) : null}
        </div>

        {mode === "update" ? (
          <fieldset className="status-update-panel form-span-full">
            <legend>Status Update (Optional)</legend>
            <div className="status-current-row">
              <span>Current status:</span>
              <StatusBadge status={currentStatus} />
            </div>
            <p className="field-hint">
              Select a new status below only if you want to append a new entry to
              the complaint status history.
            </p>

            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="status">New Status</label>
                <select
                  id="status"
                  name="status"
                  value={values.status}
                  onChange={handleChange}
                  className={fieldErrors.status ? "input-error" : ""}
                  aria-invalid={Boolean(fieldErrors.status)}
                  aria-describedby={
                    fieldErrors.status ? "status-error" : undefined
                  }
                >
                  <option value="">
                    Keep current status ({currentStatus || "Submitted"})
                  </option>
                  {statusOptions.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                {fieldErrors.status ? (
                  <p id="status-error" className="error-text">
                    {fieldErrors.status}
                  </p>
                ) : null}
              </div>

              <div className="form-group">
                <label htmlFor="updated_by">
                  Updated by (staff){" "}
                  {hasNewStatus ? (
                    <span className="req" aria-hidden="true">
                      *
                    </span>
                  ) : null}
                </label>
                <select
                  id="updated_by"
                  name="updated_by"
                  value={values.updated_by}
                  onChange={handleChange}
                  disabled={!hasNewStatus}
                  className={fieldErrors.updated_by ? "input-error" : ""}
                  aria-invalid={Boolean(fieldErrors.updated_by)}
                  aria-describedby={
                    fieldErrors.updated_by ? "updated_by-error" : undefined
                  }
                >
                  <option value="">Select staff updating status</option>
                  {staff.map((member) => (
                    <option
                      key={member.staff_id}
                      value={String(member.staff_id)}
                    >
                      {member.full_name} &mdash; {member.position}
                    </option>
                  ))}
                </select>
                {fieldErrors.updated_by ? (
                  <p id="updated_by-error" className="error-text">
                    {fieldErrors.updated_by}
                  </p>
                ) : null}
              </div>

              <div className="form-group form-span-full">
                <label htmlFor="remarks">Remarks (Optional)</label>
                <textarea
                  id="remarks"
                  name="remarks"
                  rows={2}
                  maxLength={2000}
                  disabled={!hasNewStatus}
                  placeholder={
                    hasNewStatus
                      ? "Note the action taken or reason for status change"
                      : "Select a new status above to add status remarks"
                  }
                  value={values.remarks}
                  onChange={handleChange}
                  className={fieldErrors.remarks ? "input-error" : ""}
                  aria-invalid={Boolean(fieldErrors.remarks)}
                  aria-describedby={
                    fieldErrors.remarks ? "remarks-error" : undefined
                  }
                />
                {fieldErrors.remarks ? (
                  <p id="remarks-error" className="error-text">
                    {fieldErrors.remarks}
                  </p>
                ) : null}
              </div>
            </div>
          </fieldset>
        ) : null}
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting
            ? mode === "create"
              ? "Saving..."
              : "Updating..."
            : mode === "create"
              ? "Record Complaint"
              : "Save Changes"}
        </button>
        <Link to={cancelTo} className="btn-secondary">
          Cancel
        </Link>
      </div>
    </form>
  );
}
