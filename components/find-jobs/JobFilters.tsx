"use client";

type JobFiltersProps = {
  filterText: string;
  onFilterTextChange: (value: string) => void;
  matchFilter: string;
  onMatchFilterChange: (value: string) => void;
  sortField: string;
  sortOrder: string;
  onSortChange: (field: string, order: string) => void;
};

export function JobFilters({
  filterText,
  onFilterTextChange,
  matchFilter,
  onMatchFilterChange,
  sortField,
  sortOrder,
  onSortChange,
}: JobFiltersProps) {
  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === "found_at-desc") {
      onSortChange("found_at", "desc");
    } else if (value === "found_at-asc") {
      onSortChange("found_at", "asc");
    } else if (value === "match_score-desc") {
      onSortChange("match_score", "desc");
    } else if (value === "match_score-asc") {
      onSortChange("match_score", "asc");
    } else if (value === "salary_max-desc") {
      onSortChange("salary_max", "desc");
    } else if (value === "salary_max-asc") {
      onSortChange("salary_max", "asc");
    }
  };

  const sortValue = `${sortField}-${sortOrder}`;

  return (
    <div className="flex flex-col sm:flex-row gap-4">
      <div className="relative flex-1">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          value={filterText}
          onChange={(e) => onFilterTextChange(e.target.value)}
          placeholder="Filter by company or role..."
          className="w-full pl-10 pr-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary placeholder:text-text-muted focus:ring-1 focus:ring-accent focus:border-accent"
        />
      </div>

      <select
        value={matchFilter}
        onChange={(e) => onMatchFilterChange(e.target.value)}
        className="px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:ring-1 focus:ring-accent focus:border-accent"
      >
        <option value="all">All Matches</option>
        <option value="strong">Strong (80%+)</option>
        <option value="moderate">Moderate (60-79%)</option>
      </select>

      <select
        value={sortValue}
        onChange={handleSortChange}
        className="px-3 py-2 bg-surface border border-border rounded-lg text-sm text-text-primary focus:ring-1 focus:ring-accent focus:border-accent"
      >
        <option value="found_at-desc">Newest First</option>
        <option value="found_at-asc">Oldest First</option>
        <option value="match_score-desc">Highest Score</option>
        <option value="match_score-asc">Lowest Score</option>
        <option value="salary_max-desc">Highest Salary</option>
        <option value="salary_max-asc">Lowest Salary</option>
      </select>
    </div>
  );
}
