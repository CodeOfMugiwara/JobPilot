export type ActivityEntry = {
  id: string;
  text: string;
  timestamp: string;
  type: "search" | "research";
};

const DOT_STYLES: Record<ActivityEntry["type"], { outer: string; inner: string }> = {
  search: { outer: "bg-success-light", inner: "bg-success-alt" },
  research: { outer: "bg-info-light", inner: "bg-info" },
};

function EmptyState() {
  return (
    <p className="text-sm text-text-muted py-8 text-center">
      No activity yet. Search for jobs to get started.
    </p>
  );
}

export function RecentActivity({ activities }: { activities: ActivityEntry[] }) {
  return (
    <div className="bg-surface rounded-2xl border border-border p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text-primary mb-4">
        Recent Activity
      </h2>
      {activities.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="space-y-4">
          {activities.map((activity) => {
            const dots = DOT_STYLES[activity.type];
            return (
              <div key={activity.id} className="flex items-start gap-3">
                <div className="flex-shrink-0 mt-0.5">
                  <div
                    className={`w-4 h-4 rounded-full flex items-center justify-center ${dots.outer}`}
                  >
                    <div className={`w-2 h-2 rounded-full ${dots.inner}`} />
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-text-primary">
                    {activity.text}
                  </p>
                  <p className="text-xs text-text-muted mt-0.5">
                    {activity.timestamp}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
