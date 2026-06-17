const express = require("express");
const router  = express.Router();
const Contact = require("../models/Contact");

/* POST /api/contact  — save to MongoDB */
router.post("/", async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    if (!name || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Name, email and message are required"
      });
    }

    const submission = await Contact.create({ name, email, phone, subject, message });
    console.log(`📬 Contact saved to MongoDB: ${submission._id} from ${email}`);

    res.status(201).json({
      success: true,
      message: "Message received! We'll reply within 24 hours.",
      id: submission._id
    });
  } catch (err) {
    console.error("Contact save error:", err);
    res.status(500).json({ success: false, message: "Failed to save message" });
  }
});

/* GET /api/contact  — list all (admin use) */
router.get("/", async (req, res) => {
  try {
    const submissions = await Contact.find().sort({ createdAt: -1 });
    res.json({ success: true, submissions, total: submissions.length });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

/* PATCH /api/contact/:id  — mark as read/replied */
router.patch("/:id", async (req, res) => {
  try {
    const { status } = req.body;
    const submission = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!submission) return res.status(404).json({ success: false, message: "Not found" });
    res.json({ success: true, submission });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

module.exports = router;
