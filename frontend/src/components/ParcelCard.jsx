const STATUS_COLORS = {
  booked: { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' },
  'in-transit': { bg: '#FFF7ED', color: '#C2410C', border: '#FED7AA' },
  'out-for-delivery': { bg: '#FAF5FF', color: '#7E22CE', border: '#E9D5FF' },
  delivered: { bg: '#ECFDF5', color: '#047857', border: '#A7F3D0' },
  cancelled: { bg: '#F1F5F9', color: '#475569', border: '#CBD5E1' },
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeStyle = STATUS_COLORS[status] || STATUS_COLORS.cancelled;

  return (
    <article className="card parcel-card">
      <div className="parcel-card-top">
        <span className="tracking-id">{trackingId}</span>
        <div className="badge-group">
          {serviceType === 'express' && <span className="pill express-tag">EXPRESS</span>}
          <span
            className="pill"
            style={{
              backgroundColor: badgeStyle.bg,
              color: badgeStyle.color,
              border: `1px solid ${badgeStyle.border}`,
            }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-meta">
        <div>
          <span className="meta-label">Destination</span>
          <span className="meta-val">{destinationCity}</span>
        </div>
        <div>
          <span className="meta-label">Weight</span>
          <span className="meta-val">{weightKg} kg</span>
        </div>
        <div>
          <span className="meta-label">Service</span>
          <span className="meta-val">{serviceType}</span>
        </div>
        <div>
          <span className="meta-label">Charge</span>
          <span className="meta-val mono">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-footer">
          <span className="meta-label">Eligible for cancellation</span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => onCancel && onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </article>
  );
}
