import { useEffect, useState } from 'react';
import { API_URL } from '../api';
import { useAuth } from '../context/AuthContext';

export default function BookParcelPage() {
  const { token } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to load hubs');

        const operationalHubs = (data.hubs || []).filter((h) => h.isOperational);
        if (active) {
          setHubs(operationalHubs);
          if (operationalHubs.length > 0) {
            setOriginHubId(operationalHubs[0]._id);
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load dispatch hubs');
      }
    }
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const w = parseFloat(weightKg);
  const estimatedCharge =
    Number.isFinite(w) && w > 0
      ? Math.round((50 + 20 * w) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Unable to book parcel');
      }

      setBookedTrackingId(data.parcel.trackingId);
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (err) {
      setError(err.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="card" style={{ maxWidth: '560px', margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Dispatch from an operational SwiftParcel hub with instant pricing.
          </p>
        </div>
      </div>

      {bookedTrackingId && (
        <div className="alert alert-success">
          Parcel booked successfully! Tracking ID:{' '}
          <strong className="mono">{bookedTrackingId}</strong>
        </div>
      )}

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="originHubId">
            Origin Hub (Operational)
          </label>
          <select
            id="originHubId"
            className="form-select"
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            required
          >
            {hubs.length === 0 && <option value="">No operational hubs available</option>}
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id}>
                {hub.name} — {hub.city} ({hub.pincode})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="destinationCity">
            Destination City
          </label>
          <input
            id="destinationCity"
            type="text"
            className="form-input"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Ahmedabad"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="weightKg">
            Weight (kg, 0.1 – 30)
          </label>
          <input
            id="weightKg"
            type="number"
            step="0.1"
            min="0.1"
            max="30"
            className="form-input"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            placeholder="e.g. 2.5"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="serviceType">
            Service Type
          </label>
          <select
            id="serviceType"
            className="form-select"
            value={serviceType}
            onChange={(e) => setServiceType(e.target.value)}
          >
            <option value="standard">Standard (Base rate)</option>
            <option value="express">Express (1.5x priority)</option>
          </select>
        </div>

        <div className="estimate-box">
          <span>Estimated charge:</span>
          <span className="estimate-value">₹{estimatedCharge}</span>
        </div>

        <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
          {submitting ? 'Booking Parcel...' : 'Confirm Booking'}
        </button>
      </form>
    </section>
  );
}
