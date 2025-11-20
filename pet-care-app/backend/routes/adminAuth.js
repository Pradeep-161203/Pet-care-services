const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const User = require("../models/User");
const Contact = require("../models/Contact");
const UserActivity = require("../models/UserActivity");
const Service = require("../models/Service");
const Booking = require("../models/Booking");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Multer storage for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "..", "uploads");
    try { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); } catch (_) {}
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9-_]/g, "_");
    cb(null, `${Date.now()}_${base}${ext}`);
  }
});
const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (!allowed.includes(ext)) return cb(new Error("Only JPG, JPEG, PNG are allowed"));
    cb(null, true);
  },
  limits: { fileSize: 5 * 1024 * 1024 }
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

// ADMIN SIGNUP
router.post("/admin/signup", async (req, res) => {
  try {
    console.log("Admin signup request received:", req.body);
    const { name, email, password } = req.body;

    // Admin key removed for easier access

    // Validate required fields
    if (!name || !email || !password) {
      console.log("Validation failed: Missing required fields");
      return res.status(400).json({ msg: "Name, email, and password are required" });
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ msg: "Please enter a valid email address" });
    }

    // Password strength validation
    const passwordValidation = validatePassword(password);
    if (passwordValidation.score < 4) {
      return res.status(400).json({ 
        msg: "Password must be very strong. Please include uppercase, lowercase, numbers, and special characters." 
      });
    }

    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ msg: "Admin already exists" });
    }

    // Encrypt password
    const hashedPassword = await bcrypt.hash(password, 12);

    const newAdmin = new Admin({
      name,
      email,
      password: hashedPassword,
      role: 'admin'
    });

    await newAdmin.save();
    console.log("Admin created successfully:", newAdmin.email);
    res.status(201).json({ msg: "Admin registered successfully!" });
  } catch (error) {
    console.error("Admin signup error:", error);
    res.status(500).json({ msg: "Server error: " + error.message });
  }
});

// ADMIN LOGIN
router.post("/admin/login", async (req, res) => {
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

    // Find admin by email
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    // Check if admin is active
    if (!admin.isActive) {
      return res.status(400).json({ msg: "Admin account is deactivated" });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid credentials" });
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save();

    // Create JWT token
    const token = jwt.sign(
      { adminId: admin._id, email: admin.email, role: admin.role },
      process.env.JWT_SECRET || "your-secret-key",
      { expiresIn: "24h" }
    );

    // Return admin data (without password) and token
    const adminData = {
      id: admin._id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
      lastLogin: admin.lastLogin
    };

    res.json({ 
      msg: "Admin login successful", 
      admin: adminData,
      token 
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// GET ALL ADMINS
router.get("/admin/admins", async (req, res) => {
  try {
    console.log("📥 GET /admin/admins endpoint called");
    
    // Fetch all admins from database (no filters to show all created admins)
    const admins = await Admin.find({})
      .select('-password')
      .sort({ name: 1, createdAt: -1 });
    
    console.log(`✅ Fetched ${admins.length} admins for assignment dropdown`);
    
    // Log admin details for debugging
    if (admins.length > 0) {
      console.log("📋 Admin list:", admins.map(a => ({ 
        id: a._id, 
        name: a.name, 
        email: a.email, 
        isActive: a.isActive 
      })));
    } else {
      console.warn("⚠️ No admins found in database! Make sure admins are created.");
    }
    
    const response = { admins: admins || [] };
    console.log("📤 Sending response:", { count: response.admins.length });
    res.json(response);
  } catch (error) {
    console.error("❌ Error fetching admins:", error);
    console.error("Error stack:", error.stack);
    res.status(500).json({ 
      msg: "Server error: " + error.message, 
      admins: [],
      error: error.toString()
    });
  }
});

// GET ALL USERS
router.get("/admin/users", async (req, res) => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// GET USER ACTIVITIES
router.get("/admin/activities", async (req, res) => {
  try {
    const activities = await UserActivity.find({})
      .populate('userId', 'name email')
      .sort({ timestamp: -1 })
      .limit(100);
    res.json({ activities });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// GET ALL CONTACTS
router.get("/admin/contacts", async (req, res) => {
  try {
    const contacts = await Contact.find({}).sort({ createdAt: -1 });
    res.json({ contacts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// UPDATE CONTACT STATUS
router.put("/admin/contacts/:id", async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const contact = await Contact.findById(req.params.id);
    
    if (!contact) {
      return res.status(404).json({ msg: "Contact not found" });
    }

    contact.status = status || contact.status;
    contact.adminNotes = adminNotes || contact.adminNotes;
    contact.updatedAt = new Date();

    if (status === 'replied') {
      contact.repliedAt = new Date();
    }

    await contact.save();
    res.json({ msg: "Contact updated successfully", contact });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// DELETE CONTACT
router.delete("/admin/contacts/:id", async (req, res) => {
  try {
    const contact = await Contact.findByIdAndDelete(req.params.id);
    
    if (!contact) {
      return res.status(404).json({ msg: "Contact not found" });
    }

    res.json({ msg: "Contact deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// GET DASHBOARD STATS
router.get("/admin/dashboard", async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalContacts = await Contact.countDocuments();
    const newContacts = await Contact.countDocuments({ status: 'new' });
    const totalServices = await Service.countDocuments({});
    const totalBookings = await Booking.countDocuments({});
    const recentActivities = await UserActivity.find({})
      .populate('userId', 'name email')
      .sort({ timestamp: -1 })
      .limit(10);

    const stats = {
      totalUsers,
      totalContacts,
      newContacts,
      totalServices,
      totalBookings,
      recentActivities
    };

    res.json({ stats });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Server error" });
  }
});

// ADMIN: ADD SERVICE
router.post("/admin/services", async (req, res) => {
  try {
    const { name, description, category, features, priceText, durationText, imageUrl, adminId } = req.body;

    if (!name || !description) {
      return res.status(400).json({ msg: "Name and description are required" });
    }

    const service = new Service({
      name,
      description,
      category,
      features: Array.isArray(features) ? features : [],
      priceText,
      durationText,
      imageUrl,
      createdBy: adminId || undefined
    });

    await service.save();
    res.status(201).json({ msg: "Service created successfully", service });
  } catch (error) {
    console.error("Create service error:", error);
    res.status(500).json({ msg: "Server error: " + error.message });
  }
});

// ADMIN: ADD SERVICE WITH IMAGE UPLOAD (multipart)
router.post("/admin/services/upload", (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(400).json({ msg: err.message || "Upload failed" });
    }
    next();
  });
}, async (req, res) => {
  try {
    const { name, description, category, features, priceText, durationText, adminId } = req.body;
    if (!name || !description) {
      return res.status(400).json({ msg: "Name and description are required" });
    }
    if (!req.file) {
      return res.status(400).json({ msg: "Image file is required" });
    }
    const uploadedPath = `/uploads/${req.file.filename}`;
    const service = new Service({
      name,
      description,
      category,
      features: features ? features.split("\n").map(s=>s.trim()).filter(Boolean) : [],
      priceText,
      durationText,
      imageUrl: uploadedPath,
      createdBy: adminId || undefined
    });
    await service.save();
    res.status(201).json({ msg: "Service created successfully", service });
  } catch (error) {
    console.error("Upload service error:", error);
    res.status(500).json({ msg: "Server error: " + error.message });
  }
});

// ADMIN: LIST OWN SERVICES (by adminId)
router.get("/admin/services", async (req, res) => {
  try {
    const { adminId } = req.query;
    const filter = adminId ? { createdBy: adminId } : {};
    const services = await Service.find(filter).sort({ createdAt: -1 });
    res.json({ services });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
});

// ADMIN: UPDATE SERVICE
router.put("/admin/services/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    updates.updatedAt = new Date();
    if (typeof updates.features === "string") {
      updates.features = updates.features.split("\n").map(s=>s.trim()).filter(Boolean);
    }
    const service = await Service.findByIdAndUpdate(id, updates, { new: true });
    if (!service) return res.status(404).json({ msg: "Service not found" });
    res.json({ msg: "Service updated", service });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
});

// ADMIN: DELETE SERVICE
router.delete("/admin/services/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const service = await Service.findByIdAndDelete(id);
    if (!service) return res.status(404).json({ msg: "Service not found" });
    res.json({ msg: "Service deleted" });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
});

// ADMIN: LIST BOOKINGS
router.get("/admin/bookings", async (req, res) => {
  try {
    const bookings = await Booking.find({}).sort({ createdAt: -1 });
    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ msg: "Server error" });
  }
});

// ADMIN: UPDATE BOOKING STATUS
router.put("/admin/bookings/:id", async (req, res) => {
  try {
    const { status, adminId, adminName } = req.body;
    const { id } = req.params;
    const allowed = ['pending','confirmed','cancelled','completed'];
    if (status && !allowed.includes(status)) return res.status(400).json({ msg: "Invalid status" });
    
    const updateData = { updatedAt: new Date() };
    if (status) updateData.status = status;
    
    // Handle admin assignment/unassignment
    if (adminId !== undefined) {
      if (adminId === null || adminId === '') {
        // Unassign admin
        updateData.assignedAdminId = null;
        updateData.assignedAdminName = null;
      } else {
        // Assign admin
        updateData.assignedAdminId = adminId;
        if (adminName) {
          updateData.assignedAdminName = adminName;
        } else {
          // If adminName not provided, fetch it from Admin model
          const Admin = require("../models/Admin");
          const adminUser = await Admin.findById(adminId);
          if (adminUser) {
            updateData.assignedAdminName = adminUser.name;
          }
        }
      }
    }
    
    const booking = await Booking.findByIdAndUpdate(
      id,
      updateData,
      { new: true }
    );
    if (!booking) return res.status(404).json({ msg: "Booking not found" });
    res.json({ msg: "Booking updated", booking });
  } catch (error) {
    console.error("Update booking error:", error);
    res.status(500).json({ msg: "Server error: " + error.message });
  }
});

// PUBLIC: LIST SERVICES
router.get("/services", async (req, res) => {
  try {
    const services = await Service.find({ isActive: true }).sort({ createdAt: -1 });
    res.json({ services });
  } catch (error) {
    console.error("List services error:", error);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;
