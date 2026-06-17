import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { useAuth }  from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import { api }      from "../../lib/api";

const NAV = [
  { to:"/dashboard",           icon:"📊", label:"Overview" },
  { to:"/dashboard/orders",    icon:"📦", label:"Order History" },
  { to:"/dashboard/addresses", icon:"📍", label:"My Addresses" },
  { to:"/dashboard/settings",  icon:"⚙️", label:"Settings" },
];

/* ── Sidebar ── */
function DashSidebar() {
  const { user, logout } = useAuth();
  const loc = useLocation();
  const nav = useNavigate();
  const initials = user?.name?.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2) || "U";

  return (
    <div className="dash-sb">
      <div className="dash-uh">
        <div className="dash-av">
          {user?.avatar
            ? <img src={user.avatar} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}} />
            : initials}
        </div>
        <div className="dash-nm">{user?.name || "User"}</div>
        <div className="dash-em">{user?.email}</div>
        <div className="dash-vb">
          <span className={`bo ${user?.isEmailVerified ? "bg" : "br"}`} style={{fontSize:".66rem"}}>
            {user?.isEmailVerified ? "✓ Email" : "✗ Email"}
          </span>
          {user?.phone && <span className="bo bg" style={{fontSize:".66rem"}}>✓ Phone</span>}
        </div>
      </div>
      <div className="dash-nav">
        {NAV.map(n => (
          <Link key={n.to} to={n.to} className={`dash-ni${loc.pathname===n.to?" active":""}`}>
            <span className="dash-ico">{n.icon}</span>{n.label}
          </Link>
        ))}
        <div className="divider" style={{margin:"8px 0"}} />
        <button
          onClick={() => { logout(); nav("/"); }}
          style={{width:"100%",padding:"9px 12px",borderRadius:"var(--rs)",background:"none",border:"none",color:"var(--red)",fontSize:".82rem",fontFamily:"'Poppins',sans-serif",cursor:"pointer",textAlign:"left",display:"flex",alignItems:"center",gap:9}}
        >
          🚪 Logout
        </button>
      </div>
    </div>
  );
}

export function DashboardLayout() {
  return (
    <div className="dash-layout">
      <DashSidebar />
      <div className="dash-cnt"><Outlet /></div>
    </div>
  );
}

/* ── Overview ── */
export function DashboardOverview() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/orders/my-orders?limit=3")
      .then(d => setOrders(d.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const stats = [
    { icon:"📦", cls:"g", val: orders.length,                                          label:"Total Orders" },
    { icon:"✅", cls:"b", val: orders.filter(o=>o.status==="delivered").length,        label:"Delivered" },
    { icon:"💰", cls:"a", val:`₹${orders.reduce((s,o)=>s+(o.total||0),0)}`,           label:"Total Spent" },
    { icon:"⭐", cls:"p", val:"4.9",                                                   label:"Your Rating" },
  ];

  return (
    <div>
      <div className="dash-st">👋 Welcome back, {user?.name?.split(" ")[0] || "there"}!</div>
      <div className="g2" style={{marginBottom:24}}>
        {stats.map(s => (
          <div key={s.label} className="sc">
            <div className={`sc-ico ${s.cls}`}>{s.icon}</div>
            <div><div className="sv">{s.val}</div><div className="sl2">{s.label}</div></div>
          </div>
        ))}
      </div>
      <div style={{fontWeight:700,marginBottom:14,fontSize:".95rem"}}>Recent Orders</div>
      {loading ? (
        <div style={{display:"flex",justifyContent:"center",padding:40}}><div className="spin" style={{width:32,height:32}} /></div>
      ) : orders.length === 0 ? (
        <div className="card" style={{textAlign:"center",padding:40,color:"var(--tm)"}}>
          <div style={{fontSize:"2.5rem",marginBottom:10}}>📦</div>
          <div style={{fontWeight:600,marginBottom:6}}>No orders yet</div>
          <Link to="/menu" className="btn btn-p btn-sm" style={{marginTop:8,display:"inline-flex"}}>Order Now →</Link>
        </div>
      ) : (
        orders.map(o => <OrderCard key={o._id} order={o} />)
      )}
    </div>
  );
}

/* ── Orders ── */
export function DashboardOrders() {
  const [orders,  setOrders]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [page,    setPage]    = useState(1);
  const [total,   setTotal]   = useState(0);

  useEffect(() => {
    setLoading(true);
    api.get(`/orders/my-orders?page=${page}&limit=10`)
      .then(d => { setOrders(d.orders || []); setTotal(d.total || 0); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return (
    <div style={{display:"flex",justifyContent:"center",padding:60}}>
      <div className="spin" style={{width:36,height:36}} />
    </div>
  );

  return (
    <div>
      <div className="dash-st">
        📦 Order History{" "}
        <span style={{fontSize:".78rem",color:"var(--tm)",fontWeight:400}}>({total} orders)</span>
      </div>
      {orders.length === 0 ? (
        <div className="card" style={{textAlign:"center",padding:48,color:"var(--tm)"}}>
          <div style={{fontSize:"2.5rem",marginBottom:10}}>📦</div>
          <div style={{fontWeight:600,marginBottom:6}}>No orders yet</div>
          <Link to="/menu" className="btn btn-p btn-sm" style={{marginTop:8,display:"inline-flex"}}>Start Ordering</Link>
        </div>
      ) : (
        <>
          {orders.map(o => <OrderCard key={o._id} order={o} expanded />)}
          {total > 10 && (
            <div style={{display:"flex",gap:10,justifyContent:"center",marginTop:16,alignItems:"center"}}>
              <button className="btn btn-g btn-sm" disabled={page===1} onClick={()=>setPage(p=>p-1)}>← Prev</button>
              <span style={{color:"var(--tm)",fontSize:".84rem"}}>Page {page} of {Math.ceil(total/10)}</span>
              <button className="btn btn-g btn-sm" disabled={page>=Math.ceil(total/10)} onClick={()=>setPage(p=>p+1)}>Next →</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ── Addresses — all saved to MongoDB via /api/auth/addresses ── */
export function DashboardAddresses() {
  const { showToast } = useToast();
  const [addresses, setAddresses] = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [addNew,    setAddNew]     = useState(false);
  const [saving,    setSaving]     = useState(false);
  const [form, setForm] = useState({ label:"Home", line1:"", line2:"", city:"", state:"Maharashtra", pincode:"", isDefault:false });

  // Load addresses from MongoDB
  useEffect(() => {
    api.get("/auth/addresses")
      .then(d => setAddresses(d.addresses || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const saveAddress = async () => {
    if (!form.line1.trim())  { showToast("Street address is required", "warning"); return; }
    if (!/^\d{6}$/.test(form.pincode)) { showToast("Enter a valid 6-digit pincode", "warning"); return; }
    setSaving(true);
    try {
      const res = await api.post("/auth/addresses", form);
      setAddresses(res.addresses);
      showToast("Address saved to database ✅", "success");
      setAddNew(false);
      setForm({ label:"Home", line1:"", line2:"", city:"", state:"Maharashtra", pincode:"", isDefault:false });
    } catch (err) {
      showToast(err.message || "Failed to save address", "error");
    } finally { setSaving(false); }
  };

  const removeAddress = async (addressId) => {
    try {
      const res = await api.del(`/auth/addresses/${addressId}`);
      setAddresses(res.addresses);
      showToast("Address removed", "success");
    } catch (err) {
      showToast(err.message || "Failed to remove", "error");
    }
  };

  const setDefault = async (addr) => {
    try {
      const res = await api.put(`/auth/addresses/${addr._id}`, { ...addr, isDefault:true });
      setAddresses(res.addresses);
      showToast("Default address updated ✅");
    } catch (err) {
      showToast("Failed to update", "error");
    }
  };

  if (loading) return <div style={{display:"flex",justifyContent:"center",padding:60}}><div className="spin" style={{width:36,height:36}} /></div>;

  return (
    <div>
      <div className="dash-st" style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
        📍 My Addresses
        <button className="btn btn-p btn-sm" onClick={() => setAddNew(a => !a)}>+ Add New</button>
      </div>

      {/* Add form */}
      {addNew && (
        <div className="card" style={{marginBottom:16}}>
          <div style={{fontWeight:700,marginBottom:14}}>New Address</div>

          {/* Label selector */}
          <div style={{display:"flex",gap:8,marginBottom:14}}>
            {["Home","Work","Other"].map(l => (
              <div key={l} onClick={() => setForm(f=>({...f,label:l}))}
                style={{border:`1px solid ${form.label===l?"var(--g)":"var(--glb)"}`,background:form.label===l?"var(--gg)":"var(--glass)",borderRadius:"var(--rs)",padding:"8px 18px",cursor:"pointer",fontSize:".82rem",fontWeight:600,color:form.label===l?"var(--g)":"var(--tm)"}}>
                {l}
              </div>
            ))}
          </div>

          <div className="row2">
            <div className="form-group">
              <label className="form-label">Street / Building *</label>
              <input className="form-input" value={form.line1} onChange={e=>setForm(f=>({...f,line1:e.target.value}))} placeholder="Flat 4B, Sunrise Towers" />
            </div>
            <div className="form-group">
              <label className="form-label">Area / Landmark</label>
              <input className="form-input" value={form.line2} onChange={e=>setForm(f=>({...f,line2:e.target.value}))} placeholder="Near station" />
            </div>
          </div>
          <div className="row2">
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" value={form.city} onChange={e=>setForm(f=>({...f,city:e.target.value}))} placeholder="Thane" />
            </div>
            <div className="form-group">
              <label className="form-label">Pincode *</label>
              <input className="form-input" value={form.pincode} onChange={e=>setForm(f=>({...f,pincode:e.target.value.replace(/\D/g,"").slice(0,6)}))} placeholder="400601" inputMode="numeric" />
            </div>
          </div>
          <label style={{display:"flex",alignItems:"center",gap:8,fontSize:".83rem",color:"var(--tm)",marginBottom:14,cursor:"pointer"}}>
            <input type="checkbox" checked={form.isDefault} onChange={e=>setForm(f=>({...f,isDefault:e.target.checked}))} />
            Set as default delivery address
          </label>
          <div style={{display:"flex",gap:10}}>
            <button className="btn btn-p btn-sm" onClick={saveAddress} disabled={saving}>
              {saving ? <><span className="spin" />Saving…</> : "Save Address"}
            </button>
            <button className="btn btn-g btn-sm" onClick={() => setAddNew(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Address list */}
      {addresses.length === 0 && !addNew ? (
        <div className="card" style={{textAlign:"center",padding:40,color:"var(--tm)"}}>
          <div style={{fontSize:"2.5rem",marginBottom:10}}>📍</div>
          <div style={{fontWeight:600,marginBottom:6}}>No saved addresses</div>
          <div style={{fontSize:".82rem",color:"var(--td)"}}>Add your delivery address to speed up checkout</div>
        </div>
      ) : (
        addresses.map((a) => (
          <div key={a._id} className="card" style={{marginBottom:10}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:12}}>
              <div style={{flex:1}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
                  <span className="bo bg" style={{fontSize:".68rem"}}>{a.label}</span>
                  {a.isDefault && <span className="bo bb" style={{fontSize:".66rem"}}>⭐ Default</span>}
                </div>
                <div style={{fontSize:".84rem",color:"var(--tm)",lineHeight:1.7}}>
                  {a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />
                  {a.city}{a.city ? ", " : ""}{a.state} - {a.pincode}
                </div>
              </div>
              <div style={{display:"flex",gap:8,flexShrink:0}}>
                {!a.isDefault && (
                  <button className="btn btn-g btn-sm" onClick={() => setDefault(a)}>Set Default</button>
                )}
                <button className="btn btn-d btn-sm" onClick={() => removeAddress(a._id)}>Remove</button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}

/* ── Settings ── */
export function DashboardSettings() {
  const { user, updateProfile } = useAuth();
  const { showToast } = useToast();
  const [prof,      setProf]      = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [passForm,  setPassForm]  = useState({ current:"", next:"", confirm:"" });
  const [saving,    setSaving]    = useState(false);
  const [savingP,   setSavingP]   = useState(false);

  const saveProfile = async () => {
    setSaving(true);
    try {
      // Save to MongoDB via backend
      await api.put("/auth/profile", { name: prof.name, phone: prof.phone });
      // Also update Supabase profile
      await updateProfile({ name: prof.name, phone: prof.phone });
      showToast("Profile updated ✅", "success");
    } catch (err) {
      showToast(err.message || "Update failed", "error");
    } finally { setSaving(false); }
  };

  const savePassword = async () => {
    if (passForm.next.length < 6)            { showToast("New password min 6 chars", "warning"); return; }
    if (passForm.next !== passForm.confirm)  { showToast("Passwords don't match", "warning"); return; }
    setSavingP(true);
    try {
      await api.post("/auth/change-password", { currentPassword: passForm.current, newPassword: passForm.next });
      showToast("Password updated 🔐", "success");
      setPassForm({ current:"", next:"", confirm:"" });
    } catch (err) {
      showToast(err.message || "Failed", "error");
    } finally { setSavingP(false); }
  };

  return (
    <div>
      <div className="dash-st">⚙️ Account Settings</div>

      <div className="card" style={{marginBottom:16}}>
        <div style={{fontWeight:700,marginBottom:16}}>Personal Information</div>
        <div className="form-group">
          <label className="form-label">Full Name</label>
          <input className="form-input" value={prof.name} onChange={e=>setProf(p=>({...p,name:e.target.value}))} />
        </div>
        <div className="form-group">
          <label className="form-label">Email <span style={{color:"var(--td)",fontSize:".73rem"}}>(cannot change)</span></label>
          <input className="form-input" value={user?.email || ""} disabled style={{opacity:.5}} />
        </div>
        <div className="form-group">
          <label className="form-label">Phone Number</label>
          <input className="form-input" value={prof.phone} onChange={e=>setProf(p=>({...p,phone:e.target.value.replace(/\D/g,"").slice(0,10)}))} placeholder="10-digit mobile number" />
        </div>
        <button className="btn btn-p btn-sm" onClick={saveProfile} disabled={saving}>
          {saving ? <><span className="spin" />Saving…</> : "Save Changes"}
        </button>
      </div>

      <div className="card">
        <div style={{fontWeight:700,marginBottom:16}}>Change Password</div>
        {[
          { key:"current", label:"Current Password",     ph:"Enter current password" },
          { key:"next",    label:"New Password",         ph:"Min 6 characters" },
          { key:"confirm", label:"Confirm New Password", ph:"Repeat new password" },
        ].map(f => (
          <div key={f.key} className="form-group">
            <label className="form-label">{f.label}</label>
            <input className="form-input" type="password" value={passForm[f.key]}
              onChange={e=>setPassForm(p=>({...p,[f.key]:e.target.value}))} placeholder={f.ph} />
          </div>
        ))}
        <button className="btn btn-p btn-sm" onClick={savePassword} disabled={savingP}>
          {savingP ? <><span className="spin" />Updating…</> : "Update Password"}
        </button>
      </div>
    </div>
  );
}

/* ── Shared Order Card ── */
const STATUS_COLOR = { pending:"ba", confirmed:"bb", preparing:"bp", out_for_delivery:"ba", delivered:"bg", cancelled:"br" };
const STATUS_LABEL = { pending:"Pending", confirmed:"Confirmed", preparing:"Preparing", out_for_delivery:"On the way", delivered:"Delivered", cancelled:"Cancelled" };

function OrderCard({ order, expanded }) {
  const d = new Date(order.createdAt);
  const dateStr = d.toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"});

  return (
    <div className="ord-c">
      <div className="ord-ct">
        <div>
          <div className="ord-no">#{order.orderNumber}</div>
          <div className="ord-dt">{dateStr} · {order.items?.length} item{order.items?.length!==1?"s":""}</div>
        </div>
        <span className={`bo ${STATUS_COLOR[order.status] || "ba"}`}>
          {STATUS_LABEL[order.status] || order.status}
        </span>
      </div>

      {/* Item thumbnails */}
      <div className="ord-ip">
        {(order.items || []).slice(0,4).map((item,i) => (
          <img key={i} className="ord-it" src={item.img} alt={item.name} />
        ))}
        {(order.items || []).length > 4 && (
          <div className="ord-ic">+{order.items.length - 4}</div>
        )}
      </div>

      {/* Expanded item list */}
      {expanded && (
        <div style={{marginBottom:10,borderTop:"1px solid var(--glb)",paddingTop:10}}>
          {(order.items || []).map((item,i) => (
            <div key={i} style={{display:"flex",justifyContent:"space-between",fontSize:".79rem",color:"var(--tm)",marginBottom:4}}>
              <span>{item.name} × {item.qty}</span>
              <span>₹{item.price * item.qty}</span>
            </div>
          ))}
        </div>
      )}

      <div className="ord-cb">
        <div>
          <div style={{fontSize:".74rem",color:"var(--tm)"}}>
            {order.paymentStatus === "paid" ? "✅ Paid" : "⏳ Payment pending"}
          </div>
          <div className="ord-tv">₹{order.total}</div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <Link to={`/order-success/${order._id}`} className="btn btn-g btn-sm">Track</Link>
        </div>
      </div>
    </div>
  );
}
