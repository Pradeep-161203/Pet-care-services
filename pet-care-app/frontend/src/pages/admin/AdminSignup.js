import React, { useState } from "react";
import "./AdminSignup.css";
import { apiFetch } from "../../utils/api";

function AdminSignup({ setPage, setAdmin }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, feedback: "" });

  const validatePassword = (password) => {
    const requirements = {
      length: password.length >= 8,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    const score = Object.values(requirements).filter(Boolean).length;
    let feedback = "";

    if (score === 0) feedback = "Very Weak";
    else if (score <= 2) feedback = "Weak";
    else if (score <= 3) feedback = "Fair";
    else if (score <= 4) feedback = "Good";
    else feedback = "Strong";

    return { score, feedback, requirements };
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
    
    if (name === "password") {
      const strength = validatePassword(value);
      setPasswordStrength(strength);
    }
    
    // Clear error when user starts typing
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    // Basic validation
    if (!form.name || !form.email || !form.password) {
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

    // Password confirmation
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    // Password strength validation
    if (passwordStrength.score < 4) {
      setError("Password must be very strong for admin accounts. Please include uppercase, lowercase, numbers, and special characters.");
      setLoading(false);
      return;
    }

    // Admin key validation removed

    try {
      const res = await apiFetch("/admin/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          email: form.email,
          password: form.password
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.msg || "Signup failed. Please try again.");
      } else {
        alert("Admin account created successfully! Please login.");
        setPage("admin-login");
      }
    } catch (err) {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const getStrengthClass = (score) => {
    if (score <= 2) return "strength-weak";
    if (score <= 3) return "strength-fair";
    if (score <= 4) return "strength-good";
    return "strength-strong";
  };

  return (
    <div className="admin-signup-container">
      <div className="admin-signup-card">
        <div className="admin-header">
          <h1>🔐 Create Admin Account</h1>
          <p>Set up admin access for the dashboard</p>
        </div>
        
        <form onSubmit={handleSubmit} className="admin-form">
          <div className="form-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={form.name}
              placeholder="Enter your full name"
              onChange={handleChange}
              required
              className={error && !form.name ? "error" : ""}
            />
          </div>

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
              placeholder="Create a very strong password"
              onChange={handleChange}
              required
              className={error && !form.password ? "error" : ""}
            />
            
            {form.password && (
              <div className="password-strength">
                <div className="strength-bar">
                  <div className={`strength-fill ${getStrengthClass(passwordStrength.score)}`}></div>
                </div>
                <div className="strength-text">
                  Password strength: {passwordStrength.feedback}
                </div>
                <div className="password-requirements">
                  <div className={`requirement ${passwordStrength.requirements.length ? 'valid' : 'invalid'}`}>
                    <span className="requirement-icon">{passwordStrength.requirements.length ? '✓' : '✗'}</span>
                    At least 8 characters
                  </div>
                  <div className={`requirement ${passwordStrength.requirements.uppercase ? 'valid' : 'invalid'}`}>
                    <span className="requirement-icon">{passwordStrength.requirements.uppercase ? '✓' : '✗'}</span>
                    One uppercase letter
                  </div>
                  <div className={`requirement ${passwordStrength.requirements.lowercase ? 'valid' : 'invalid'}`}>
                    <span className="requirement-icon">{passwordStrength.requirements.lowercase ? '✓' : '✗'}</span>
                    One lowercase letter
                  </div>
                  <div className={`requirement ${passwordStrength.requirements.number ? 'valid' : 'invalid'}`}>
                    <span className="requirement-icon">{passwordStrength.requirements.number ? '✓' : '✗'}</span>
                    One number
                  </div>
                  <div className={`requirement ${passwordStrength.requirements.special ? 'valid' : 'invalid'}`}>
                    <span className="requirement-icon">{passwordStrength.requirements.special ? '✓' : '✗'}</span>
                    One special character
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              name="confirmPassword"
              value={form.confirmPassword}
              placeholder="Confirm your password"
              onChange={handleChange}
              required
              className={error && form.password !== form.confirmPassword ? "error" : ""}
            />
          </div>


          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading} className="admin-signup-btn">
            {loading && <span className="loading-spinner"></span>}
            {loading ? "Creating Account..." : "Create Admin Account"}
          </button>
        </form>

        <div className="admin-footer">
          <p>Already have admin access?</p>
          <button 
            className="login-link"
            onClick={() => setPage("admin-login")}
          >
            Login Here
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

export default AdminSignup;
