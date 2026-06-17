import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { useNavigate } from "react-router-dom";

export default function CartPanel({ open, onClose }) {
  const { cart, updateQty, subtotal, tax, delivery, total } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const goCheckout = () => {
    if (!user) { showToast("Please login to checkout", "warning"); navigate("/login"); onClose(); return; }
    if (!cart.length) { showToast("Your cart is empty", "warning"); return; }
    onClose(); navigate("/checkout");
  };

  return (
    <>
      <div className={`cart-ov${open ? " open" : ""}`} onClick={onClose} />
      <div className={`cart-panel${open ? " open" : ""}`}>
        <div className="cp-head">
          <h3>🛒 Your Order <span style={{ fontSize:".73rem", color:"var(--tm)", fontWeight:400 }}>({cart.reduce((s,i)=>s+i.qty,0)} items)</span></h3>
          <button className="cc" onClick={onClose}>✕</button>
        </div>

        <div className="cp-body">
          {!cart.length ? (
            <div className="ce">
              <div className="ico">🥗</div>
              <strong>Your bowl is empty</strong>
              <span style={{ fontSize:".79rem", color:"var(--td)" }}>Add some healthy goodness!</span>
              <button className="btn btn-p btn-sm mt2" onClick={onClose} style={{ marginTop:12 }}>Browse Menu</button>
            </div>
          ) : cart.map(item => (
            <div className="ci" key={item.id}>
              <img src={item.img} alt={item.name} />
              <div className="ci-info">
                <div className="ci-name">{item.name}</div>
                <div className="ci-price">₹{item.price * item.qty}</div>
              </div>
              <div className="qc">
                <button className="qb" onClick={() => updateQty(item.id, -1)}>−</button>
                <span className="qn">{item.qty}</span>
                <button className="qb" onClick={() => updateQty(item.id, 1)}>+</button>
              </div>
            </div>
          ))}
        </div>

        {cart.length > 0 && (
          <div className="cp-foot">
            <div className="cr"><span>Subtotal</span><span>₹{subtotal}</span></div>
            <div className="cr"><span>Delivery</span><span>₹{delivery}</span></div>
            <div className="cr"><span>GST (5%)</span><span>₹{tax}</span></div>
            <div className="cr tot"><span>Total</span><span>₹{total}</span></div>
            <button className="co" onClick={goCheckout}>Proceed to Checkout →</button>
          </div>
        )}
      </div>
    </>
  );
}
