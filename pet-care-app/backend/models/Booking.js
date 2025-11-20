const mongoose = require("mongoose");

const BookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  userName: { type: String },
  userEmail: { type: String },
  contactPhone: { type: String },
  serviceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Service' },
  serviceName: { type: String },
  petName: { type: String },
  petType: { type: String },
  petAge: { type: String },
  petBreed: { type: String },
  date: { type: String },
  time: { type: String },
  specialRequests: { type: String },
  status: { type: String, enum: ['pending', 'confirmed', 'cancelled', 'completed'], default: 'pending' },
  assignedAdminId: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
  assignedAdminName: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Booking", BookingSchema);


