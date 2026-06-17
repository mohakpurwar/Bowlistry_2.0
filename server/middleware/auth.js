const jwt = require("jsonwebtoken");

/**
 * Verify Supabase JWT token.
 * Supabase signs tokens with the JWT_SECRET from your project settings.
 * Go to: Supabase Dashboard → Settings → API → JWT Secret
 * Add it as SUPABASE_JWT_SECRET in server/.env
 *
 * Falls back to custom JWT_SECRET for backward compat.
 */
const protect = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) {
    return res.status(401).json({ success: false, message: "No token provided" });
  }

  const token = auth.split(" ")[1];

  // Try Supabase JWT secret first, then fallback to custom JWT_SECRET
  const secrets = [
    process.env.SUPABASE_JWT_SECRET,
    process.env.JWT_SECRET,
  ].filter(Boolean);

  let decoded = null;
  for (const secret of secrets) {
    try {
      decoded = jwt.verify(token, secret);
      break;
    } catch (e) {
      continue;
    }
  }

  if (!decoded) {
    return res.status(401).json({ success: false, message: "Invalid or expired token" });
  }

  // Supabase puts user id in `sub`, custom JWT puts it in `id`
  const userId = decoded.sub || decoded.id;
  if (!userId) {
    return res.status(401).json({ success: false, message: "Token missing user id" });
  }

  req.userId   = userId;
  req.userEmail = decoded.email || "";
  req.decoded  = decoded;

  // Try to load from MongoDB User model (may not exist for Supabase-only users)
  try {
    const User = require("../models/User");
    const user = await User.findOne({ supabaseId: userId }).select("-password -emailOtp -phoneOtp");
    if (user) {
      req.user = user;
    } else {
      // Create a lightweight req.user for Supabase-only users
      req.user = { _id: userId, id: userId, email: req.userEmail, role: "user" };
    }
  } catch {
    req.user = { _id: userId, id: userId, email: req.userEmail, role: "user" };
  }

  next();
};

const adminOnly = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ success: false, message: "Admin access required" });
  }
  next();
};

module.exports = { protect, adminOnly };
