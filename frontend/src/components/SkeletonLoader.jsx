export function DashboardSkeleton() {
  return (
    <div className="page-container">
      {/* Header Skeleton */}
      <div className="page-header" style={{ marginBottom: '2rem' }}>
        <div className="skeleton-box" style={{ width: '280px', height: '32px', marginBottom: '8px' }}></div>
        <div className="skeleton-box" style={{ width: '400px', height: '18px' }}></div>
      </div>

      {/* Stat Card Grid Skeleton */}
      <div className="stat-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="card" style={{ height: '94px', marginBottom: 0, padding: '1.25rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div className="skeleton-box" style={{ width: '100px', height: '14px' }}></div>
                <div className="skeleton-box" style={{ width: '80px', height: '28px' }}></div>
              </div>
              <div className="skeleton-box" style={{ width: '44px', height: '44px', borderRadius: '10px' }}></div>
            </div>
          </div>
        ))}
      </div>

      {/* Chart Skeleton */}
      <div className="card" style={{ height: '340px' }}>
        <div className="skeleton-box" style={{ width: '240px', height: '24px', marginBottom: '1.5rem' }}></div>
        <div className="skeleton-box" style={{ width: '100%', height: '220px' }}></div>
      </div>

      {/* Table Skeleton */}
      <div className="card">
        <div className="skeleton-box" style={{ width: '200px', height: '24px', marginBottom: '1.5rem' }}></div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-box" style={{ width: '100%', height: '40px' }}></div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ResultSkeleton() {
  return (
    <div className="page-container">
      {/* Hero Card Skeleton */}
      <div className="skeleton-box" style={{ width: '100%', height: '160px', borderRadius: '16px', marginBottom: '1.75rem' }}></div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.75rem', marginBottom: '1.75rem' }}>
        <div className="card" style={{ height: '320px' }}>
          <div className="skeleton-box" style={{ width: '200px', height: '24px', marginBottom: '1rem' }}></div>
          <div className="skeleton-box" style={{ width: '100%', height: '220px' }}></div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div className="skeleton-box" style={{ width: '100%', height: '80px', borderRadius: '12px' }}></div>
          <div className="card" style={{ flex: 1, marginBottom: 0 }}>
            <div className="skeleton-box" style={{ width: '220px', height: '24px', marginBottom: '1rem' }}></div>
            <div className="skeleton-box" style={{ width: '100%', height: '120px' }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}
