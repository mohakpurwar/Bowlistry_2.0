import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "../lib/api";

const STATUS_STEPS = [
  { key:"pending",           icon:"📝", label:"Order Placed",      sub:"We received your order" },
  { key:"confirmed",         icon:"✅", label:"Order Confirmed",    sub:"Kitchen accepted your order" },
  { key:"preparing",         icon:"👨‍🍳", label:"Preparing",          sub:"Our chefs are crafting your bowl" },
  { key:"out_for_delivery",  icon:"🛵", label:"Out for Delivery",   sub:"On the way to you!" },
  { key:"delivered",         icon:"🎉", label:"Delivered",          sub:"Enjoy your meal!" },
];

const STATUS_ORDER = ["pending","confirmed","preparing","out_for_delivery","delivered"];

export default function OrderSuccess() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    if (!orderId || orderId === "undefined") return;
    api.get(`/orders/${orderId}`).then(d => setOrder(d.order)).catch(() => {});
    /* auto-refresh every 30s to update status */
    const t = setInterval(() => {
      api.get(`/orders/${orderId}`).then(d => setOrder(d.order)).catch(() => {});
    }, 30000);
    return () => clearInterval(t);
  }, [orderId]);

  const curIdx = order ? STATUS_ORDER.indexOf(order.status) : 0;

  return (
    <div className="succ-page">
      <div className="succ-box">
        <div className="succ-ico">🎉</div>
        <h1 className="succ-t">Order Placed!</h1>
        <p className="succ-s">
          {order ? <>Your order <strong style={{ color:"var(--g)" }}>#{order.orderNumber}</strong> is confirmed.<br />Estimated delivery: <strong style={{ color:"var(--t)" }}>~35 minutes</strong></> : "Your order is confirmed!"}
        </p>

        {/* Live Tracker */}
        <div className="tracker">
          <div className="tracker-title">📍 Live Order Tracking</div>
          <div className="tracker-steps">
            {STATUS_STEPS.map((step, i) => {
              const state = i < curIdx ? "done" : i === curIdx ? "active" : "pending";
              return (
                <div key={step.key} className="tracker-step">
                  <div className={`tr-dot ${state}`}>{state==="done" ? "✓" : step.icon}</div>
                  <div>
                    <div className="tr-l" style={{ color: state==="pending" ? "var(--td)" : "var(--t)" }}>{step.label}</div>
                    <div className="tr-t">{step.sub}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Order Items mini */}
        {order?.items && (
          <div className="card" style={{ marginBottom:20, textAlign:"left" }}>
            <div style={{ fontWeight:700, fontSize:".9rem", marginBottom:12 }}>🧾 Your Items</div>
            {order.items.map((item, i) => (
              <div key={i} style={{ display:"flex", justifyContent:"space-between", fontSize:".83rem", color:"var(--tm)", marginBottom:6 }}>
                <span>{item.name} × {item.qty}</span>
                <span style={{ color:"var(--g)", fontWeight:700 }}>₹{item.price * item.qty}</span>
              </div>
            ))}
            <hr className="divider" />
            <div style={{ display:"flex", justifyContent:"space-between", fontWeight:700 }}>
              <span>Total Paid</span><span style={{ color:"var(--g)" }}>₹{order.total}</span>
            </div>
          </div>
        )}

        <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
          <button className="btn btn-p" onClick={() => navigate("/menu")}>Order Again →</button>
          <Link to="/dashboard/orders" className="btn btn-g">View All Orders</Link>
        </div>
      </div>
    </div>
  );
}
