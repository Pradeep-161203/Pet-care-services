import React from "react";
import "./About.css";

const storyImage = "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=900&q=80";
const teamImages = [
  "https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1508672019048-805c876b67e2?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80"
];

const handleImageError = (event) => {
  if (event?.target) {
    event.target.src = "/images/vetinary.png";
  }
};

function About({ setPage }) {
  const teamMembers = [
    {
      name: "Dr. Sarah Johnson",
      role: "Chief Veterinarian",
      image: teamImages[0],
      bio: "15+ years of experience in veterinary medicine with specialization in small animal care.",
      credentials: "DVM, PhD in Animal Behavior"
    },
    {
      name: "Mike Rodriguez",
      role: "Head Groomer",
      image: teamImages[1],
      bio: "Professional groomer with 10+ years of experience and certified in advanced grooming techniques.",
      credentials: "Certified Professional Groomer"
    },
    {
      name: "Lisa Chen",
      role: "Training Specialist",
      image: teamImages[2],
      bio: "Animal behaviorist and certified trainer specializing in positive reinforcement methods.",
      credentials: "Certified Professional Dog Trainer"
    },
    {
      name: "David Thompson",
      role: "Operations Manager",
      image: teamImages[3],
      bio: "Ensures smooth operations and exceptional customer service for all our clients.",
      credentials: "MBA, 8+ years in pet care industry"
    }
  ];

  const values = [
    {
      icon: "❤️",
      title: "Compassion",
      description: "We treat every pet with the love and care they deserve, understanding their unique needs and personalities."
    },
    {
      icon: "🎯",
      title: "Excellence",
      description: "We maintain the highest standards in all our services, continuously improving and staying updated with best practices."
    },
    {
      icon: "🤝",
      title: "Trust",
      description: "We build lasting relationships with our clients through transparency, reliability, and consistent quality service."
    },
    {
      icon: "🌟",
      title: "Innovation",
      description: "We embrace new technologies and methods to provide the best possible care for your beloved pets."
    }
  ];

  const stats = [
    { number: "5000+", label: "Happy Pets Served" },
    { number: "15+", label: "Years of Experience" },
    { number: "50+", label: "Expert Staff Members" },
    { number: "99%", label: "Customer Satisfaction" }
  ];

  return (
    <div className="about-container">
      <div className="about-hero">
        <div className="hero-content">
          <h1>About Bablu PetCare</h1>
          <p>Your trusted partner in pet care for over 15 years</p>
        </div>
      </div>

      <div className="about-story">
        <div className="container">
          <div className="story-content">
            <h2>Our Story</h2>
            <p>
              Founded in 2008, Bablu PetCare began as a small family business with a simple mission: 
              to provide exceptional care for pets and peace of mind for their owners. What started 
              as a single grooming salon has grown into a comprehensive pet care center offering 
              grooming, training, veterinary services, and more.
            </p>
            <p>
              Our founder, Dr. Sarah Johnson, recognized the need for a one-stop solution where 
              pet owners could find all their pet care needs under one roof. Today, we're proud 
              to serve thousands of pets and their families with the same dedication and love 
              that started it all.
            </p>
          </div>
          <div className="story-image">
            <img src={storyImage} alt="Our Story" onError={handleImageError} />
          </div>
        </div>
      </div>

      <div className="stats-section">
        <div className="container">
          <h2>By the Numbers</h2>
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-item">
                <div className="stat-number">{stat.number}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="values-section">
        <div className="container">
          <h2>Our Values</h2>
          <div className="values-grid">
            {values.map((value, index) => (
              <div key={index} className="value-card">
                <div className="value-icon">{value.icon}</div>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="team-section">
        <div className="container">
          <h2>Meet Our Team</h2>
          <p className="team-intro">
            Our experienced and passionate team is dedicated to providing the best care for your pets.
          </p>
          <div className="team-grid">
            {teamMembers.map((member, index) => (
              <div key={index} className="team-card">
                <div className="member-image">
                  <img src={member.image} alt={member.name} onError={handleImageError} />
                </div>
                <div className="member-info">
                  <h3>{member.name}</h3>
                  <p className="member-role">{member.role}</p>
                  <p className="member-credentials">{member.credentials}</p>
                  <p className="member-bio">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mission-section">
        <div className="container">
          <div className="mission-content">
            <h2>Our Mission</h2>
            <p>
              To provide comprehensive, compassionate, and professional pet care services that 
              enhance the health, happiness, and well-being of pets while giving their owners 
              peace of mind and confidence in our expertise.
            </p>
            <h3>Our Vision</h3>
            <p>
              To be the leading pet care provider in our community, known for our exceptional 
              service, innovative approaches, and unwavering commitment to animal welfare.
            </p>
          </div>
        </div>
      </div>

      <div className="certifications-section">
        <div className="container">
          <h2>Certifications & Awards</h2>
          <div className="certifications-grid">
            <div className="cert-item">
              <h3>🏆 Best Pet Care Center 2023</h3>
              <p>Local Business Excellence Award</p>
            </div>
            <div className="cert-item">
              <h3>✅ Licensed Veterinary Practice</h3>
              <p>State Veterinary Board Certified</p>
            </div>
            <div className="cert-item">
              <h3>🌟 5-Star Google Rating</h3>
              <p>Based on 500+ customer reviews</p>
            </div>
            <div className="cert-item">
              <h3>🛡️ Insured & Bonded</h3>
              <p>Full liability coverage for your peace of mind</p>
            </div>
          </div>
        </div>
      </div>

      <div className="cta-section">
        <div className="container">
          <h2>Ready to Experience the Difference?</h2>
          <p>Join thousands of satisfied pet owners who trust us with their beloved companions.</p>
          <div className="cta-buttons">
            <button 
              className="btn-primary"
              onClick={() => setPage("services")}
            >
              View Our Services
            </button>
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

export default About;
