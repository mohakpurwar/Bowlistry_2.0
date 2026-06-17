export function loadRazorpay() {
  return new Promise(resolve => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export async function openRazorpay({ razorpayOrderId, amount, orderNumber, user, onSuccess, onFailure }) {
  const ok = await loadRazorpay();
  if (!ok) return onFailure("Payment gateway failed to load");

  const rzp = new window.Razorpay({
    key: import.meta.env.VITE_RAZORPAY_KEY_ID,
    amount,
    currency: "INR",
    name: "Bowlistry",
    description: `Order #${orderNumber}`,
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=80&q=80",
    order_id: razorpayOrderId,
    prefill: { name: user?.name || "", email: user?.email || "", contact: user?.phone ? `+91${user.phone}` : "" },
    theme: { color: "#22c55e" },
    handler: res => onSuccess(res),
    modal: { ondismiss: () => onFailure("Payment cancelled") }
  });
  rzp.on("payment.failed", r => onFailure(r.error.description));
  rzp.open();
}
