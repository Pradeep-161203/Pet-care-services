import React, { useEffect, useState } from "react";
import "./Booking.css";
import { apiFetch } from "../utils/api";

function Booking({ setPage, user }) {
  const [bookingData, setBookingData] = useState({
    service: "",
    petName: "",
    petType: "",
    petAge: "",
    petBreed: "",
    date: "",
    time: "",
    duration: "",
    specialRequests: "",
    contactPhone: user?.phone || "",
    contactEmail: user?.email || ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState(null);

  const [services, setServices] = useState([]);

  const timeSlots = [
    "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
    "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM",
    "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:00 PM", "5:30 PM"
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBookingData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await apiFetch("/services");
        const data = await res.json();
        const list = (data.services || []).map(s => ({
          id: s._id,
          name: s.name,
          duration: s.durationText,
          price: s.priceText
        }));
        setServices(list);

        // Prefill selected service from session storage
        const selectedName = window.sessionStorage.getItem("selectedServiceName");
        if (selectedName) {
          const match = list.find(x => x.name === selectedName);
          if (match) {
            setBookingData(prev => ({ ...prev, service: match.id }));
          }
          window.sessionStorage.removeItem("selectedServiceName");
        }
      } catch (_) {}
    };
    fetchServices();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user) {
      alert("Please login to book a service");
      setPage("login");
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    try {
      const payload = {
        userId: user?.id,
        userName: user?.name,
        userEmail: user?.email,
        contactPhone: bookingData.contactPhone,
        serviceId: bookingData.service,
        serviceName: selectedService?.name,
        petName: bookingData.petName,
        petType: bookingData.petType,
        petAge: bookingData.petAge,
        petBreed: bookingData.petBreed,
        date: bookingData.date,
        time: bookingData.time,
        specialRequests: bookingData.specialRequests
      };
      const res = await apiFetch("/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || "Booking failed");
      setSubmitStatus("success");
      setBookingData({
        service: "",
        petName: "",
        petType: "",
        petAge: "",
        petBreed: "",
        date: "",
        time: "",
        duration: "",
        specialRequests: "",
        contactPhone: user?.phone || "",
        contactEmail: user?.email || ""
      });
    } catch (err) {
      alert(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedService = services.find(s => s.id === bookingData.service);

  return (
    <div className="booking-container">
      <div className="booking-header">
        <h1>Book a Service</h1>
        <p>Schedule an appointment for your beloved pet</p>
      </div>

      <div className="booking-content">
        <div className="booking-form-container">
          <div className="booking-form-card">
            {!user && (
              <div className="login-prompt">
                <h3>Please Login to Book</h3>
                <p>You need to be logged in to book a service.</p>
                <button 
                  className="btn-primary"
                  onClick={() => setPage("login")}
                >
                  Login Now
                </button>
              </div>
            )}

            {user && (
              <>
                <h2>Service Booking Form</h2>
                
                {submitStatus === "success" && (
                  <div className="success-message">
                    ✅ Booking submitted successfully! We'll contact you within 24 hours to confirm your appointment.
                  </div>
                )}

                <form onSubmit={handleSubmit} className="booking-form">
                  <div className="form-section">
                    <h3>Service Selection</h3>
                    <div className="form-group">
                      <label htmlFor="service">Service Type *</label>
                      <select
                        id="service"
                        name="service"
                        value={bookingData.service}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Select a service</option>
                        {services.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.name} {service.price ? `- ${service.price}` : ""}
                          </option>
                        ))}
                      </select>
                    </div>

                    {selectedService && (
                      <div className="service-info">
                        <h4>Selected Service: {selectedService.name}</h4>
                        {selectedService.duration && <p><strong>Duration:</strong> {selectedService.duration}</p>}
                        {selectedService.price && <p><strong>Price:</strong> {selectedService.price}</p>}
                      </div>
                    )}
                  </div>

                  <div className="form-section">
                    <h3>Pet Information</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="petName">Pet Name *</label>
                        <input
                          type="text"
                          id="petName"
                          name="petName"
                          value={bookingData.petName}
                          onChange={handleChange}
                          required
                          placeholder="Your pet's name"
                        />
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="petType">Pet Type *</label>
                        <select
                          id="petType"
                          name="petType"
                          value={bookingData.petType}
                          onChange={handleChange}
                          required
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

                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="petAge">Pet Age</label>
                        <input
                          type="text"
                          id="petAge"
                          name="petAge"
                          value={bookingData.petAge}
                          onChange={handleChange}
                          placeholder="e.g., 2 years, 6 months"
                        />
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="petBreed">Pet Breed</label>
                        <input
                          type="text"
                          id="petBreed"
                          name="petBreed"
                          value={bookingData.petBreed}
                          onChange={handleChange}
                          placeholder="e.g., Golden Retriever"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-section">
                    <h3>Appointment Details</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="date">Preferred Date *</label>
                        <input
                          type="date"
                          id="date"
                          name="date"
                          value={bookingData.date}
                          onChange={handleChange}
                          required
                          min={new Date().toISOString().split('T')[0]}
                        />
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="time">Preferred Time *</label>
                        <select
                          id="time"
                          name="time"
                          value={bookingData.time}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select time</option>
                          {timeSlots.map((time) => (
                            <option key={time} value={time}>{time}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="form-section">
                    <h3>Contact Information</h3>
                    <div className="form-row">
                      <div className="form-group">
                        <label htmlFor="contactPhone">Phone Number *</label>
                        <input
                          type="tel"
                          id="contactPhone"
                          name="contactPhone"
                          value={bookingData.contactPhone}
                          onChange={handleChange}
                          required
                          placeholder="+91 9876543210"
                        />
                      </div>
                      
                      <div className="form-group">
                        <label htmlFor="contactEmail">Email Address *</label>
                        <input
                          type="email"
                          id="contactEmail"
                          name="contactEmail"
                          value={bookingData.contactEmail}
                          onChange={handleChange}
                          required
                          placeholder="your.email@example.com"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="form-section">
                    <h3>Special Requests</h3>
                    <div className="form-group">
                      <label htmlFor="specialRequests">Additional Information</label>
                      <textarea
                        id="specialRequests"
                        name="specialRequests"
                        value={bookingData.specialRequests}
                        onChange={handleChange}
                        rows="4"
                        placeholder="Any special requirements, medical conditions, or preferences for your pet..."
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="submit-btn"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="loading-spinner"></span>
                        Submitting Booking...
                      </>
                    ) : (
                      "Submit Booking Request"
                    )}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>

        <div className="booking-info">
          <div className="info-card">
            <h3>Booking Information</h3>
            <ul>
              <li>📅 Appointments are subject to availability</li>
              <li>⏰ We'll confirm your booking within 24 hours</li>
              <li>💰 Payment is due at the time of service</li>
              <li>🔄 Cancellations must be made 24 hours in advance</li>
              <li>📞 We'll contact you to confirm all details</li>
            </ul>
          </div>

          <div className="info-card">
            <h3>Contact Us</h3>
            <p>Need help with your booking?</p>
            <div className="contact-info">
              <p>📞 (555) 123-4567</p>
              <p>✉️ bookings@bablu-petcare.com</p>
              <p>🕒 Mon-Fri: 8AM-6PM</p>
            </div>
            <button 
              className="btn-secondary"
              onClick={() => setPage("contact")}
            >
              Contact Us
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Booking;
