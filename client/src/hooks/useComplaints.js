import { useCallback, useEffect, useState } from "react";
import { getCategories, getComplaints, getStatuses } from "../api.js";

const INITIAL_FILTERS = {
  q: "",
  category_id: "",
  status: "",
};

export default function useComplaints() {
  const [complaints, setComplaints] = useState([]);
  const [categories, setCategories] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(filters.q);
    }, 180);
    return () => clearTimeout(timer);
  }, [filters.q]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getCategories(controller.signal),
      getStatuses(controller.signal),
    ])
      .then(([catRows, statusRows]) => {
        setCategories(Array.isArray(catRows) ? catRows : []);
        setStatuses(Array.isArray(statusRows) ? statusRows : []);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError((prev) => prev || err.message || "Failed to load filters.");
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");

    getComplaints(
      {
        q: debouncedQuery,
        category_id: filters.category_id,
        status: filters.status,
      },
      controller.signal
    )
      .then((rows) => {
        setComplaints(Array.isArray(rows) ? rows : []);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") {
          return;
        }
        setError(
          err.message ||
            "Unable to load complaints. Check your connection to the API server."
        );
        setLoading(false);
      });

    return () => controller.abort();
  }, [debouncedQuery, filters.category_id, filters.status, reloadTick]);

  const setFilterValue = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_FILTERS);
    setDebouncedQuery("");
  }, []);

  const refresh = useCallback(() => {
    setReloadTick((n) => n + 1);
  }, []);

  const removeComplaint = useCallback((complaintId) => {
    setComplaints((prev) =>
      prev.filter((item) => item.complaint_id !== complaintId)
    );
  }, []);

  const hasActiveFilters =
    Boolean(filters.q.trim()) ||
    Boolean(filters.category_id) ||
    Boolean(filters.status);

  return {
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
  };
}
