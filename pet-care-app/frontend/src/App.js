import React, { useState } from "react";
import { Navbar, Footer } from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Services from "./pages/Services";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Booking from "./pages/Booking";
import BookingTracking from "./pages/BookingTracking";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminSignup from "./pages/admin/AdminSignup";
import AdminDashboard from "./pages/admin/AdminDashboard";

function App() {
  const [page, setPage] = useState("home");
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);

  return (
    <div style={styles.container}>
      <Navbar setPage={setPage} user={user} setUser={setUser} admin={admin} setAdmin={setAdmin} />
      
      <div style={styles.content}>
        {page === "home" && <Home setPage={setPage} user={user} />}
        {page === "login" && <Login setPage={setPage} setUser={setUser} />}
        {page === "signup" && <Signup setPage={setPage} setUser={setUser} />}
        {page === "services" && <Services setPage={setPage} user={user} />}
        {page === "about" && <About setPage={setPage} />}
        {page === "contact" && <Contact setPage={setPage} user={user} />}
        {page === "booking" && <Booking setPage={setPage} user={user} />}
        {page === "booking-tracking" && <BookingTracking setPage={setPage} user={user} />}
        {/* Profile removed */}
        
        {/* Admin Pages */}
        {page === "admin-login" && <AdminLogin setPage={setPage} setAdmin={setAdmin} />}
        {page === "admin-signup" && <AdminSignup setPage={setPage} setAdmin={setAdmin} />}
        {page === "admin-dashboard" && <AdminDashboard setPage={setPage} admin={admin} setAdmin={setAdmin} />}
      </div>
      
      <Footer />
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    minHeight: "100vh",
  },
  content: {
    flex: 1,
  },
};

export default App;
