const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const UserActivity = require("../models/UserActivity");
const Contact = require("../models/Contact");
const Booking = require("../models/Booking");
// CREATE BOOKING
router.post("/booking", async (req, res) => {
  try {
    const {
      userId, userName, userEmail, contactPhone,
      serviceId, serviceName,
      petName, petType, petAge, petBreed,
      date, time, specialRequests
    } = req.body;

    if (!serviceId && !serviceName) {
      return res.status(400).json({ msg: "Service is required" });
    }

    const booking = await Booking.create({
      userId, userName, userEmail, contactPhone,
      serviceId, serviceName,
      petName, petType, petAge, petBreed,
      date, time, specialRequests
    });

    return res.status(201).json({ msg: "Booking created", booking });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// GET BOOKINGS FOR A USER
router.get("/bookings", async (req, res) => {
  try {
    const { userId, email } = req.query;

    if (!userId && !email) {
      return res.status(400).json({ msg: "userId or email is required" });
    }

    const filter = {};
    if (userId) filter.userId = userId;
    if (email) filter.userEmail = email;

    const bookings = await Booking.find(filter).sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    console.error("User bookings fetch error:", error);
    res.status(500).json({ msg: "Server error: " + error.message });
  }
});



// Password validation function
const validatePassword = (password) => {
  const requirements = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
  };

  const score = Object.values(requirements).filter(Boolean).length;
  return { score, requirements };
};

// SIGNUP
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, phone, address, petName, petType } = req.body;

    // Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({ msg: "Name, email, and password are required" });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ msg: "Please enter a valid email address" });
    }

    // Password strength validation
    const passwordValidation = validatePassword(password);
    if (passwordValidation.score < 3) {
      return res.status(400).json({ 
        msg: "Password is too weak. Please include uppercase, lowercase, numbers, and special characters." 
      });
    }

    // Indian phone validation (optional)
    if (phone) {
      const indianPhone = /^(\+91[- ]?)?[6-9]\d{9}$/;
      if (!indianPhone.test(phone)) {
        return res.status(400).json({ msg: "Please enter a valid Indian phone number" });
      }
    }

    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ msg: "User already exists" });
    }

    // Encrypt password
    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      phone,
      address,
      petName,
      petType
    });

    await newUser.save();
    
    // Log user activity
    await UserActivity.create({
      userId: newUser._id,
      userEmail: newUser.email,
      userName: newUser.name,
      action: 'signup',
      details: 'User registered successfully'
    });
    
    res.status(201).json({ msg: "User registered successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({ msg: "Email and password are required" });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ msg: "Please enter a valid email address" });
    }

    // Find user by email
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    // Log user activity
    await UserActivity.create({
      userId: user._id,
      userEmail: user.email,
      userName: user.name,
      action: 'login',
      details: 'User logged in successfully',
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    });

    // Create JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "7d" }
    );

    // Return user data (without password) and token
    const userData = {
      id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      address: user.address,
      petName: user.petName,
      petType: user.petType
    };

    res.json({ 
      msg: "Login successful", 
      user: userData,
      token 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// CONTACT FORM SUBMISSION
router.post("/contact", async (req, res) => {
  try {
    const { name, email, phone, subject, message, service } = req.body;

    // Validate required fields
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ msg: "Name, email, subject, and message are required" });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ msg: "Please enter a valid email address" });
    }

    // Indian phone validation (optional field)
    if (phone) {
      const indianPhone = /^(\+91[- ]?)?[6-9]\d{9}$/;
      if (!indianPhone.test(phone)) {
        return res.status(400).json({ msg: "Please enter a valid Indian phone number" });
      }
    }

    const newContact = new Contact({
      name,
      email,
      phone,
      subject,
      message,
      service
    });

    await newContact.save();
    res.status(201).json({ msg: "Contact form submitted successfully!" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
