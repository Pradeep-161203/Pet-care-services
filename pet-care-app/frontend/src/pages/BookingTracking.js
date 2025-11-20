import React, { useState, useEffect, useCallback } from "react";
import "./BookingTracking.css";
import { apiFetch } from "../utils/api";

function BookingTracking({ setPage, user }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastFetch, setLastFetch] = useState(null);

  const formatDateTime = (value) => {
    if (!value) return "Not available";
    return new Date(value).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  const fetchBookings = useCallback(async (signal) => {
    if (!user?.id) return;
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch(`/bookings?userId=${user.id}`, { signal });
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const text = await res.text();
        throw new Error("Unexpected response from server. " + text.slice(0, 120));
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || "Failed to load bookings");
      setBookings(data.bookings || []);
      setLastFetch(new Date());
    } catch (error) {
      if (error.name === "AbortError") return;
      setError(error.message || "Unable to load bookings");
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!user?.id) return;
    const controller = new AbortController();
    fetchBookings(controller.signal);
    const interval = setInterval(() => fetchBookings(), 20000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [user?.id, fetchBookings]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#f39c12';
      case 'confirmed': return '#27ae60';
      case 'cancelled': return '#e74c3c';
      case 'completed': return '#3498db';
      default: return '#95a5a6';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return '⏳';
      case 'confirmed': return '✅';
      case 'cancelled': return '❌';
      case 'completed': return '✔️';
      default: return '📋';
    }
  };

  if (!user) {
    return (
      <div className="booking-tracking-container">
        <div className="login-required">
          <h2>Please Login</h2>
          <p>You need to be logged in to track your bookings.</p>
          <button className="btn-primary" onClick={() => setPage("login")}>
            Login Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="booking-tracking-container">
      <div className="tracking-header">
        <h1>📋 My Booking Tracking</h1>
        <p>Track the status of all your service bookings</p>
      </div>

      <div className="tracking-controls">
        {lastFetch && (
          <small className="last-updated">
            Last updated: {formatDateTime(lastFetch)}
          </small>
        )}
        <button
          className="btn-refresh"
          onClick={() => fetchBookings()}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "🔄 Refresh"}
        </button>
      </div>

      {error && (
        <div className="error-message">{error}</div>
      )}

      {loading && !bookings.length && (
        <div className="loading-message">Loading your bookings...</div>
      )}

      {!loading && !error && bookings.length === 0 && (
        <div className="empty-state">
          <p>You haven't made any bookings yet.</p>
          <button className="btn-primary" onClick={() => setPage("booking")}>
            Book a Service
          </button>
        </div>
      )}

      <div className="bookings-grid">
        {bookings.map((booking) => (
          <div key={booking._id} className="booking-card">
            <div className="booking-header">
              <h3>{booking.serviceName || "Pet Care Service"}</h3>
              <span
                className="status-badge"
                style={{ backgroundColor: getStatusColor(booking.status || "pending") }}
              >
                {getStatusIcon(booking.status || "pending")} {(booking.status || "pending").toUpperCase()}
              </span>
            </div>

            <div className="booking-details">
              <div className="detail-row">
                <span className="detail-label">🐾 Pet:</span>
                <span className="detail-value">
                  {booking.petName || "N/A"} {booking.petType ? `(${booking.petType})` : ""}
                </span>
              </div>

              <div className="detail-row">
                <span className="detail-label">📅 Date:</span>
                <span className="detail-value">{booking.date || "TBD"}</span>
              </div>

              <div className="detail-row">
                <span className="detail-label">⏰ Time:</span>
                <span className="detail-value">{booking.time || "TBD"}</span>
              </div>

              {booking.assignedAdminName && (
                <div className="detail-row admin-assigned">
                  <span className="detail-label">👤 Assigned Admin:</span>
                  <span className="detail-value admin-name">{booking.assignedAdminName}</span>
                </div>
              )}

              {booking.specialRequests && (
                <div className="detail-row">
                  <span className="detail-label">📝 Special Requests:</span>
                  <span className="detail-value">{booking.specialRequests}</span>
                </div>
              )}

              <div className="detail-row">
                <span className="detail-label">📆 Booked on:</span>
                <span className="detail-value">{formatDateTime(booking.createdAt)}</span>
              </div>

              {booking.updatedAt && booking.updatedAt !== booking.createdAt && (
                <div className="detail-row">
                  <span className="detail-label">🔄 Last updated:</span>
                  <span className="detail-value">{formatDateTime(booking.updatedAt)}</span>
                </div>
              )}
            </div>

            <div className="booking-progress">
              <div className="progress-steps">
                <div className={`step ${booking.status === 'pending' ? 'active' : booking.status === 'confirmed' || booking.status === 'completed' ? 'completed' : ''}`}>
                  <div className="step-icon">📋</div>
                  <div className="step-label">Pending</div>
                </div>
                <div className={`step ${booking.status === 'confirmed' ? 'active' : booking.status === 'completed' ? 'completed' : ''}`}>
                  <div className="step-icon">✅</div>
                  <div className="step-label">Confirmed</div>
                </div>
                <div className={`step ${booking.status === 'completed' ? 'active completed' : ''}`}>
                  <div className="step-icon">✔️</div>
                  <div className="step-label">Completed</div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default BookingTracking;

