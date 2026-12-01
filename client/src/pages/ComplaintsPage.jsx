import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { deleteComplaint } from "../api.js";
import useComplaints from "../hooks/useComplaints.js";
import ComplaintTable from "../components/ComplaintTable.jsx";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import EmptyState from "../components/EmptyState.jsx";
import FilterBar from "../components/FilterBar.jsx";
import Loading from "../components/Loading.jsx";
import Message from "../components/Message.jsx";

export default function ComplaintsPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const {
    complaints,
    categories,
    statuses,
    filters,
    loading,
    error,
    hasActiveFilters,
    setFilterValue,
    resetFilters,
    refresh,
    removeComplaint,
  } = useComplaints();

  const [banner, setBanner] = useState(
    () => location.state?.successMessage || ""
  );
  const [actionError, setActionError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (location.state?.successMessage) {
      setBanner(location.state.successMessage);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.pathname, location.state, navigate]);

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setActionError("");
    try {
      await deleteComplaint(deleteTarget.complaint_id);
      const removedTitle = deleteTarget.complaint_title;
      removeComplaint(deleteTarget.complaint_id);
      setDeleteTarget(null);
      setBanner(`Complaint "${removedTitle}" was deleted.`);
    } catch (err) {
      setActionError(err.message || "Unable to delete complaint.");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <h1>Complaints</h1>
          <p className="page-subtitle">
            Record, review, filter, and track resident complaints.
          </p>
        </div>
        <Link to="/complaints/new" className="btn-primary">
          + Add Complaint
        </Link>
      </div>

      <Message
        type="success"
        message={banner}
        onDismiss={() => setBanner("")}
      />

      <Message
        type="error"
        message={actionError}
        onDismiss={() => setActionError("")}
      />

      <FilterBar
        filters={filters}
        categories={categories}
        statuses={statuses}
        hasActiveFilters={hasActiveFilters}
        onFilterChange={setFilterValue}
        onReset={resetFilters}
      />

      {loading ? (
        <Loading message="Loading complaints..." />
      ) : error ? (
        <div className="error-panel">
          <Message type="error" message={error} />
          <button type="button" className="btn-secondary" onClick={refresh}>
            Retry
          </button>
        </div>
      ) : complaints.length === 0 ? (
        <EmptyState
          title="No complaints match"
          description={
            hasActiveFilters
              ? "No complaints matched your search or filter criteria."
              : "No resident complaints have been recorded yet."
          }
          actionLabel={hasActiveFilters ? "Reset Filters" : undefined}
          onAction={hasActiveFilters ? resetFilters : undefined}
          secondaryTo="/complaints/new"
          secondaryLabel="Add Complaint"
        />
      ) : (
        <>
          <p className="results-summary">
            Showing <strong>{complaints.length}</strong>{" "}
            {complaints.length === 1 ? "complaint" : "complaints"}
          </p>
          <ComplaintTable
            complaints={complaints}
            onDeleteClick={(complaint) => setDeleteTarget(complaint)}
          />
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Complaint"
        itemName={deleteTarget?.complaint_title}
        isSubmitting={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </section>
  );
}
