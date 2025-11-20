import React, { useState } from "react";
import "./Signup.css";
import { apiFetch } from "../utils/api";

function Signup({ setPage, setUser }) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    address: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState({ score: 0, feedback: "" });
  const [showPassword, setShowPassword] = useState(false);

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
    if (!form.fullName || !form.email || !form.password) {
      setError("Please fill in all required fields");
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

    // Password strength validation
    if (passwordStrength.score < 3) {
      setError("Password is too weak. Please include uppercase, lowercase, numbers, and special characters.");
      setLoading(false);
      return;
    }

    try {
      const response = await apiFetch("/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.fullName,
          email: form.email,
          password: form.password,
          phone: form.phone,
          address: form.address
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.msg || "Signup failed. Please try again.");
      } else {
        alert(data.msg || "Account created successfully! Please login.");
        setPage("login");
      }
    } catch (error) {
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
    <div className="signup-container">
      <div className="signup-card">
        <h2>Create an Account</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="fullName">Full Name *</label>
            <input
              type="text"
              id="fullName"
              name="fullName"
              value={form.fullName}
              placeholder="Enter your full name"
              onChange={handleChange}
              required
              className={error && !form.fullName ? "error" : ""}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              type="email"
              id="email"
              name="email"
              value={form.email}
              placeholder="Enter your email"
              onChange={handleChange}
              required
              className={error && !form.email ? "error" : ""}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={form.password}
                placeholder="Create a strong password"
                onChange={handleChange}
                required
                className={error && !form.password ? "error" : ""}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "12px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  fontSize: "18px",
                  color: "#666",
                  padding: "0",
                  width: "auto",
                  height: "auto"
                }}
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>
            
            {form.password && (
              <div className="password-strength">
                <div className="strength-bar">
                  <div className={`strength-fill ${getStrengthClass(passwordStrength.score)}`}></div>
                </div>
                <div style={{ marginTop: "4px", fontSize: "12px", color: "#666" }}>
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
            <label htmlFor="phone">Phone Number</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={form.phone}
              placeholder="Indian phone (e.g., +91 9876543210)"
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="address">Address</label>
            <input
              type="text"
              id="address"
              name="address"
              value={form.address}
              placeholder="Enter your address"
              onChange={handleChange}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" disabled={loading}>
            {loading && <span className="loading-spinner"></span>}
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>
        <div className="signup-footer">
          Already have an account?{" "}
          <a href="#" onClick={(e) => { e.preventDefault(); setPage("login"); }}>
            Login here
          </a>
        </div>
      </div>
    </div>
  );
}

export default Signup;
