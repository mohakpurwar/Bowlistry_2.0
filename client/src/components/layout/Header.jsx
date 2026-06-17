import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import CartPanel from "../cart/CartPanel";

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [ddOpen,   setDdOpen]   = useState(false);
  const [search,   setSearch]   = useState("");
  const ddRef = useRef(null);
  const { totalItems } = useCart();
  const { user, logout } = useAuth();
  const loc = useLocation();
  const nav = useNavigate();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  useEffect(() => { setDdOpen(false); }, [loc]);

  // close dropdown on outside click
  useEffect(() => {
    const fn = e => { if (ddRef.current && !ddRef.current.contains(e.target)) setDdOpen(false); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, []);

  const onSearch = e => {
    if (e.key === "Enter" && search.trim()) {
      nav(`/menu?q=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  };

  const initials = user?.name
    ? user.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
    : "U";

  const navLinks = [
    { to:"/",        label:"Home" },
    { to:"/menu",    label:"Menu" },
    { to:"/about",   label:"About" },
    { to:"/contact", label:"Contact" },
  ];

  const ddLinks = [
    { to:"/dashboard",           icon:"👤", label:"My Profile" },
    { to:"/dashboard/orders",    icon:"📦", label:"Order History" },
    { to:"/dashboard/addresses", icon:"📍", label:"My Addresses" },
    { to:"/dashboard/settings",  icon:"⚙️", label:"Settings" },
  ];

  return (
    <>
      <header className={`header${scrolled ? " scrolled" : ""}`}>
        <Link to="/" className="logo">Bowl<em>istry</em></Link>

        <nav className="nav">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} className={loc.pathname === l.to ? "active" : ""}>{l.label}</Link>
          ))}
        </nav>

        <div className="h-right">
          {/* Search */}
          <div className="sb">
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ color:"var(--td)", flexShrink:0 }}>
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={onSearch} placeholder="Search food…" />
          </div>

          {/* Cart */}
          <button className="cart-btn" onClick={() => setCartOpen(true)}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 0 1-8 0"/>
            </svg>
            Cart
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </button>

          {/* Auth */}
          {user ? (
            <div style={{ position:"relative" }} ref={ddRef}>
              <button
                onClick={() => setDdOpen(o => !o)}
                style={{ width:36, height:36, borderRadius:"50%", background:"linear-gradient(135deg,var(--gd),var(--g))", border:"none", cursor:"pointer", color:"#000", fontWeight:700, fontSize:".8rem", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}
              >
                {initials}
              </button>
              {ddOpen && (
                <div style={{ position:"absolute", top:44, right:0, background:"var(--bg2)", border:"1px solid var(--glb)", borderRadius:"var(--r)", padding:8, minWidth:190, boxShadow:"var(--sh)", zIndex:500 }}>
                  <div style={{ padding:"8px 12px", borderBottom:"1px solid var(--glb)", marginBottom:6 }}>
                    <div style={{ fontWeight:700, fontSize:".85rem" }}>{user.name}</div>
                    <div style={{ fontSize:".72rem", color:"var(--tm)" }}>{user.email}</div>
                  </div>
                  {ddLinks.map(item => (
                    <Link key={item.to} to={item.to}
                      style={{ display:"flex", alignItems:"center", gap:9, padding:"9px 12px", borderRadius:"var(--rs)", color:"var(--tm)", fontSize:".82rem", textDecoration:"none", transition:"var(--tr)" }}
                      onMouseEnter={e => e.currentTarget.style.background = "var(--glass)"}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}
                    >
                      <span>{item.icon}</span>{item.label}
                    </Link>
                  ))}
                  <div className="divider" style={{ margin:"6px 0" }} />
                  <button
                    onClick={() => { logout(); nav("/"); }}
                    style={{ width:"100%", padding:"9px 12px", borderRadius:"var(--rs)", background:"none", border:"none", color:"var(--red)", fontSize:".82rem", fontFamily:"'Poppins',sans-serif", cursor:"pointer", textAlign:"left", display:"flex", alignItems:"center", gap:9 }}
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-p btn-sm">Login</Link>
          )}
        </div>
      </header>

      <CartPanel open={cartOpen} onClose={() => setCartOpen(false)} />

      {/* Mobile Bottom Nav */}
      <nav className="mob-nav">
        <div className="mob-items">
          {[
            { to:"/",      icon:"🏠", label:"Home" },
            { to:"/menu",  icon:"🍽️", label:"Menu" },
            { action:() => setCartOpen(true), icon:"🛒", label:"Cart", badge: totalItems },
            { to: user ? "/dashboard" : "/login", icon: user ? "👤" : "🔐", label: user ? "Profile" : "Login" },
          ].map((item, i) =>
            item.action ? (
              <div key={i} className="mnav" onClick={item.action}>
                <div className="mnav-i">{item.icon}</div>
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span style={{ position:"absolute", top:2, right:8, background:"var(--red)", color:"#fff", borderRadius:"99px", fontSize:".6rem", padding:"0 4px", fontWeight:700 }}>{item.badge}</span>
                )}
              </div>
            ) : (
              <Link key={i} to={item.to} className={`mnav${loc.pathname === item.to ? " active" : ""}`}>
                <div className="mnav-i">{item.icon}</div>
                <span>{item.label}</span>
              </Link>
            )
          )}
        </div>
      </nav>
    </>
  );
}
