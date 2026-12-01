import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  getCategories,
  getComplaint,
  getResidents,
  getStaff,
  getStatuses,
  updateComplaint,
} from "../api.js";
import ComplaintForm from "../components/ComplaintForm.jsx";
import Loading from "../components/Loading.jsx";
import Message from "../components/Message.jsx";
import { toDateInputValue } from "../utils/formatters.js";
import NotFound from "./NotFound.jsx";

export default function EditComplaintPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState(null);
  const [residents, setResidents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [staff, setStaff] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [serverErrors, setServerErrors] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setNotFound(false);
    setLoadError("");

    Promise.all([
      getComplaint(id, controller.signal),
      getResidents(controller.signal),
      getCategories(controller.signal),
      getStaff(controller.signal),
      getStatuses(controller.signal),
    ])
      .then(([complaintData, resRows, catRows, staffRows, statusRows]) => {
        setComplaint(complaintData);
        setResidents(Array.isArray(resRows) ? resRows : []);
        setCategories(Array.isArray(catRows) ? catRows : []);
        setStaff(Array.isArray(staffRows) ? staffRows : []);
        setStatuses(Array.isArray(statusRows) ? statusRows : []);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        if (err.status === 404 || err.status === 400) {
          setNotFound(true);
        } else {
          setLoadError(err.message || "Unable to load complaint for editing.");
        }
        setLoading(false);
      });

    return () => controller.abort();
  }, [id]);

  async function handleUpdate(payload) {
    setSubmitting(true);
    setServerError("");
    setServerErrors([]);
    try {
      const updated = await updateComplaint(id, payload);
      navigate("/", {
        state: {
          successMessage: `Complaint "${updated.complaint_title}" was updated.`,
        },
      });
    } catch (err) {
      setServerError(err.message || "Unable to update complaint.");
      setServerErrors(err.errors || []);
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <section>
        <Link to="/" className="back-link">
          &larr; Back to Complaints
        </Link>
        <Loading message="Loading complaint..." />
      </section>
    );
  }

  if (notFound) {
    return (
      <NotFound
        title="Complaint not found"
        message="The complaint record you tried to edit does not exist or may have been removed."
      />
    );
  }

  if (loadError || !complaint) {
    return (
      <section>
        <Link to="/" className="back-link">
          &larr; Back to Complaints
        </Link>
        <Message
          type="error"
          message={loadError || "Unable to load complaint."}
        />
      </section>
    );
  }

  const initialValues = {
    resident_id: String(complaint.resident_id ?? ""),
    category_id: String(complaint.category_id ?? ""),
    assigned_staff_id: complaint.assigned_staff_id
      ? String(complaint.assigned_staff_id)
      : "",
    complaint_title: complaint.complaint_title ?? "",
    complaint_description: complaint.complaint_description ?? "",
    incident_location: complaint.incident_location ?? "",
    incident_date: toDateInputValue(complaint.incident_date),
    status: "",
    updated_by: "",
    remarks: "",
  };

  return (
    <section>
      <Link to={`/complaints/${complaint.complaint_id}`} className="back-link">
        &larr; Back to Complaint Details
      </Link>

      <div className="page-header">
        <div>
          <h1>Edit Complaint #{complaint.complaint_id}</h1>
          <p className="page-subtitle">
            Update complaint information or record a new status change.
          </p>
        </div>
      </div>

      <ComplaintForm
        key={complaint.complaint_id}
        mode="update"
        initialValues={initialValues}
        currentStatus={complaint.current_status}
        residents={residents}
        categories={categories}
        staff={staff}
        statuses={statuses}
        onSubmit={handleUpdate}
        submitting={submitting}
        serverError={serverError}
        serverErrors={serverErrors}
        cancelTo={`/complaints/${complaint.complaint_id}`}
      />
    </section>
  );
}
