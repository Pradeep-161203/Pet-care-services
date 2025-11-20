import React, { useState, useEffect, useCallback } from "react";
import "./Profile.css";
import { apiFetch } from "../utils/api";

function Profile({ setPage, user, setUser }) {
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
    petName: user?.petName || "",
    petType: user?.petType || ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const [bookingsError, setBookingsError] = useState("");
  const [lastBookingsFetch, setLastBookingsFetch] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);

    // Simulate profile update
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitStatus("success");
      setIsEditing(false);
      // Update user data
      setUser(prev => ({
        ...prev,
        ...formData
      }));
    }, 1500);
  };

  const handleLogout = () => {
    setUser(null);
    setPage("login");
  };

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

  const fetchBookings = useCallback(
    async (signal) => {
      if (!user?.id) return;
      setBookingsLoading(true);
      setBookingsError("");
      try {
        const res = await apiFetch(`/bookings?userId=${user.id}`, { signal });
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          const text = await res.text();
          throw new Error("Unexpected response from server. " + text.slice(0, 120));
        }
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.msg || "Failed to load bookings");
        }
        setBookings(data.bookings || []);
        setLastBookingsFetch(new Date());
      } catch (error) {
        if (error.name === "AbortError") return;
        setBookingsError(error.message || "Unable to load bookings");
      } finally {
        setBookingsLoading(false);
      }
    },
    [user?.id]
  );

  useEffect(() => {
    if (activeTab !== "bookings" || !user?.id) return;
    const controller = new AbortController();
    fetchBookings(controller.signal);
    const interval = setInterval(() => fetchBookings(), 15000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [activeTab, user?.id, fetchBookings]);

  useEffect(() => {
    if (!user) {
      setBookings([]);
      setBookingsError("");
      setLastBookingsFetch(null);
      setBookingsLoading(false);
    }
  }, [user]);

  const mockPets = [
    {
      id: 1,
      name: "Buddy",
      type: "Dog",
      breed: "Golden Retriever",
      age: "3 years",
      lastVisit: "2024-01-10"
    },
    {
      id: 2,
      name: "Whiskers",
      type: "Cat",
      breed: "Persian",
      age: "2 years",
      lastVisit: "2024-01-05"
    }
  ];

  if (!user) {
    return (
      <div className="profile-container">
        <div className="login-required">
          <h2>Please Login</h2>
          <p>You need to be logged in to view your profile.</p>
          <button 
            className="btn-primary"
            onClick={() => setPage("login")}
          >
            Login Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1>My Profile</h1>
        <p>Manage your account and pet information</p>
      </div>

      <div className="profile-content">
        <div className="profile-sidebar">
          <div className="user-card">
            <div className="user-avatar">
              <span>{user.name?.charAt(0) || "U"}</span>
            </div>
            <h3>{user.name}</h3>
            <p>{user.email}</p>
          </div>

          <div className="sidebar-nav">
            <button 
              className={`nav-item ${activeTab === "profile" ? "active" : ""}`}
              onClick={() => setActiveTab("profile")}
            >
              👤 Profile Info
            </button>
            <button 
              className={`nav-item ${activeTab === "pets" ? "active" : ""}`}
              onClick={() => setActiveTab("pets")}
            >
              🐾 My Pets
            </button>
            <button 
              className={`nav-item ${activeTab === "bookings" ? "active" : ""}`}
              onClick={() => setActiveTab("bookings")}
            >
              📅 Bookings
            </button>
            <button 
              className={`nav-item ${activeTab === "settings" ? "active" : ""}`}
              onClick={() => setActiveTab("settings")}
            >
              ⚙️ Settings
            </button>
          </div>
        </div>

        <div className="profile-main">
          {activeTab === "profile" && (
            <div className="tab-content">
              <div className="tab-header">
                <h2>Profile Information</h2>
                <button 
                  className="btn-secondary"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing ? "Cancel" : "Edit Profile"}
                </button>
              </div>

              {submitStatus === "success" && (
                <div className="success-message">
                  ✅ Profile updated successfully!
                </div>
              )}

              <form onSubmit={handleSubmit} className="profile-form">
                <div className="form-section">
                  <h3>Personal Information</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="name">Full Name</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        disabled={!isEditing}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="email">Email Address</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        disabled={!isEditing}
                        required
                      />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="phone">Phone Number</label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="address">Address</label>
                      <input
                        type="text"
                        id="address"
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-section">
                  <h3>Pet Information</h3>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="petName">Pet Name</label>
                      <input
                        type="text"
                        id="petName"
                        name="petName"
                        value={formData.petName}
                        onChange={handleChange}
                        disabled={!isEditing}
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="petType">Pet Type</label>
                      <select
                        id="petType"
                        name="petType"
                        value={formData.petType}
                        onChange={handleChange}
                        disabled={!isEditing}
                      >
                        <option value="">Select pet type</option>
                        <option value="dog">Dog</option>
                        <option value="cat">Cat</option>
                        <option value="bird">Bird</option>
                        <option value="rabbit">Rabbit</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                </div>

                {isEditing && (
                  <div className="form-actions">
                    <button 
                      type="submit" 
                      className="btn-primary"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                )}
              </form>
            </div>
          )}

          {activeTab === "pets" && (
            <div className="tab-content">
              <div className="tab-header">
                <h2>My Pets</h2>
                <button className="btn-primary">Add New Pet</button>
              </div>

              <div className="pets-grid">
                {mockPets.map((pet) => (
                  <div key={pet.id} className="pet-card">
                    <div className="pet-avatar">
                      <span>{pet.type === "Dog" ? "🐕" : "🐱"}</span>
                    </div>
                    <div className="pet-info">
                      <h3>{pet.name}</h3>
                      <p><strong>Type:</strong> {pet.type}</p>
                      <p><strong>Breed:</strong> {pet.breed}</p>
                      <p><strong>Age:</strong> {pet.age}</p>
                      <p><strong>Last Visit:</strong> {pet.lastVisit}</p>
                    </div>
                    <div className="pet-actions">
                      <button className="btn-secondary">Edit</button>
                      <button className="btn-danger">Remove</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "bookings" && (
            <div className="tab-content">
              <div className="tab-header">
                <h2>My Bookings</h2>
                <div className="bookings-actions">
                  {lastBookingsFetch && (
                    <small className="bookings-sync">
                      Last updated: {formatDateTime(lastBookingsFetch)}
                    </small>
                  )}
                  <button 
                    className="btn-secondary"
                    onClick={() => fetchBookings()}
                    disabled={bookingsLoading}
                  >
                    {bookingsLoading ? "Refreshing..." : "Refresh"}
                  </button>
                  <button 
                    className="btn-primary"
                    onClick={() => setPage("booking")}
                  >
                    Book New Service
                  </button>
                </div>
              </div>

              {bookingsError && (
                <div className="error-message">{bookingsError}</div>
              )}

              {bookingsLoading && !bookings.length && (
                <div className="bookings-loading">Loading your bookings...</div>
              )}

              {!bookingsLoading && !bookingsError && bookings.length === 0 && (
                <div className="bookings-empty">
                  <p>You haven't booked any services yet.</p>
                  <button className="btn-primary" onClick={() => setPage("booking")}>
                    Book your first service
                  </button>
                </div>
              )}

              <div className="bookings-list">
                {bookings.map((booking) => (
                  <div key={booking._id} className="booking-card">
                    <div className="booking-info">
                      <h3>{booking.serviceName || "Pet Care Service"}</h3>
                      <p><strong>Pet:</strong> {booking.petName || "N/A"} {booking.petType ? `(${booking.petType})` : ""}</p>
                      <p><strong>Appointment:</strong> {booking.date || "TBD"} {booking.time || ""}</p>
                      <p><strong>Requested on:</strong> {formatDateTime(booking.createdAt)}</p>
                      <p><strong>Last update:</strong> {formatDateTime(booking.updatedAt)}</p>
                    </div>
                    <div className="booking-status">
                      <span className={`status-badge ${(booking.status || "pending").toLowerCase()}`}>
                        {(booking.status || "pending").toUpperCase()}
                      </span>
                      {booking.specialRequests && (
                        <small className="booking-notes">
                          Notes: {booking.specialRequests}
                        </small>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "settings" && (
            <div className="tab-content">
              <div className="tab-header">
                <h2>Account Settings</h2>
              </div>

              <div className="settings-sections">
                <div className="setting-section">
                  <h3>Password & Security</h3>
                  <button className="btn-secondary">Change Password</button>
                </div>

                <div className="setting-section">
                  <h3>Notifications</h3>
                  <div className="setting-item">
                    <label>
                      <input type="checkbox" defaultChecked />
                      Email notifications
                    </label>
                  </div>
                  <div className="setting-item">
                    <label>
                      <input type="checkbox" defaultChecked />
                      SMS notifications
                    </label>
                  </div>
                </div>

                <div className="setting-section">
                  <h3>Account Actions</h3>
                  <button 
                    className="btn-danger"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Profile;
