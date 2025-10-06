import React, { useState } from "react";
import "./Profile.css";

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

  const mockBookings = [
    {
      id: 1,
      service: "Pet Grooming",
      date: "2024-01-15",
      time: "10:00 AM",
      status: "Confirmed",
      pet: "Buddy"
    },
    {
      id: 2,
      service: "Veterinary Checkup",
      date: "2024-01-20",
      time: "2:30 PM",
      status: "Pending",
      pet: "Buddy"
    },
    {
      id: 3,
      service: "Pet Training",
      date: "2024-01-25",
      time: "11:00 AM",
      status: "Completed",
      pet: "Buddy"
    }
  ];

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
                <button 
                  className="btn-primary"
                  onClick={() => setPage("booking")}
                >
                  Book New Service
                </button>
              </div>

              <div className="bookings-list">
                {mockBookings.map((booking) => (
                  <div key={booking.id} className="booking-card">
                    <div className="booking-info">
                      <h3>{booking.service}</h3>
                      <p><strong>Pet:</strong> {booking.pet}</p>
                      <p><strong>Date:</strong> {booking.date}</p>
                      <p><strong>Time:</strong> {booking.time}</p>
                    </div>
                    <div className="booking-status">
                      <span className={`status-badge ${booking.status.toLowerCase()}`}>
                        {booking.status}
                      </span>
                      <button className="btn-secondary">View Details</button>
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
