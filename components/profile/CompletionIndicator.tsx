"use client";

type CompletionIndicatorProps = {
  percentage: number;
  missingFields: string[];
};

export function CompletionIndicator({
  percentage,
  missingFields,
}: CompletionIndicatorProps) {
  if (percentage >= 100) return null;

  const radius = 40;
  const stroke = 6;
  const normalizedRadius = radius - stroke;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getStrokeColor = () => {
    if (percentage >= 80) return "var(--color-success)";
    if (percentage >= 50) return "var(--color-warning)";
    return "var(--color-error)";
  };

  return (
    <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              className="text-warning"
            >
              <circle
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="2"
              />
              <path
                d="M12 8v4M12 16h.01"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <h2 className="text-base font-semibold text-text-primary">
              Profile needs attention
            </h2>
          </div>
          <p className="text-sm text-text-secondary mb-3">
            Complete the missing fields to improve your chance of getting
            tailored matches and generating quality resumes.
          </p>
          {missingFields.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {missingFields.map((field) => (
                <span
                  key={field}
                  className="px-2 py-0.5 text-xs font-medium rounded-full bg-warning-muted text-warning"
                >
                  {field}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex-shrink-0">
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle
              cx="40"
              cy="40"
              r={normalizedRadius}
              fill="none"
              stroke="var(--color-border-light)"
              strokeWidth={stroke}
            />
            <circle
              cx="40"
              cy="40"
              r={normalizedRadius}
              fill="none"
              stroke={getStrokeColor()}
              strokeWidth={stroke}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              transform="rotate(-90 40 40)"
            />
            <text
              x="40"
              y="40"
              textAnchor="middle"
              dominantBaseline="central"
              className="text-sm font-semibold"
              fill="var(--color-text-primary)"
            >
              {percentage}%
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
