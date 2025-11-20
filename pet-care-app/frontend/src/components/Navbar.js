import React from "react";

function Navbar({ setPage, user, setUser, admin, setAdmin }) {
  const handleLogout = () => {
    setUser(null);
    setPage("home");
  };

  const handleAdminLogout = () => {
    setAdmin(null);
    setPage("home");
  };

  return (
    <nav style={styles.nav}>
      <h2
        style={{ margin: 0, cursor: "pointer" }}
        onClick={() => setPage("home")}
      >
        🐾 Bablu PetCare
      </h2>
      <div style={styles.navLinks}>
        <button style={styles.btn} onClick={() => setPage("home")}>
          Home
        </button>
        <button style={styles.btn} onClick={() => setPage("services")}>
          Services
        </button>
        <button style={styles.btn} onClick={() => setPage("about")}>
          About
        </button>
        <button style={styles.btn} onClick={() => setPage("contact")}>
          Contact
        </button>
        {admin ? (
          <>
            <button style={styles.btn} onClick={() => setPage("admin-dashboard")}>
              Admin Dashboard
            </button>
            <button style={styles.btn} onClick={handleAdminLogout}>
              Admin Logout
            </button>
          </>
        ) : user ? (
          <>
            <button style={styles.btn} onClick={() => setPage("booking")}>
              Book Service
            </button>
            <button style={styles.btn} onClick={() => setPage("booking-tracking")}>
              Track Bookings
            </button>
            <button style={styles.btn} onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <button style={styles.btn} onClick={() => setPage("login")}>
              Login
            </button>
            <button style={styles.btn} onClick={() => setPage("signup")}>
              Signup
            </button>
            <button style={styles.btn} onClick={() => setPage("admin-login")}>
              Admin
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

function Footer() {
  return (
    <footer style={styles.footer}>
      <p>© 2025 BPC. All rights reserved. 🐾</p>
      <p>
        <a href="#about" style={styles.link}>
          About
        </a>{" "}
        |{" "}
        <a href="#contact" style={styles.link}>
          Contact
        </a>{" "}
        |{" "}
        <a href="#services" style={styles.link}>
          Services
        </a>
      </p>
    </footer>
  );
}

const styles = {
  nav: {
    display: "flex",
    justifyContent: "space-between",
    padding: "15px 20px",
    backgroundColor: "#2a9d8f",
    alignItems: "center",
    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
  },
  navLinks: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  },
  btn: {
    margin: "0 3px",
    padding: "8px 16px",
    border: "none",
    borderRadius: "6px",
    backgroundColor: "rgba(255,255,255,0.1)",
    color: "white",
    cursor: "pointer",
    transition: "all 0.3s ease",
    fontSize: "14px",
    fontWeight: "500",
  },
  footer: {
    marginTop: "0",
    padding: "30px 20px",
    backgroundColor: "#1b6b63",
    color: "white",
    textAlign: "center",
    width: "100%",
  },
  link: {
    color: "white",
    margin: "0 8px",
    textDecoration: "none",
    transition: "color 0.3s ease",
  },
};

export { Navbar, Footer };
