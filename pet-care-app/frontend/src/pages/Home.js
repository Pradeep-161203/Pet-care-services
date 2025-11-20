import React from "react";

function Home({ setPage, user, setUser }) {
  const handleLogout = () => {
    setUser(null);      // ✅ clear user
    setPage("login");   // ✅ go back to login
  };

  return (
    <div style={styles.page}>
      {/* ✅ Show logged-in user details */}
      {user && (
        <section style={styles.userInfo}>
          <h2>Hello, {user.name} 👋</h2>
          <p>Email: {user.email}</p>
        </section>
      )}
      
      <section style={styles.hero}>
        <h2>Your Pet, Our Priority and Care ❤️</h2>
        <p>
          Find trusted pet grooming, training, and veterinary services near you.
        </p>
        <button style={styles.btn} onClick={() => setPage("services")}>
          Explore Services
        </button>
      </section>

      <section style={styles.features}>
        <div style={styles.card}>
          <img src="/images/gromming.png" alt="Grooming" style={styles.image} />
          <h3>🐶 Grooming</h3>
          <p>Keep your pet clean, happy, and stylish with our grooming experts.</p>
        </div>

        <div style={styles.card}>
          <img src="/images/training.png" alt="Training" style={styles.image} />
          <h3>🐕 Training</h3>
          <p>Professional training programs to teach obedience and good habits.</p>
        </div>

        <div style={styles.card}>
          <img src="/images/vetinary.png" alt="Veterinary" style={styles.image} />
          <h3>🐾 Veterinary Care</h3>
          <p>Find trusted vets for your pet’s health and wellness needs.</p>
        </div>
      </section>
    </div>
  );
}

const styles = {
  page: {
    fontFamily: "Arial, sans-serif",
    textAlign: "center",
    minHeight: "100vh",
    background: "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)",
  },
  userInfo: {
    margin: "20px auto",
    backgroundColor: "#f0fdfa",
    padding: "20px",
    borderRadius: "12px",
    display: "inline-block",
    boxShadow: "0 5px 15px rgba(0,0,0,0.1)",
    maxWidth: "400px",
  },
  hero: {
    padding: "60px 20px",
    backgroundColor: "rgba(255,255,255,0.9)",
    margin: "20px",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
  },
  btn: {
    marginTop: "15px",
    padding: "10px 20px",
    border: "none",
    borderRadius: "6px",
    backgroundColor: "#2a9d8f",
    color: "white",
    cursor: "pointer",
    fontSize: "16px",
  },
  features: {
    display: "flex",
    justifyContent: "center",
    gap: "30px",
    padding: "40px 20px",
    flexWrap: "wrap",
    maxWidth: "1200px",
    margin: "0 auto",
  },
  card: {
    width: "300px",
    padding: "30px",
    backgroundColor: "white",
    borderRadius: "16px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.1)",
    transition: "transform 0.3s ease",
    cursor: "pointer",
  },
  image: {
    width: "100%",
    height: "150px",
    objectFit: "cover",
    borderRadius: "6px",
  },
};

export default Home;
