import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  createComplaint,
  getCategories,
  getResidents,
  getStaff,
} from "../api.js";
import ComplaintForm from "../components/ComplaintForm.jsx";
import Loading from "../components/Loading.jsx";
import Message from "../components/Message.jsx";

export default function AddComplaintPage() {
  const navigate = useNavigate();
  const [residents, setResidents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loadingLookups, setLoadingLookups] = useState(true);
  const [lookupError, setLookupError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [serverErrors, setServerErrors] = useState([]);

  const loadLookups = useCallback((signal) => {
    setLoadingLookups(true);
    setLookupError("");
    Promise.all([
      getResidents(signal),
      getCategories(signal),
      getStaff(signal),
    ])
      .then(([resRows, catRows, staffRows]) => {
        setResidents(Array.isArray(resRows) ? resRows : []);
        setCategories(Array.isArray(catRows) ? catRows : []);
        setStaff(Array.isArray(staffRows) ? staffRows : []);
        setLoadingLookups(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setLookupError(err.message || "Unable to load form options.");
        setLoadingLookups(false);
      });
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadLookups(controller.signal);
    return () => controller.abort();
  }, [loadLookups]);

  async function handleCreate(payload) {
    setSubmitting(true);
    setServerError("");
    setServerErrors([]);
    try {
      const created = await createComplaint(payload);
      navigate("/", {
        state: {
          successMessage: `Complaint "${created.complaint_title}" was recorded.`,
        },
      });
    } catch (err) {
      setServerError(err.message || "Unable to save complaint.");
      setServerErrors(err.errors || []);
      setSubmitting(false);
    }
  }

  return (
    <section>
      <Link to="/" className="back-link">
        &larr; Back to Complaints
      </Link>

      <div className="page-header">
        <div>
          <h1>Record New Complaint</h1>
          <p className="page-subtitle">
            Log a resident complaint and assign receiving barangay staff.
          </p>
        </div>
      </div>

      {loadingLookups ? (
        <Loading message="Loading form options..." />
      ) : lookupError ? (
        <div className="error-panel">
          <Message type="error" message={lookupError} />
          <button
            type="button"
            className="btn-secondary"
            onClick={() => loadLookups()}
          >
            Retry
          </button>
        </div>
      ) : (
        <ComplaintForm
          mode="create"
          residents={residents}
          categories={categories}
          staff={staff}
          onSubmit={handleCreate}
          submitting={submitting}
          serverError={serverError}
          serverErrors={serverErrors}
          cancelTo="/"
        />
      )}
    </section>
  );
}
