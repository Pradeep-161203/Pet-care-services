import React, { useState } from "react";
import "./Contact.css";
import { apiFetch } from "../utils/api";

function Contact({ setPage, user }) {
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    subject: "",
    message: "",
    service: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);
  const [error, setError] = useState("");

  const services = [
    "Pet Grooming",
    "Pet Training", 
    "Veterinary Care",
    "Pet Boarding",
    "Pet Walking",
    "Pet Sitting",
    "General Inquiry"
  ];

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
    setError("");

    try {
      const response = await apiFetch("/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          subject: formData.subject,
          message: formData.message,
          service: formData.service
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.msg || "Failed to send message. Please try again.");
      } else {
        setSubmitStatus("success");
        setError("");
        setFormData({
          name: user?.name || "",
          email: user?.email || "",
          phone: user?.phone || "",
          subject: "",
          message: "",
          service: ""
        });
      }
    } catch (error) {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactInfo = [
    {
      icon: "📍",
      title: "Address",
      details: ["123 Pet Care Street", "Animal City, AC 12345", "United States"]
    },
    {
      icon: "📞",
      title: "Phone",
      details: ["+1 (555) 123-4567", "+1 (555) 987-6543", "Emergency: +1 (555) 911-PETS"]
    },
    {
      icon: "✉️",
      title: "Email",
      details: ["info@bablu-petcare.com", "support@bablu-petcare.com", "emergency@bablu-petcare.com"]
    },
    {
      icon: "🕒",
      title: "Hours",
      details: ["Mon-Fri: 8:00 AM - 6:00 PM", "Sat: 9:00 AM - 4:00 PM", "Sun: Emergency Only"]
    }
  ];

  return (
    <div className="contact-container">
      <div className="contact-header">
        <h1>Contact Us</h1>
        <p>We're here to help with all your pet care needs</p>
      </div>

      <div className="contact-content">
        <div className="contact-info">
          <h2>Get in Touch</h2>
          <p>Have questions about our services? Need to schedule an appointment? We'd love to hear from you!</p>
          
          <div className="info-cards">
            {contactInfo.map((info, index) => (
              <div key={index} className="info-card">
                <div className="info-icon">{info.icon}</div>
                <h3>{info.title}</h3>
                {info.details.map((detail, idx) => (
                  <p key={idx}>{detail}</p>
                ))}
              </div>
            ))}
          </div>

          <div className="social-links">
            <h3>Follow Us</h3>
            <div className="social-icons">
              <a href="#" className="social-link">📘 Facebook</a>
              <a href="#" className="social-link">📷 Instagram</a>
              <a href="#" className="social-link">🐦 Twitter</a>
              <a href="#" className="social-link">💼 LinkedIn</a>
            </div>
          </div>
        </div>

        <div className="contact-form-container">
          <div className="contact-form-card">
            <h2>Send us a Message</h2>
            
            {submitStatus === "success" && (
              <div className="success-message">
                ✅ Thank you for your message! We'll get back to you within 24 hours.
              </div>
            )}
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="contact-form">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    placeholder="Your full name"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="email">Email Address *</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="your.email@example.com"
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
                    placeholder="(555) 123-4567"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="service">Service Interest</label>
                  <select
                    id="service"
                    name="service"
                    value={formData.service}
                    onChange={handleChange}
                  >
                    <option value="">Select a service</option>
                    {services.map((service, index) => (
                      <option key={index} value={service}>{service}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="subject">Subject *</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  placeholder="What's this about?"
                />
              </div>

              <div className="form-group">
                <label htmlFor="message">Message *</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows="5"
                  placeholder="Tell us more about your needs..."
                />
              </div>

              <button 
                type="submit" 
                className="submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="loading-spinner"></span>
                    Sending Message...
                  </>
                ) : (
                  "Send Message"
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="map-section">
        <h2>Find Us</h2>
        <div className="map-placeholder">
          <div className="map-content">
            <h3>📍 Our Location</h3>
            <p>123 Pet Care Street, Animal City, AC 12345</p>
            <p>We're located in the heart of the city, easily accessible by car or public transport.</p>
            <button className="btn-primary" onClick={() => window.open('https://maps.google.com', '_blank')}>
              Open in Maps
            </button>
          </div>
        </div>
      </div>

      <div className="faq-section">
        <h2>Frequently Asked Questions</h2>
        <div className="faq-grid">
          <div className="faq-item">
            <h3>How do I book a service?</h3>
            <p>You can book a service by calling us, using our online booking system, or visiting our contact form above.</p>
          </div>
          <div className="faq-item">
            <h3>What are your operating hours?</h3>
            <p>We're open Monday-Friday 8 AM-6 PM, Saturday 9 AM-4 PM, and Sunday for emergencies only.</p>
          </div>
          <div className="faq-item">
            <h3>Do you offer emergency services?</h3>
            <p>Yes, we provide 24/7 emergency veterinary care. Call our emergency line for immediate assistance.</p>
          </div>
          <div className="faq-item">
            <h3>What payment methods do you accept?</h3>
            <p>We accept cash, credit cards, debit cards, and most pet insurance plans.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Contact;
