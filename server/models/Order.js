const mongoose = require("mongoose");

const orderItemSchema = new mongoose.Schema({
  menuItemId: Number,
  name:       { type: String, required: true },
  price:      { type: Number, required: true },
  qty:        { type: Number, required: true, min: 1 },
  img:        String,
  category:   String,
});

const orderSchema = new mongoose.Schema({
  // user can be a MongoDB ObjectId OR a Supabase UUID string
  user:         { type: mongoose.Schema.Types.Mixed, required: true, index: true },

  orderNumber:  { type: String, unique: true },
  items:        [orderItemSchema],

  subtotal:     Number,
  deliveryFee:  { type: Number, default: 49 },
  tax:          Number,
  total:        Number,

  status: {
    type:    String,
    enum:    ["pending","confirmed","preparing","out_for_delivery","delivered","cancelled"],
    default: "pending",
  },
  paymentStatus: {
    type:    String,
    enum:    ["pending","paid","failed","refunded"],
    default: "pending",
  },
  paymentMethod:     { type: String, default: "razorpay" },
  razorpayOrderId:   String,
  razorpayPaymentId: String,
  razorpaySignature: String,

  deliveryAddress: {
    label:   String,
    line1:   String,
    line2:   String,
    city:    String,
    state:   String,
    pincode: String,
  },

  estimatedDelivery: Date,
  deliveredAt:       Date,
  notes:             String,

  statusHistory: [{
    status: String,
    note:   String,
    at:     { type: Date, default: Date.now },
  }],
}, { timestamps: true });

/* Auto-generate order number */
orderSchema.pre("save", async function (next) {
  if (!this.orderNumber) {
    const count = await mongoose.model("Order").countDocuments();
    this.orderNumber      = `BWL${String(count + 1001).padStart(5, "0")}`;
    this.estimatedDelivery = new Date(Date.now() + 35 * 60 * 1000);
  }
  next();
});

module.exports = mongoose.model("Order", orderSchema);
