export default function SearchBar({ value, onChange }) {
  return (
    <div className="filter-field">
      <label htmlFor="complaint-search">Search</label>
      <input
        id="complaint-search"
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Title, description, location, or resident..."
        aria-label="Search complaints by title, description, location, or resident"
      />
    </div>
  );
}
