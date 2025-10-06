const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  address: { type: String },
  petName: { type: String },
  petType: { type: String }, // Dog, Cat, Bird etc.
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("User", UserSchema);
