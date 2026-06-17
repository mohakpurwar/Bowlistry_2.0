const nodemailer = require("nodemailer");

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
});

const sendOtpEmail = async (to, otp, name = "there") => {
  const html = `
  <div style="font-family:sans-serif;max-width:480px;margin:0 auto;background:#0f172a;padding:40px;border-radius:16px">
    <h2 style="color:#22c55e;margin-bottom:4px">🥗 Bowlistry</h2>
    <p style="color:#94a3b8;font-size:13px;margin-bottom:28px">Fuel Your Body Right</p>
    <h3 style="color:#f8fafc;margin-bottom:8px">Hi ${name} 👋</h3>
    <p style="color:#94a3b8;font-size:14px;line-height:1.6;margin-bottom:24px">
      Your verification code (valid for <strong style="color:#f8fafc">10 minutes</strong>):
    </p>
    <div style="background:rgba(34,197,94,0.1);border:1px solid rgba(34,197,94,0.3);border-radius:12px;padding:28px;text-align:center;margin-bottom:24px">
      <span style="font-size:38px;font-weight:800;letter-spacing:12px;color:#22c55e">${otp}</span>
    </div>
    <p style="color:#475569;font-size:12px">Do not share this code. If you didn't request this, ignore this email.</p>
    <hr style="border:none;border-top:1px solid rgba(255,255,255,0.06);margin:20px 0">
    <p style="color:#475569;font-size:11px;text-align:center">© 2025 Bowlistry Cloud Kitchen, Thane West, Mumbai</p>
  </div>`;

  await transporter.sendMail({
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to,
    subject: `${otp} — Your Bowlistry OTP`,
    html
  });
};

const sendOrderConfirmation = async (to, order, name) => {
  const itemsHtml = order.items.map(i =>
    `<tr><td style="padding:8px;color:#94a3b8">${i.name} x${i.qty}</td><td style="padding:8px;color:#22c55e;text-align:right">₹${i.price * i.qty}</td></tr>`
  ).join("");

  const html = `
  <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#0f172a;padding:40px;border-radius:16px">
    <h2 style="color:#22c55e">🥗 Order Confirmed!</h2>
    <p style="color:#94a3b8">Hi ${name}, your order <strong style="color:#f8fafc">#${order.orderNumber}</strong> has been placed.</p>
    <div style="background:#1e293b;border-radius:12px;padding:20px;margin:20px 0">
      <table style="width:100%;border-collapse:collapse">${itemsHtml}</table>
      <hr style="border:none;border-top:1px solid rgba(255,255,255,0.06);margin:12px 0">
      <div style="display:flex;justify-content:space-between;color:#f8fafc;font-weight:700">
        <span>Total</span><span>₹${order.total}</span>
      </div>
    </div>
    <p style="color:#94a3b8;font-size:13px">Estimated delivery: ~35 minutes 🚀</p>
  </div>`;

  await transporter.sendMail({
    from: `"${process.env.FROM_NAME}" <${process.env.FROM_EMAIL}>`,
    to,
    subject: `Order Confirmed #${order.orderNumber} — Bowlistry`,
    html
  });
};

module.exports = { generateOtp, sendOtpEmail, sendOrderConfirmation };
