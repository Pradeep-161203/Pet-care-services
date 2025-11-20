import React, { useState, useEffect } from "react";
import "./AdminDashboard.css";
import { apiFetch, buildImageUrl } from "../../utils/api";

function AdminDashboard({ setPage, admin, setAdmin }) {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [activities, setActivities] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [myServices, setMyServices] = useState([]);
  const [allAdmins, setAllAdmins] = useState([]);
  const [adminsError, setAdminsError] = useState("");

  useEffect(() => {
    fetchDashboardData();
  }, []);

  useEffect(() => {
    if (admin) {
      console.log("Admin object:", admin);
    }
  }, [admin]);

  useEffect(() => {
    if (allAdmins.length > 0) {
      console.log("All admins loaded:", allAdmins.map(a => ({ id: a._id || a.id, name: a.name })));
    }
  }, [allAdmins]);

  const fetchAdmins = async () => {
    try {
      setAdminsError("");
      const apiUrl = "/admin/admins";
      console.log("🔄 Fetching admins from:", apiUrl);
      console.log("Full API base URL:", process.env.REACT_APP_API_BASE_URL || "http://localhost:5000");
      const adminsRes = await apiFetch(apiUrl);
      console.log("Admins API response status:", adminsRes.status);
      
      if (!adminsRes.ok) {
        const errorText = await adminsRes.text();
        console.error("Admins API error response:", errorText);
        setAdminsError(errorMsg);
        throw new Error(errorMsg);
      }
      
      const contentType = adminsRes.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        const text = await adminsRes.text();
        console.error("Admins API returned non-JSON:", text);
        const errorMsg = "Admins API returned non-JSON response: " + text.substring(0, 100);
        setAdminsError(errorMsg);
        throw new Error(errorMsg);
      }
      
      const adminsData = await adminsRes.json();
      console.log("Admins API response data:", adminsData);
      
      if (adminsData.admins && Array.isArray(adminsData.admins)) {
        setAllAdmins(adminsData.admins);
        setAdminsError("");
        console.log(`✅ Loaded ${adminsData.admins.length} admins for assignment:`, adminsData.admins.map(a => a.name));
        return adminsData.admins;
      } else {
        console.warn("⚠️ Admins data is not an array:", adminsData);
        const errorMsg = "Admins data format is incorrect. Expected array but got: " + typeof adminsData.admins;
        setAdminsError(errorMsg);
        setAllAdmins([]);
        return [];
      }
    } catch (adminError) {
      console.error("❌ Error fetching admins:", adminError);
      console.error("Error details:", adminError.message, adminError.stack);
      const errorMsg = adminError.message || "Unknown error occurred while fetching admins";
      setAdminsError(errorMsg);
      setAllAdmins([]);
      return [];
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch dashboard stats
      const statsRes = await apiFetch("/admin/dashboard");
      const statsData = await statsRes.json();
      setStats(statsData.stats);

      // Fetch users
      const usersRes = await apiFetch("/admin/users");
      const usersData = await usersRes.json();
      setUsers(usersData.users);

      // Fetch contacts
      const contactsRes = await apiFetch("/admin/contacts");
      const contactsData = await contactsRes.json();
      setContacts(contactsData.contacts || []);

      // Fetch activities
      const activitiesRes = await apiFetch("/admin/activities");
      const activitiesData = await activitiesRes.json();
      setActivities(activitiesData.activities);

      // Fetch bookings
      const bookingsRes = await apiFetch("/admin/bookings");
      const bookingsData = await bookingsRes.json();
      setBookings(bookingsData.bookings || []);

      // Fetch admin services
      if (admin?.id) {
        const myRes = await apiFetch(`/admin/services?adminId=${admin.id}`);
        const myData = await myRes.json();
        setMyServices(myData.services || []);
      }

      // Fetch all admins for assignment dropdown
      await fetchAdmins();

    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setAdmin(null);
    setPage("admin-login");
  };

  const updateContactStatus = async (contactId, status, adminNotes) => {
    try {
      const res = await apiFetch(`/admin/contacts/${contactId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, adminNotes }),
      });

      if (res.ok) {
        // Update local state
        setContacts(prev => prev.map(contact => 
          contact._id === contactId 
            ? { ...contact, status, adminNotes, updatedAt: new Date() }
            : contact
        ));
      }
    } catch (error) {
      console.error("Error updating contact:", error);
    }
  };

  const deleteContact = async (contactId) => {
    if (!window.confirm("Are you sure you want to delete this contact?")) return;

    try {
      const res = await apiFetch(`/admin/contacts/${contactId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setContacts(prev => prev.filter(contact => contact._id !== contactId));
      }
    } catch (error) {
      console.error("Error deleting contact:", error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'new': return '#e74c3c';
      case 'read': return '#f39c12';
      case 'replied': return '#27ae60';
      case 'closed': return '#95a5a6';
      default: return '#7f8c8d';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="admin-dashboard-container">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard-container">
      <div className="admin-sidebar">
        <div className="admin-header">
          <h2>🔐 Admin Panel</h2>
          <p>Welcome, {admin.name}</p>
        </div>

        <nav className="admin-nav">
          <button 
            className={`nav-item ${activeTab === "dashboard" ? "active" : ""}`}
            onClick={() => setActiveTab("dashboard")}
          >
            📊 Dashboard
          </button>
          <button 
            className={`nav-item ${activeTab === "users" ? "active" : ""}`}
            onClick={() => setActiveTab("users")}
          >
            👥 Users ({stats.totalUsers || 0})
          </button>
          <button 
            className={`nav-item ${activeTab === "activities" ? "active" : ""}`}
            onClick={() => setActiveTab("activities")}
          >
            📈 Activities
          </button>
          <button 
            className={`nav-item ${activeTab === "contacts" ? "active" : ""}`}
            onClick={() => setActiveTab("contacts")}
          >
            📧 Contacts ({stats.totalContacts || 0})
          </button>
          <button 
            className={`nav-item ${activeTab === "add-service" ? "active" : ""}`}
            onClick={() => setActiveTab("add-service")}
          >
            ➕ Add Service
          </button>
          <button 
            className={`nav-item ${activeTab === "activities" ? "active" : ""}`}
            onClick={() => setActiveTab("activities")}
          >
            📈 Activities
          </button>
          <button 
            className={`nav-item ${activeTab === "bookings" ? "active" : ""}`}
            onClick={() => setActiveTab("bookings")}
          >
            🧾 Bookings
          </button>
          <button 
            className={`nav-item ${activeTab === "my-services" ? "active" : ""}`}
            onClick={() => setActiveTab("my-services")}
          >
            🗂️ My Services
          </button>
        </nav>

        <div className="admin-footer">
          <button className="logout-btn" onClick={handleLogout}>
            🚪 Logout
          </button>
        </div>
      </div>

      <div className="admin-main">
        {activeTab === "dashboard" && (
          <div className="dashboard-content">
            <h1>Dashboard Overview</h1>
            
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon">👥</div>
                <div className="stat-info">
                  <h3>{stats.totalUsers || 0}</h3>
                  <p>Total Users</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📧</div>
                <div className="stat-info">
                  <h3>{stats.totalContacts || 0}</h3>
                  <p>Total Contacts</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🛠️</div>
                <div className="stat-info">
                  <h3>{stats.totalServices || 0}</h3>
                  <p>Total Services</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🧾</div>
                <div className="stat-info">
                  <h3>{stats.totalBookings || 0}</h3>
                  <p>Total Bookings</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">🆕</div>
                <div className="stat-info">
                  <h3>{stats.newContacts || 0}</h3>
                  <p>New Contacts</p>
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-icon">📈</div>
                <div className="stat-info">
                  <h3>{activities.length}</h3>
                  <p>Recent Activities</p>
                </div>
              </div>
            </div>

            <div className="recent-activities">
              <h2>Recent User Activities</h2>
              <div className="activities-list">
                {activities.slice(0, 10).map((activity, index) => (
                  <div key={index} className="activity-item">
                    <div className="activity-icon">
                      {activity.action === 'login' ? '🔑' : 
                       activity.action === 'signup' ? '👤' : 
                       activity.action === 'logout' ? '🚪' : '📝'}
                    </div>
                    <div className="activity-info">
                      <p><strong>{activity.userName}</strong> {activity.action}</p>
                      <small>{formatDate(activity.timestamp)}</small>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "users" && (
          <div className="users-content">
            <h1>User Management</h1>
            <div className="users-table">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Pet Name</th>
                    <th>Pet Type</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td>{user.name}</td>
                      <td>{user.email}</td>
                      <td>{user.phone || 'N/A'}</td>
                      <td>{user.petName || 'N/A'}</td>
                      <td>{user.petType || 'N/A'}</td>
                      <td>{formatDate(user.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "contacts" && (
          <div className="contacts-content">
            <h1>Contact Management</h1>
            <div className="contacts-list">
              {contacts.map((contact) => (
                <div key={contact._id} className="contact-card">
                  <div className="contact-header">
                    <h3>{contact.subject}</h3>
                    <div className="contact-meta">
                      <span 
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(contact.status) }}
                      >
                        {contact.status.toUpperCase()}
                      </span>
                      <span className="contact-date">{formatDate(contact.createdAt)}</span>
                    </div>
                  </div>
                  
                  <div className="contact-info">
                    <p><strong>From:</strong> {contact.name} ({contact.email})</p>
                    {contact.phone && <p><strong>Phone:</strong> {contact.phone}</p>}
                    {contact.service && <p><strong>Service:</strong> {contact.service}</p>}
                  </div>
                  
                  <div className="contact-message">
                    <p><strong>Message:</strong></p>
                    <p>{contact.message}</p>
                  </div>

                  {contact.adminNotes && (
                    <div className="admin-notes">
                      <p><strong>Admin Notes:</strong></p>
                      <p>{contact.adminNotes}</p>
                    </div>
                  )}

                  <div className="contact-actions">
                    <select 
                      value={contact.status}
                      onChange={(e) => updateContactStatus(contact._id, e.target.value, contact.adminNotes)}
                      className="status-select"
                    >
                      <option value="new">New</option>
                      <option value="read">Read</option>
                      <option value="replied">Replied</option>
                      <option value="closed">Closed</option>
                    </select>
                    
                    <button 
                      className="notes-btn"
                      onClick={() => {
                        const notes = prompt("Add admin notes:", contact.adminNotes || "");
                        if (notes !== null) {
                          updateContactStatus(contact._id, contact.status, notes);
                        }
                      }}
                    >
                      Add Notes
                    </button>
                    
                    <button 
                      className="delete-btn"
                      onClick={() => deleteContact(contact._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "activities" && (
          <div className="activities-content">
            <h1>User Activities</h1>
            <div className="activities-table">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Action</th>
                    <th>Details</th>
                    <th>IP Address</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {activities.map((activity, index) => (
                    <tr key={index}>
                      <td>
                        <div>
                          <strong>{activity.userName}</strong>
                          <br />
                          <small>{activity.userEmail}</small>
                        </div>
                      </td>
                      <td>
                        <span className={`action-badge ${activity.action}`}>
                          {activity.action.toUpperCase()}
                        </span>
                      </td>
                      <td>{activity.details || 'N/A'}</td>
                      <td>{activity.ipAddress || 'N/A'}</td>
                      <td>{formatDate(activity.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "bookings" && (
          <div className="contacts-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h1 style={{ margin: 0 }}>Bookings</h1>
              <button
                onClick={async () => {
                  console.log("Manual refresh of admins triggered");
                  await fetchAdmins();
                }}
                style={{
                  padding: '8px 16px',
                  background: '#2a9d8f',
                  color: 'white',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.9rem'
                }}
              >
                🔄 Refresh Admins
              </button>
            </div>
            {allAdmins.length > 0 && (
              <p style={{ color: '#666', marginBottom: '15px', fontSize: '0.9rem' }}>
                ✅ {allAdmins.length} admin{allAdmins.length !== 1 ? 's' : ''} available for assignment
              </p>
            )}
            {allAdmins.length === 0 && !loading && (
              <div style={{ 
                background: '#fff3cd', 
                border: '1px solid #ffc107', 
                borderRadius: '8px', 
                padding: '15px', 
                marginBottom: '15px' 
              }}>

                {adminsError && (
                  <p style={{ color: '#e74c3c', margin: '0 0 10px 0', fontSize: '0.85rem', fontFamily: 'monospace' }}>
                    Error: {adminsError}
                  </p>
                )}
              </div>
            )}
            <div className="activities-table">
              <table>
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Service</th>
                    <th>Pet</th>
                    <th>Date/Time</th>
                    <th>Status</th>
                    <th>Assigned Admin</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b._id}>
                      <td>
                        <div>
                          <strong>{b.userName || 'N/A'}</strong>
                          <br />
                          <small>{b.userEmail || ''}</small>
                          <br />
                          <small>{b.contactPhone || ''}</small>
                        </div>
                      </td>
                      <td>{b.serviceName || b.serviceId}</td>
                      <td>
                        <div>
                          {b.petName} ({b.petType})
                          <br />
                          <small>{b.petBreed || ''}</small>
                        </div>
                      </td>
                      <td>{b.date} {b.time}</td>
                      <td>
                        <span className={`status-badge ${b.status}`}>{b.status}</span>
                      </td>
                      <td>
                        {b.assignedAdminName ? (
                          <div>
                            <span style={{ color: '#2a9d8f', fontWeight: 600 }}>{b.assignedAdminName}</span>
                            {(String(b.assignedAdminId) === String(admin?.id)) && (
                              <small style={{ display: 'block', color: '#27ae60', fontSize: '0.8rem' }}>✓ You</small>
                            )}
                          </div>
                        ) : (
                          <span style={{ color: '#999', fontStyle: 'italic' }}>Not assigned</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '200px' }}>
                          <select
                            className="status-select"
                            value={b.status}
                            onChange={async (e) => {
                              const status = e.target.value;
                              const res = await apiFetch(`/admin/bookings/${b._id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ 
                                  status,
                                  adminId: b.assignedAdminId || admin?.id,
                                  adminName: b.assignedAdminName || admin?.name
                                })
                              });
                              if (res.ok) {
                                const data = await res.json();
                                setBookings(prev => prev.map(x => x._id === b._id ? { ...x, ...data.booking } : x));
                              } else {
                                const errorData = await res.json().catch(() => ({ msg: "Failed to update" }));
                                alert("Error: " + (errorData.msg || "Failed to update booking"));
                              }
                            }}
                            style={{ marginBottom: '8px' }}
                          >
                            <option value="pending">pending</option>
                            <option value="confirmed">confirmed</option>
                            <option value="cancelled">cancelled</option>
                            <option value="completed">completed</option>
                          </select>
                          <select
                            className="admin-select"
                            value={b.assignedAdminId ? String(b.assignedAdminId) : ""}
                            onChange={async (e) => {
                              const selectedAdminId = e.target.value;
                              if (!selectedAdminId) {
                                // Unassign
                                const res = await apiFetch(`/admin/bookings/${b._id}`, {
                                  method: 'PUT',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({ 
                                    status: b.status,
                                    adminId: null,
                                    adminName: null
                                  })
                                });
                                if (res.ok) {
                                  const data = await res.json();
                                  setBookings(prev => prev.map(x => x._id === b._id ? { ...x, ...data.booking } : x));
                                }
                                return;
                              }
                              const selectedAdmin = allAdmins.find(a => String(a._id || a.id) === selectedAdminId);
                              if (!selectedAdmin) {
                                alert("Selected admin not found");
                                return;
                              }
                              const res = await apiFetch(`/admin/bookings/${b._id}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ 
                                  status: b.status,
                                  adminId: selectedAdmin._id || selectedAdmin.id,
                                  adminName: selectedAdmin.name
                                })
                              });
                              if (res.ok) {
                                const data = await res.json();
                                setBookings(prev => prev.map(x => x._id === b._id ? { ...x, ...data.booking } : x));
                              } else {
                                const errorData = await res.json().catch(() => ({ msg: "Failed to assign" }));
                                alert("Error: " + (errorData.msg || "Failed to assign booking"));
                              }
                            }}
                            style={{
                              padding: '6px 12px',
                              fontSize: '0.9rem',
                              border: '2px solid #e1e5e9',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              background: 'white'
                            }}
                          >
                            <option value="">-- Select Admin --</option>
                            {allAdmins.length === 0 ? (
                              <option value="" disabled>Loading admins...</option>
                            ) : (
                              allAdmins.map((adm) => {
                                const admId = String(adm._id || adm.id);
                                return (
                                  <option 
                                    key={admId} 
                                    value={admId}
                                  >
                                    {adm.name} {admId === String(admin?.id) ? '(You)' : ''}
                                  </option>
                                );
                              })
                            )}
                          </select>
                          {allAdmins.length === 0 && (
                            <small style={{ color: '#999', fontSize: '0.8rem', marginTop: '4px' }}>
                              No admins available
                            </small>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === "add-service" && (
          <div className="contacts-content">
            <h1>Add New Service</h1>
            <AddServiceForm admin={admin} onSuccess={async () => {
              // refresh counts and my services then go to "My Services"
              await fetchDashboardData();
              setActiveTab("my-services");
            }} />
          </div>
        )}

        {activeTab === "my-services" && (
          <div className="contacts-content">
            <h1>My Services</h1>
            <div className="contacts-list">
              {myServices.map((svc) => (
                <div key={svc._id} className="contact-card">
                  <div className="contact-header">
                    <h3>{svc.name}</h3>
                    <div className="contact-meta">
                      <span className="contact-date">{new Date(svc.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="contact-info">
                    {svc.imageUrl && <img src={buildImageUrl(svc.imageUrl)} alt={svc.name} style={{ maxWidth: 200, borderRadius: 8 }} />}
                    <p style={{ marginTop: 10 }}>{svc.description}</p>
                    {svc.priceText && <p><strong>Price:</strong> {svc.priceText}</p>}
                    {svc.durationText && <p><strong>Duration:</strong> {svc.durationText}</p>}
                    {!!(svc.features||[]).length && (
                      <ul>
                        {(svc.features||[]).map((f, i) => <li key={i}>{f}</li>)}
                      </ul>
                    )}
                  </div>
                  <div className="contact-actions">
                    <button 
                      className="notes-btn"
                      onClick={async () => {
                        const name = prompt("Service name", svc.name) ?? svc.name;
                        const description = prompt("Description", svc.description) ?? svc.description;
                        const priceText = prompt("Price", svc.priceText || "") ?? svc.priceText;
                        const durationText = prompt("Duration", svc.durationText || "") ?? svc.durationText;
                        const features = prompt("Features (one per line)", (svc.features||[]).join("\n")) ?? (svc.features||[]).join("\n");
                        const res = await apiFetch(`/admin/services/${svc._id}`, {
                          method: "PUT",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ name, description, priceText, durationText, features })
                        });
                        if (res.ok) {
                          const updated = await res.json();
                          setMyServices(prev => prev.map(s => s._id === svc._id ? updated.service : s));
                          alert("Service updated");
                        }
                      }}
                    >
                      Edit
                    </button>
                    <button 
                      className="delete-btn"
                      onClick={async () => {
                        if (!confirm("Delete this service?")) return;
                        const res = await apiFetch(`/admin/services/${svc._id}`, { method: "DELETE" });
                        if (res.ok) {
                          setMyServices(prev => prev.filter(s => s._id !== svc._id));
                          alert("Deleted");
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
              {myServices.length === 0 && (
                <div className="contact-card">No services yet. Add one in "Add Service".</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AddServiceForm({ admin, onSuccess }) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    features: "",
    priceText: "",
    durationText: "",
    imageUrl: "",
    imageFile: null
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
    if (success) setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      let res;
      if (form.imageFile) {
        const data = new FormData();
        data.append("name", form.name);
        data.append("description", form.description);
        data.append("category", form.category);
        data.append("features", form.features);
        data.append("priceText", form.priceText);
        data.append("durationText", form.durationText);
        data.append("adminId", admin?.id || "");
        data.append("image", form.imageFile);
        res = await apiFetch("/admin/services/upload", {
          method: "POST",
          body: data
        });
      } else {
        res = await apiFetch("/admin/services", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name,
            description: form.description,
            category: form.category,
            features: form.features
              .split("\n")
              .map((s) => s.trim())
              .filter(Boolean),
            priceText: form.priceText,
            durationText: form.durationText,
            imageUrl: form.imageUrl,
            adminId: admin?.id
          })
        });
      }

      const ct = res.headers.get("content-type") || "";
      if (!ct.includes("application/json")) {
        const txt = await res.text();
        throw new Error("Backend returned non-JSON (is backend on :5000?)\n" + txt.slice(0,200));
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || "Failed to create service");

      setSuccess("Service created successfully");
      setForm({ name: "", description: "", category: "", features: "", priceText: "", durationText: "", imageUrl: "", imageFile: null });
      if (onSuccess) onSuccess();
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="contacts-list" style={{ maxWidth: 700 }}>
      {error && <div className="admin-notes" style={{ background: "#f8d7da", color: "#721c24", borderLeftColor: "#dc3545" }}>{error}</div>}
      {success && <div className="admin-notes" style={{ background: "#d4edda", color: "#155724", borderLeftColor: "#28a745" }}>{success}</div>}

      <div className="info-card">
        <h3>Basic Info</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 12 }}>
          <input name="name" placeholder="Service name *" value={form.name} onChange={handleChange} required />
          <textarea name="description" placeholder="Description *" value={form.description} onChange={handleChange} rows={4} required />
          <input name="category" placeholder="Category (e.g., Grooming, Training)" value={form.category} onChange={handleChange} />
        </div>
      </div>

      <div className="info-card">
        <h3>Details</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <input name="priceText" placeholder="Price (e.g., Starting from ₹999)" value={form.priceText} onChange={handleChange} />
          <input name="durationText" placeholder="Duration (e.g., 45-60 minutes)" value={form.durationText} onChange={handleChange} />
        </div>
        <textarea name="features" placeholder={"Features (one per line)"} value={form.features} onChange={handleChange} rows={6} style={{ marginTop: 12 }} />
      </div>

      <div className="info-card">
        <h3>Image</h3>
        <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 10 }}>
          <input name="imageUrl" placeholder="Or paste Image URL (optional)" value={form.imageUrl} onChange={handleChange} />
          <input type="file" accept=".jpg,.jpeg,.png" onChange={(e) => setForm(prev => ({ ...prev, imageFile: e.target.files?.[0] || null }))} />
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) setForm(prev=>({ ...prev, imageFile: f })); }}
            style={{ border: "2px dashed #e1e5e9", padding: 20, borderRadius: 8, textAlign: "center", color: "#666" }}
          >
            Drag & drop image here (JPG/PNG), or use the file picker above
          </div>
          {(form.imageFile || form.imageUrl) && (
            <div style={{ marginTop: 12 }}>
              <img src={form.imageFile ? URL.createObjectURL(form.imageFile) : form.imageUrl} alt="preview" style={{ maxWidth: "100%", borderRadius: 8 }} />
            </div>
          )}
        </div>
      </div>

      <button type="submit" className="logout-btn" disabled={loading}>
        {loading ? "Saving..." : "Save Service"}
      </button>
    </form>
  );
}

export default AdminDashboard;
