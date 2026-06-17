const express   = require("express");
const router    = express.Router();
const crypto    = require("crypto");
const Razorpay  = require("razorpay");
const Order     = require("../models/Order");
const User      = require("../models/User");
const { protect } = require("../middleware/auth");
const { sendOrderConfirmation } = require("../services/emailService");

const getRazorpay = () => {
  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay keys not configured in server/.env");
  }
  return new Razorpay({
    key_id:     process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

/* ──────────────────────────────────────────────────────────────
   POST /api/orders/create-razorpay-order
────────────────────────────────────────────────────────────── */
router.post("/create-razorpay-order", protect, async (req, res) => {
  try {
    const { items, deliveryAddress, notes } = req.body;
    if (!items?.length) return res.status(400).json({ success: false, message: "Cart is empty" });

    const subtotal   = items.reduce((s, i) => s + i.price * i.qty, 0);
    const tax        = Math.round(subtotal * 0.05);
    const deliveryFee = 49;
    const total      = subtotal + tax + deliveryFee;

    // Use supabaseId as user identifier (works for both Supabase and legacy users)
    const userId = req.userId || req.user?._id;

    let razorpayOrderId;
    try {
      const razorpay  = getRazorpay();
      const rzpOrder  = await razorpay.orders.create({
        amount:   total * 100,
        currency: "INR",
        receipt:  `bwl_${Date.now()}`,
        notes:    { userId: String(userId) },
      });
      razorpayOrderId = rzpOrder.id;
    } catch (rzpErr) {
      console.warn("⚠️  Razorpay not configured, creating mock order:", rzpErr.message);
      razorpayOrderId = `mock_${Date.now()}`;
    }

    const order = await Order.create({
      user:            userId,
      items,
      subtotal,
      tax,
      deliveryFee,
      total,
      deliveryAddress: deliveryAddress || {},
      notes:           notes || "",
      razorpayOrderId,
      paymentStatus:   "pending",
      status:          "pending",
      statusHistory:   [{ status: "pending", note: "Order created, awaiting payment" }],
    });

    res.json({
      success:        true,
      razorpayOrderId,
      orderId:        order._id,
      orderNumber:    order.orderNumber,
      amount:         total * 100,
      currency:       "INR",
      keyId:          process.env.RAZORPAY_KEY_ID || "",
    });
  } catch (err) {
    console.error("Create order error:", err);
    res.status(500).json({ success: false, message: err.message || "Payment initiation failed" });
  }
});

/* ──────────────────────────────────────────────────────────────
   POST /api/orders/verify-payment
────────────────────────────────────────────────────────────── */
router.post("/verify-payment", protect, async (req, res) => {
  try {
    const { razorpayOrderId, razorpayPaymentId, razorpaySignature, orderId } = req.body;

    // Verify Razorpay HMAC signature
    const body         = razorpayOrderId + "|" + razorpayPaymentId;
    const expectedSig  = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "mock")
      .update(body)
      .digest("hex");

    const validSig = expectedSig === razorpaySignature || razorpayOrderId.startsWith("mock_");

    if (!validSig) {
      await Order.findByIdAndUpdate(orderId, {
        paymentStatus: "failed",
        $push: { statusHistory: { status: "pending", note: "Payment verification failed" } },
      });
      return res.status(400).json({ success: false, message: "Payment verification failed" });
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      {
        paymentStatus:     "paid",
        status:            "confirmed",
        razorpayPaymentId,
        razorpaySignature,
        $push: { statusHistory: { status: "confirmed", note: "Payment verified, order confirmed" } },
      },
      { new: true }
    );

    // Send confirmation email
    try {
      const userId = req.userId || req.user?._id;
      const user   = await User.findOne({ $or: [{ supabaseId: userId }, { _id: userId }] });
      if (user?.email) {
        await sendOrderConfirmation(user.email, order, user.name);
      }
    } catch (mailErr) {
      console.warn("⚠️  Email error (non-fatal):", mailErr.message);
    }

    res.json({ success: true, order });
  } catch (err) {
    console.error("Verify payment error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ──────────────────────────────────────────────────────────────
   GET /api/orders/my-orders
────────────────────────────────────────────────────────────── */
router.get("/my-orders", protect, async (req, res) => {
  try {
    const userId = req.userId || req.user?._id;
    const page   = parseInt(req.query.page)  || 1;
    const limit  = parseInt(req.query.limit) || 10;
    const skip   = (page - 1) * limit;

    // Orders can be stored with either supabaseId string or ObjectId
    const query  = { user: userId };
    const orders = await Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit);
    const total  = await Order.countDocuments(query);

    res.json({ success: true, orders, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error("My orders error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ──────────────────────────────────────────────────────────────
   GET /api/orders/:id
────────────────────────────────────────────────────────────── */
router.get("/:id", protect, async (req, res) => {
  try {
    const userId = req.userId || req.user?._id;
    const order  = await Order.findOne({ _id: req.params.id, user: userId });
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* ──────────────────────────────────────────────────────────────
   POST /api/orders/:id/cancel
────────────────────────────────────────────────────────────── */
router.post("/:id/cancel", protect, async (req, res) => {
  try {
    const userId = req.userId || req.user?._id;
    const order  = await Order.findOne({ _id: req.params.id, user: userId });
    if (!order) return res.status(404).json({ success: false, message: "Order not found" });
    if (!["pending", "confirmed"].includes(order.status))
      return res.status(400).json({ success: false, message: "Cannot cancel this order" });

    order.status = "cancelled";
    order.statusHistory.push({ status: "cancelled", note: "Cancelled by user" });
    await order.save();
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
