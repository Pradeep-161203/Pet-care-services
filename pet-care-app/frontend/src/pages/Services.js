import React, { useEffect, useState } from "react";
import "./Services.css";
import { apiFetch, buildImageUrl } from "../utils/api";

function Services({ setPage, user }) {
  const [selectedService, setSelectedService] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await apiFetch("/services");
        const contentType = res.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          const text = await res.text();
          console.error("Services response was not JSON:", text?.slice(0, 200));
          throw new Error("Backend returned non-JSON. Is the server running on :5000?");
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.msg || "Failed to load services");
        setServices((data.services || []).map((s) => ({
          id: s._id,
          name: s.name,
          icon: "🐾",
          description: s.description,
          features: s.features || [],
          price: s.priceText,
          duration: s.durationText,
          image: s.imageUrl ? buildImageUrl(s.imageUrl) : "/images/vetinary.png"
        })));
      } catch (e) {
        setError(e.message || "Unable to load services");
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const handleBookService = (service) => {
    if (!user) {
      alert("Please login to book a service");
      setPage("login");
      return;
    }
    try {
      if (service?.name) {
        window.sessionStorage.setItem("selectedServiceName", service.name);
      }
    } catch (_) {}
    setPage("booking");
  };

  return (
    <div className="services-container">
      <div className="services-header">
        <h1>Our Pet Care Services</h1>
        <p>Professional care for your beloved pets</p>
      </div>

      {loading && <div style={{ textAlign: "center", padding: 20 }}>Loading services...</div>}
      {error && <div style={{ textAlign: "center", color: "#e74c3c", padding: 10 }}>{error}</div>}

      <div className="services-grid">
        {!loading && !error && services.length === 0 && (
          <div style={{ gridColumn: "1/-1", textAlign: "center", background: "#fff", padding: 30, borderRadius: 12, boxShadow: "0 10px 30px rgba(0,0,0,0.08)" }}>
            <h3 style={{ margin: 0, color: "#2a9d8f" }}>No services available yet</h3>
            <p style={{ color: "#666", marginTop: 8 }}>Please check back later.</p>
          </div>
        )}
        {services.map((service) => (
          <div key={service.id} className="service-card">
            <div className="service-image">
              <img src={service.image} alt={service.name} />
              <div className="service-icon">{service.icon}</div>
            </div>
            
            <div className="service-content">
              <h3>{service.name}</h3>
              <p className="service-description">{service.description}</p>
              
              <div className="service-details">
                <div className="detail-item">
                  <span className="detail-label">Price:</span>
                  <span className="detail-value">{service.price}</span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Duration:</span>
                  <span className="detail-value">{service.duration}</span>
                </div>
              </div>

              <div className="service-features">
                <h4>What's Included:</h4>
                <ul>
                  {service.features.map((feature, index) => (
                    <li key={index}>{feature}</li>
                  ))}
                </ul>
              </div>

              <div className="service-actions">
                <button 
                  className="btn-secondary"
                  onClick={() => setSelectedService(service)}
                >
                  Learn More
                </button>
                <button 
                  className="btn-primary"
                  onClick={() => handleBookService(service)}
                >
                  Book Now
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {selectedService && (
        <div className="modal-overlay" onClick={() => setSelectedService(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{selectedService.name}</h2>
              <button 
                className="close-btn"
                onClick={() => setSelectedService(null)}
              >
                ×
              </button>
            </div>
            
            <div className="modal-body">
              <div className="modal-image">
                <img src={selectedService.image} alt={selectedService.name} />
              </div>
              
              <div className="modal-details">
                <p className="modal-description">{selectedService.description}</p>
                
                <div className="modal-features">
                  <h3>Service Features:</h3>
                  <ul>
                    {selectedService.features.map((feature, index) => (
                      <li key={index}>{feature}</li>
                    ))}
                  </ul>
                </div>

                <div className="modal-pricing">
                  <div className="pricing-item">
                    <span>Price:</span>
                    <span className="price">{selectedService.price}</span>
                  </div>
                  <div className="pricing-item">
                    <span>Duration:</span>
                    <span>{selectedService.duration}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="btn-secondary"
                onClick={() => setSelectedService(null)}
              >
                Close
              </button>
              <button 
                className="btn-primary"
                onClick={() => handleBookService(selectedService)}
              >
                Book This Service
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="services-cta">
        <h2>Ready to Book a Service?</h2>
        <p>Contact us today to schedule an appointment for your pet</p>
        <div className="cta-buttons">
          <button 
            className="btn-primary"
            onClick={() => setPage("contact")}
          >
            Contact Us
          </button>
          <button 
            className="btn-secondary"
            onClick={() => setPage("booking")}
          >
            Book Online
          </button>
        </div>
      </div>
    </div>
  );
}

export default Services;
