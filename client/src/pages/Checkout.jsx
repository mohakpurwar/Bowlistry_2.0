import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart }  from "../context/CartContext";
import { useAuth }  from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { api }      from "../lib/api";
import { openRazorpay } from "../lib/razorpay";

export default function Checkout() {
  const { cart, subtotal, tax, delivery, total, clearCart } = useCart();
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddrId, setSelectedAddrId] = useState(null);
  const [useNewAddr,     setUseNewAddr]     = useState(false);
  const [newAddr, setNewAddr] = useState({
    label:"Home", line1:"", line2:"", city:"", state:"Maharashtra", pincode:""
  });
  const [payMethod, setPayMethod] = useState("razorpay");
  const [notes,     setNotes]     = useState("");
  const [loading,   setLoading]   = useState(false);
  const [errors,    setErrors]    = useState({});

  // Load saved addresses from MongoDB
  useEffect(() => {
    api.get("/auth/addresses")
      .then(d => {
        const addrs = d.addresses || [];
        setSavedAddresses(addrs);
        // auto-select default
        const def = addrs.find(a => a.isDefault);
        if (def) setSelectedAddrId(def._id);
        else if (addrs.length > 0) setSelectedAddrId(addrs[0]._id);
        else setUseNewAddr(true);
      })
      .catch(() => setUseNewAddr(true));
  }, []);

  const getDeliveryAddress = () => {
    if (!useNewAddr && selectedAddrId) {
      return savedAddresses.find(a => a._id === selectedAddrId) || newAddr;
    }
    return newAddr;
  };

  const validate = () => {
    const addr = getDeliveryAddress();
    const e = {};
    if (!addr.line1?.trim())  e.line1   = "Street address is required";
    if (!addr.pincode?.trim() || !/^\d{6}$/.test(addr.pincode)) e.pincode = "Valid 6-digit pincode required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const placeOrder = async () => {
    if (!cart.length) { showToast("Your cart is empty", "warning"); return; }
    if (!validate())  return;
    setLoading(true);

    try {
      const deliveryAddress = getDeliveryAddress();
      const orderData = await api.post("/orders/create-razorpay-order", {
        items: cart.map(i => ({
          menuItemId: i.id,
          name:       i.name,
          price:      i.price,
          qty:        i.qty,
          img:        i.img,
          category:   i.category,
        })),
        deliveryAddress,
        notes,
      });

      if (payMethod === "razorpay") {
        openRazorpay({
          razorpayOrderId: orderData.razorpayOrderId,
          amount:          orderData.amount,
          orderNumber:     orderData.orderNumber,
          user,
          onSuccess: async (rzpRes) => {
            try {
              await api.post("/orders/verify-payment", {
                razorpayOrderId:   rzpRes.razorpay_order_id,
                razorpayPaymentId: rzpRes.razorpay_payment_id,
                razorpaySignature: rzpRes.razorpay_signature,
                orderId:           orderData.orderId,
              });
              clearCart();
              navigate(`/order-success/${orderData.orderId}`);
            } catch (err) {
              showToast("Payment verification failed. Contact support.", "error");
              setLoading(false);
            }
          },
          onFailure: (msg) => {
            showToast(msg || "Payment failed or cancelled", "error");
            setLoading(false);
          },
        });
      } else {
        // COD
        await api.post("/orders/verify-payment", {
          razorpayOrderId:   orderData.razorpayOrderId,
          razorpayPaymentId: "cod_" + Date.now(),
          razorpaySignature: "cod",
          orderId:           orderData.orderId,
        });
        clearCart();
        navigate(`/order-success/${orderData.orderId}`);
      }
    } catch (err) {
      showToast(err.message || "Order failed. Please try again.", "error");
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      {/* ── LEFT ── */}
      <div>

        {/* Saved Addresses */}
        <div className="ck-card">
          <div className="ck-ch">
            <h3>📍 Delivery Address</h3>
            {savedAddresses.length > 0 && (
              <button className="btn btn-g btn-sm"
                onClick={() => { setUseNewAddr(u => !u); setErrors({}); }}>
                {useNewAddr ? "Use Saved" : "+ New Address"}
              </button>
            )}
          </div>
          <div className="ck-cb">

            {/* Saved address selector */}
            {!useNewAddr && savedAddresses.length > 0 && (
              <div style={{marginBottom:16}}>
                {savedAddresses.map(a => (
                  <div key={a._id} className={`addr-c${selectedAddrId===a._id?" sel":""}`}
                    onClick={() => { setSelectedAddrId(a._id); setErrors({}); }}>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:5}}>
                      <div className="addr-l">
                        {a.label}
                        {a.isDefault && <span className="bo bb" style={{fontSize:".63rem",marginLeft:6}}>Default</span>}
                      </div>
                      <div style={{width:18,height:18,borderRadius:"50%",border:`2px solid ${selectedAddrId===a._id?"var(--g)":"var(--glb)"}`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                        {selectedAddrId===a._id && <div style={{width:9,height:9,background:"var(--g)",borderRadius:"50%"}} />}
                      </div>
                    </div>
                    <div className="addr-t">{a.line1}{a.line2?`, ${a.line2}`:""}, {a.city} - {a.pincode}</div>
                  </div>
                ))}
              </div>
            )}

            {/* New address form */}
            {(useNewAddr || savedAddresses.length === 0) && (
              <>
                <div className="row2">
                  <div className="form-group">
                    <label className="form-label">Street / Building *</label>
                    <input className={`form-input${errors.line1?" err":""}`}
                      value={newAddr.line1} onChange={e=>{setNewAddr(a=>({...a,line1:e.target.value}));setErrors(er=>({...er,line1:""}));}}
                      placeholder="Flat / Building / Street" />
                    {errors.line1 && <div className="form-err">⚠ {errors.line1}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Area / Landmark</label>
                    <input className="form-input"
                      value={newAddr.line2} onChange={e=>setNewAddr(a=>({...a,line2:e.target.value}))}
                      placeholder="Near station, area…" />
                  </div>
                </div>
                <div className="row2">
                  <div className="form-group">
                    <label className="form-label">City</label>
                    <input className="form-input"
                      value={newAddr.city} onChange={e=>setNewAddr(a=>({...a,city:e.target.value}))}
                      placeholder="Thane" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Pincode *</label>
                    <input className={`form-input${errors.pincode?" err":""}`}
                      value={newAddr.pincode} onChange={e=>{setNewAddr(a=>({...a,pincode:e.target.value.replace(/\D/g,"").slice(0,6)}));setErrors(er=>({...er,pincode:""}));}}
                      placeholder="400601" inputMode="numeric" />
                    {errors.pincode && <div className="form-err">⚠ {errors.pincode}</div>}
                  </div>
                </div>
              </>
            )}

            {/* Notes */}
            <div className="form-group" style={{marginTop:4}}>
              <label className="form-label">Special Instructions <span style={{color:"var(--td)",fontWeight:400}}>(optional)</span></label>
              <textarea className="form-input" rows={2}
                value={notes} onChange={e=>setNotes(e.target.value)}
                placeholder="No onions, extra spicy, leave at door…" />
            </div>
          </div>
        </div>

        {/* Payment */}
        <div className="ck-card">
          <div className="ck-ch"><h3>💳 Payment Method</h3></div>
          <div className="ck-cb">
            {[
              { id:"razorpay", icon:"💳", name:"Pay Online (Razorpay)", desc:"Cards, UPI, Net Banking, Wallets — 100% secure" },
              { id:"cod",      icon:"💵", name:"Cash on Delivery",       desc:"Pay in cash when your order arrives" },
            ].map(opt => (
              <div key={opt.id} className={`pay-opt${payMethod===opt.id?" sel":""}`}
                onClick={() => setPayMethod(opt.id)}>
                <div style={{width:18,height:18,border:"2px solid",borderColor:payMethod===opt.id?"var(--g)":"var(--glb)",borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  {payMethod===opt.id && <div style={{width:9,height:9,background:"var(--g)",borderRadius:"50%"}} />}
                </div>
                <div className="pay-ico">{opt.icon}</div>
                <div><div className="pay-n">{opt.name}</div><div className="pay-d">{opt.desc}</div></div>
              </div>
            ))}
            {payMethod==="razorpay" && (
              <div style={{display:"flex",gap:7,marginTop:8,flexWrap:"wrap"}}>
                {["UPI","Visa","Mastercard","RuPay","Paytm","PhonePe"].map(b=>(
                  <span key={b} style={{background:"var(--bg3)",border:"1px solid var(--glb)",borderRadius:6,padding:"3px 9px",fontSize:".71rem",color:"var(--tm)"}}>{b}</span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── RIGHT — Order Summary ── */}
      <div className="os-box">
        <div className="os-t">🧾 Order Summary</div>
        {cart.map(item => (
          <div key={item.id} className="os-item">
            <img src={item.img} alt={item.name} />
            <div style={{flex:1,minWidth:0}}>
              <div className="os-n">{item.name}</div>
              <div className="os-q">Qty: {item.qty}</div>
            </div>
            <div className="os-p">₹{item.price * item.qty}</div>
          </div>
        ))}
        <hr className="divider" />
        <div className="or-r"><span>Subtotal</span><span>₹{subtotal}</span></div>
        <div className="or-r"><span>Delivery</span><span>₹{delivery}</span></div>
        <div className="or-r"><span>GST (5%)</span><span>₹{tax}</span></div>
        <div className="or-r grand"><span>Total</span><span>₹{total}</span></div>

        <button className="btn btn-p" onClick={placeOrder} disabled={loading}
          style={{width:"100%",justifyContent:"center",marginTop:16,padding:"15px"}}>
          {loading
            ? <><span className="spin" />Processing…</>
            : payMethod==="razorpay"
              ? `Pay ₹${total} →`
              : "Place Order →"}
        </button>
        <p style={{textAlign:"center",fontSize:".73rem",color:"var(--td)",marginTop:10}}>
          🔒 Secured by Razorpay · 256-bit SSL encryption
        </p>
      </div>
    </div>
  );
}
