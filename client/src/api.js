const BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");
const API = `${BASE_URL}/api`;

async function request(path, options = {}) {
  const res = await fetch(`${API}${path}`, options);
  if (res.status === 204) {
    return null;
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const err = new Error(data?.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.errors = Array.isArray(data?.errors) ? data.errors : [];
    throw err;
  }
  return data;
}

export function checkHealth() {
  return request("/health");
}

export function getComplaints(filters = {}, signal) {
  const params = new URLSearchParams();
  if (filters.q && filters.q.trim()) {
    params.set("q", filters.q.trim());
  }
  if (filters.category_id) {
    params.set("category_id", String(filters.category_id));
  }
  if (filters.status) {
    params.set("status", filters.status);
  }
  const qs = params.toString();
  return request(`/complaints${qs ? `?${qs}` : ""}`, signal ? { signal } : {});
}

export function getComplaint(id, signal) {
  return request(`/complaints/${encodeURIComponent(id)}`, signal ? { signal } : {});
}

export function createComplaint(payload) {
  return request("/complaints", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function updateComplaint(id, payload) {
  return request(`/complaints/${encodeURIComponent(id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export function deleteComplaint(id) {
  return request(`/complaints/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

export function getCategories(signal) {
  return request("/categories", signal ? { signal } : {});
}

export function getResidents(signal) {
  return request("/residents", signal ? { signal } : {});
}

export function getStaff(signal) {
  return request("/staff", signal ? { signal } : {});
}

export function getStatuses(signal) {
  return request("/statuses", signal ? { signal } : {});
}

