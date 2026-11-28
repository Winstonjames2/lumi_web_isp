import type { Label } from "@/lib/academic-i18n";

function MetricSkeleton({ admin }: { admin: boolean }) {
  return (
    <div className={admin ? "metrics admin-metrics" : "metrics"}>
      {Array.from({ length: admin ? 4 : 3 }, (_, index) => (
        <div key={index}>
          <span className="skeleton-block skeleton-label" />
          <span className="skeleton-block skeleton-number" />
        </div>
      ))}
    </div>
  );
}

function RecordSkeleton() {
  return (
    <div className="record-list">
      {[0, 1, 2].map(row => (
        <div className="list-row" key={row}>
          <div className="skeleton-record-text">
            <span className="skeleton-block skeleton-title" />
            <span className="skeleton-block skeleton-line" />
          </div>
          <span className="skeleton-block skeleton-label" />
        </div>
      ))}
    </div>
  );
}

export function WorkspaceSkeleton({ area, tab, label }: {
  area: "admin" | "customer";
  tab: Label;
  label: string;
}) {
  const overview = tab === "overview" || tab === "dashboard";
  const admin = area === "admin";
  const services = tab === "services";
  const billing = tab === "billing";
  const form = tab === "support" || tab === "profile";

  return (
    <div className="workspace-skeleton">
      <span className="sr-only" role="status">{label}</span>
      <div aria-hidden="true">
        {overview && (
          <>
            <MetricSkeleton admin={admin} />
            <div className="workspace-section-heading">
              <span className="skeleton-block skeleton-title" />
            </div>
          </>
        )}
        {overview ? (
          <div className="portal-split">
            <RecordSkeleton />
            <aside className="portal-aside">
              <section className="skeleton-record-text">
                <span className="skeleton-block skeleton-title" />
                <span className="skeleton-block skeleton-line" />
                <span className="skeleton-block skeleton-label" />
              </section>
            </aside>
          </div>
        ) : services ? (
          <div className="service-list">
            <div className="service-row">
              <div className="service-top">
                <div className="skeleton-record-text">
                  <span className="skeleton-block skeleton-title" />
                  <span className="skeleton-block skeleton-line" />
                </div>
                <span className="skeleton-block skeleton-label" />
              </div>
              <div className="inline-details">
                <span className="skeleton-block skeleton-label" />
                <span className="skeleton-block skeleton-label" />
              </div>
              <div className="actions">
                <span className="skeleton-block skeleton-button" />
                <span className="skeleton-block skeleton-button" />
              </div>
            </div>
          </div>
        ) : admin || billing ? (
          <>
            {admin && (
              <div className="table-toolbar">
                <span className="skeleton-block skeleton-search" />
                <span className="skeleton-block skeleton-label" />
              </div>
            )}
            <div className={billing ? "table-scroll skeleton-table skeleton-billing" : "table-scroll skeleton-table"}>
              {[0, 1, 2, 3].map(row => (
                <div className="skeleton-table-row" key={row}>
                  {Array.from({ length: billing ? 6 : 4 }, (_, column) => (
                    <span key={column} className="skeleton-block skeleton-line" />
                  ))}
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            {form && (
              <div className="workspace-form skeleton-form">
                <span className="skeleton-block skeleton-label" />
                <span className="skeleton-block skeleton-input" />
                <span className="skeleton-block skeleton-label" />
                <span className="skeleton-block skeleton-input" />
                <span className="skeleton-block skeleton-button" />
              </div>
            )}
            {tab !== "profile" && <RecordSkeleton />}
          </>
        )}
      </div>
    </div>
  );
}
