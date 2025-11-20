import React, { useState } from "react";
import "./AdminLogin.css";
import { apiFetch } from "../../utils/api";

function AdminLogin({ setPage, setAdmin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    // Clear error when user starts typing
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Basic validation
    if (!form.email || !form.password) {
      setError("Please fill in all fields");
      setLoading(false);
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email)) {
      setError("Please enter a valid email address");
      setLoading(false);
      return;
    }

    try {
      const res = await apiFetch("/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.msg || "Login failed. Please check your credentials.");
      } else {
        setAdmin(data.admin);
        setPage("admin-dashboard");
      }
    } catch (err) {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-card">
        <div className="admin-header">
          <h1>🔐 Admin Login</h1>
          <p>Access the admin dashboard</p>
        </div>
        
        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-group">
            <label htmlFor="email">Admin Email</label>
            <input
              type="email"
              id="email"
              name="email"
              value={form.email}
              placeholder="admin@example.com"
              onChange={handleChange}
              required
              className={error && !form.email ? "error" : ""}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={form.password}
              placeholder="Enter admin password"
              onChange={handleChange}
              required
              className={error && !form.password ? "error" : ""}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading} className="admin-login-btn">
            {loading && <span className="loading-spinner"></span>}
            {loading ? "Signing In..." : "Sign In as Admin"}
          </button>
        </form>

        <div className="admin-footer">
          <p>Don't have admin access?</p>
          <button 
            className="signup-link"
            onClick={() => setPage("admin-signup")}
          >
            Create Admin Account
          </button>
        </div>

        <div className="back-to-site">
          <button 
            className="back-btn"
            onClick={() => setPage("home")}
          >
            ← Back to Main Site
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;
