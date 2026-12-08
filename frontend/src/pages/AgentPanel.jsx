import { useEffect, useState } from 'react';
import { API_URL } from '../api';
import { useAuth } from '../context/AuthContext';

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

export default function AgentPanel() {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function loadParcels() {
      setLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/v1/parcels`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load parcels');
        if (active) setParcels(data.parcels || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load parcels');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadParcels();
    return () => {
      active = false;
    };
  }, [token]);

  const advanceStatus = async (parcel) => {
    const idx = FLOW.indexOf(parcel.status);
    if (idx === -1 || idx >= FLOW.length - 1) return;
    const nextStatus = FLOW[idx + 1];

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Status update failed');

      setParcels((prev) =>
        prev.map((p) => (p._id === parcel._id ? { ...p, status: data.parcel.status } : p))
      );
    } catch (err) {
      setError(err.message || 'Unable to update parcel status');
    }
  };

  return (
    <section className="card">
      <div className="page-header">
        <div>
          <h1 className="page-title">Agent Dispatch Panel</h1>
          <p className="page-subtitle">
            Advance active parcels strictly along the delivery pipeline.
          </p>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p>Loading agent parcel queue...</p>}

      {!loading && parcels.length === 0 && (
        <p className="page-subtitle">
          No parcels booked yet. Parcel status updates will appear here once customers create bookings.
        </p>
      )}

      {!loading && parcels.length > 0 && (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Tracking ID</th>
                <th>Destination</th>
                <th>Service</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {parcels.map((parcel) => {
                const idx = FLOW.indexOf(parcel.status);
                const nextStatus = idx !== -1 && idx < FLOW.length - 1 ? FLOW[idx + 1] : null;
                return (
                  <tr key={parcel._id}>
                    <td className="mono">{parcel.trackingId}</td>
                    <td>{parcel.destinationCity}</td>
                    <td>{parcel.serviceType}</td>
                    <td>{parcel.status}</td>
                    <td>
                      {nextStatus ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => advanceStatus(parcel)}
                        >
                          Mark {nextStatus}
                        </button>
                      ) : (
                        <span className="page-subtitle">Finalized</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
