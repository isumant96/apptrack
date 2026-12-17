import { SORT_OPTIONS, STATUS_OPTIONS } from '../constants/application';

export default function FilterBar({ search, onSearchChange, status, onStatusChange, sort, onSortChange }) {
  return (
    <div className="filters card">
      <input
        type="search"
        placeholder="Search company or role…"
        aria-label="Search applications"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        maxLength={100}
      />
      <select aria-label="Filter by status" value={status} onChange={(e) => onStatusChange(e.target.value)}>
        <option value="">All statuses</option>
        {STATUS_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <select aria-label="Sort by" value={sort} onChange={(e) => onSortChange(e.target.value)}>
        {SORT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}
