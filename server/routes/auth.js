const express = require("express");
const router  = express.Router();
const jwt     = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const User = require("../models/User");
const { generateOtp, sendOtpEmail } = require("../services/emailService");
const { protect } = require("../middleware/auth");

const signToken = id =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });

/* ── Helper: find or create MongoDB user from Supabase token ── */
async function findOrCreateMongoUser(req) {
  const supabaseId = req.userId;
  const email      = req.userEmail;

  let user = await User.findOne({ supabaseId });
  if (!user && email) {
    user = await User.findOne({ email });
    if (user) {
      // Link existing email user to Supabase
      user.supabaseId  = supabaseId;
      user.isEmailVerified = true;
      await user.save();
    }
  }

  if (!user && email) {
    // Auto-create MongoDB user for Supabase auth users (Google OAuth etc.)
    user = await User.create({
      supabaseId,
      email,
      name: req.decoded?.user_metadata?.name || req.decoded?.user_metadata?.full_name || email.split("@")[0],
      phone: req.decoded?.user_metadata?.phone || "",
      isEmailVerified: true,
      role: "user",
    });
  }

  return user;
}

/* ──────────────────────────────────────────────────────────────
   GET /api/auth/me
   Returns current user profile from MongoDB
────────────────────────────────────────────────────────────── */
router.get("/me", protect, async (req, res) => {
  try {
    const user = await findOrCreateMongoUser(req);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, user: user.toSafe() });
  } catch (err) {
    console.error("GET /me error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ──────────────────────────────────────────────────────────────
   PUT /api/auth/profile
   Update name, phone — persisted to MongoDB
────────────────────────────────────────────────────────────── */
router.put("/profile", protect, async (req, res) => {
  try {
    const user = await findOrCreateMongoUser(req);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const { name, phone } = req.body;
    if (name)  user.name  = name.trim();
    if (phone !== undefined) user.phone = phone;
    await user.save();

    res.json({ success: true, user: user.toSafe() });
  } catch (err) {
    console.error("PUT /profile error:", err);
    res.status(500).json({ success: false, message: "Update failed" });
  }
});

/* ──────────────────────────────────────────────────────────────
   GET /api/auth/addresses
   Get all addresses for current user
────────────────────────────────────────────────────────────── */
router.get("/addresses", protect, async (req, res) => {
  try {
    const user = await findOrCreateMongoUser(req);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ──────────────────────────────────────────────────────────────
   POST /api/auth/addresses
   Add a new address → saved to MongoDB
────────────────────────────────────────────────────────────── */
router.post("/addresses", protect, async (req, res) => {
  try {
    const user = await findOrCreateMongoUser(req);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const { label, line1, line2, city, state, pincode, isDefault } = req.body;
    if (!line1 || !pincode) {
      return res.status(400).json({ success: false, message: "line1 and pincode are required" });
    }

    // If new address is default, unset all others
    if (isDefault) {
      user.addresses.forEach(a => { a.isDefault = false; });
    }
    // If this is the first address, make it default automatically
    const makeDefault = isDefault || user.addresses.length === 0;

    user.addresses.push({ label: label || "Home", line1, line2: line2 || "", city: city || "", state: state || "Maharashtra", pincode, isDefault: makeDefault });
    await user.save();

    res.status(201).json({ success: true, addresses: user.addresses, message: "Address saved" });
  } catch (err) {
    console.error("POST /addresses error:", err);
    res.status(500).json({ success: false, message: "Failed to save address" });
  }
});

/* ──────────────────────────────────────────────────────────────
   PUT /api/auth/addresses/:addressId
   Update a specific address
────────────────────────────────────────────────────────────── */
router.put("/addresses/:addressId", protect, async (req, res) => {
  try {
    const user = await findOrCreateMongoUser(req);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const addr = user.addresses.id(req.params.addressId);
    if (!addr) return res.status(404).json({ success: false, message: "Address not found" });

    const { label, line1, line2, city, state, pincode, isDefault } = req.body;
    if (isDefault) user.addresses.forEach(a => { a.isDefault = false; });

    if (label   !== undefined) addr.label   = label;
    if (line1   !== undefined) addr.line1   = line1;
    if (line2   !== undefined) addr.line2   = line2;
    if (city    !== undefined) addr.city    = city;
    if (state   !== undefined) addr.state   = state;
    if (pincode !== undefined) addr.pincode = pincode;
    if (isDefault !== undefined) addr.isDefault = isDefault;

    await user.save();
    res.json({ success: true, addresses: user.addresses });
  } catch (err) {
    res.status(500).json({ success: false, message: "Update failed" });
  }
});

/* ──────────────────────────────────────────────────────────────
   DELETE /api/auth/addresses/:addressId
   Remove an address
────────────────────────────────────────────────────────────── */
router.delete("/addresses/:addressId", protect, async (req, res) => {
  try {
    const user = await findOrCreateMongoUser(req);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    user.addresses = user.addresses.filter(
      a => a._id.toString() !== req.params.addressId
    );
    // If we removed the default, make the first remaining one default
    if (user.addresses.length > 0 && !user.addresses.some(a => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    await user.save();
    res.json({ success: true, addresses: user.addresses, message: "Address removed" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Delete failed" });
  }
});

/* ──────────────────────────────────────────────────────────────
   Legacy email/password routes (for non-Supabase direct API use)
────────────────────────────────────────────────────────────── */
router.post("/register", [
  body("name").trim().notEmpty(),
  body("email").isEmail(),
  body("password").isLength({ min: 6 }),
], async (req, res) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ success: false, errors: errs.array() });
  try {
    const { name, email, password, phone } = req.body;
    if (await User.findOne({ email }))
      return res.status(409).json({ success: false, message: "Email already registered" });
    const otp  = generateOtp();
    const user = await User.create({
      name, email, password, phone: phone || "",
      emailOtp: { code: otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) }
    });
    await sendOtpEmail(email, otp, name);
    res.status(201).json({ success: true, message: "OTP sent to email", userId: user._id });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.post("/verify-email", async (req, res) => {
  try {
    const { userId, otp } = req.body;
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (!user.emailOtp?.code || user.emailOtp.code !== String(otp))
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    if (new Date() > user.emailOtp.expiresAt)
      return res.status(400).json({ success: false, message: "OTP expired" });
    user.isEmailVerified = true;
    user.emailOtp        = undefined;
    await user.save();
    res.json({ success: true, token: signToken(user._id), user: user.toSafe() });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.post("/login", [body("email").isEmail(), body("password").notEmpty()], async (req, res) => {
  const errs = validationResult(req);
  if (!errs.isEmpty()) return res.status(400).json({ success: false, errors: errs.array() });
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    if (!user.isEmailVerified) {
      const otp = generateOtp();
      user.emailOtp = { code: otp, expiresAt: new Date(Date.now() + 10 * 60 * 1000) };
      await user.save();
      await sendOtpEmail(email, otp, user.name);
      return res.status(403).json({ success: false, message: "Email not verified. OTP sent.", userId: user._id, requireVerification: true });
    }
    res.json({ success: true, token: signToken(user._id), user: user.toSafe() });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.post("/change-password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6)
      return res.status(400).json({ success: false, message: "New password min 6 chars" });
    const user = await User.findById(req.user._id);
    if (!user || !(await user.matchPassword(currentPassword)))
      return res.status(400).json({ success: false, message: "Current password incorrect" });
    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: "Password updated" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
