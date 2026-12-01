import SearchBar from "./SearchBar.jsx";

export default function FilterBar({
  filters,
  categories,
  statuses,
  hasActiveFilters,
  onFilterChange,
  onReset,
}) {
  return (
    <section className="filter-bar" aria-label="Search and filter complaints">
      <SearchBar
        value={filters.q}
        onChange={(value) => onFilterChange("q", value)}
      />

      <div className="filter-field">
        <label htmlFor="filter-category">Category</label>
        <select
          id="filter-category"
          value={filters.category_id}
          onChange={(event) => onFilterChange("category_id", event.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((cat) => (
            <option key={cat.category_id} value={String(cat.category_id)}>
              {cat.category_name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-status">Status</label>
        <select
          id="filter-status"
          value={filters.status}
          onChange={(event) => onFilterChange("status", event.target.value)}
        >
          <option value="">All statuses</option>
          {statuses.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-field filter-reset">
        <button
          type="button"
          className="btn-secondary"
          onClick={onReset}
          disabled={!hasActiveFilters}
        >
          Reset Filters
        </button>
      </div>
    </section>
  );
}
