export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div className="product-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="product-card" style={{ gap: 10 }}>
          <div className="skeleton" style={{ height: 170 }} />
          <div className="skeleton" style={{ height: 12, width: '40%' }} />
          <div className="skeleton" style={{ height: 16, width: '90%' }} />
          <div className="skeleton" style={{ height: 16, width: '60%' }} />
          <div className="skeleton" style={{ height: 34, marginTop: 8 }} />
        </div>
      ))}
    </div>
  );
}
