const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const addressSchema = new mongoose.Schema({
  label:     { type: String, default: "Home" },
  line1:     { type: String, required: true },
  line2:     { type: String, default: "" },
  city:      { type: String, default: "" },
  state:     { type: String, default: "Maharashtra" },
  pincode:   { type: String, required: true },
  isDefault: { type: Boolean, default: false },
}, { _id: true });

const userSchema = new mongoose.Schema({
  // Link to Supabase auth user
  supabaseId:      { type: String, unique: true, sparse: true },
  name:            { type: String, required: true, trim: true },
  email:           { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone:           { type: String, default: "" },
  password:        { type: String, minlength: 6 },   // optional for Supabase users
  avatar:          { type: String, default: "" },
  isEmailVerified: { type: Boolean, default: false },
  isPhoneVerified: { type: Boolean, default: false },
  emailOtp:        { code: String, expiresAt: Date },
  phoneOtp:        { code: String, expiresAt: Date },
  addresses:       [addressSchema],
  role:            { type: String, enum: ["user", "admin"], default: "user" },
}, { timestamps: true });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toSafe = function () {
  const o = this.toObject();
  delete o.password; delete o.emailOtp; delete o.phoneOtp;
  return o;
};

module.exports = mongoose.model("User", userSchema);
