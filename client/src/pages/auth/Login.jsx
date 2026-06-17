import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

/* ── tiny inline styles shared across both pages ── */
const card = { width:"100%", maxWidth:440 };
const divStyle = {
  display:"flex", alignItems:"center", gap:14, margin:"20px 0",
  color:"var(--td)", fontSize:".78rem",
};
const lineStyle = { flex:1, height:1, background:"var(--glb)" };

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
      <path fill="none" d="M0 0h48v48H0z"/>
    </svg>
  );
}

export default function Login() {
  const [form,     setForm]     = useState({ email:"", password:"" });
  const [errors,   setErrors]   = useState({});
  const [loading,  setLoading]  = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent,  setForgotSent]  = useState(false);

  const { login, loginWithGoogle, forgotPassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  const change = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: "" })); };

  const validate = () => {
    const e = {};
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email address";
    if (!form.password) e.password = "Password is required";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleLogin = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await login({ email: form.email, password: form.password });
      showToast("Welcome back! 🎉", "success");
      navigate(from, { replace: true });
    } catch (err) {
      const msg = err.message || "Login failed";
      if (msg.toLowerCase().includes("invalid")) setErrors({ password: "Incorrect email or password" });
      else showToast(msg, "error");
    } finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setGLoading(true);
    try {
      await loginWithGoogle();
      /* browser redirects — no further action needed */
    } catch (err) {
      showToast(err.message || "Google login failed", "error");
      setGLoading(false);
    }
  };

  const handleForgot = async (ev) => {
    ev.preventDefault();
    if (!/\S+@\S+\.\S+/.test(forgotEmail)) { showToast("Enter a valid email", "warning"); return; }
    setLoading(true);
    try {
      await forgotPassword(forgotEmail);
      setForgotSent(true);
      showToast("Reset link sent — check your inbox 📧", "success");
    } catch (err) {
      showToast(err.message || "Failed to send reset link", "error");
    } finally { setLoading(false); }
  };

  /* ── Forgot-password sub-view ── */
  if (forgotMode) return (
    <div className="auth-page">
      <div className="auth-l">
        <div style={card}>
          <Link to="/" className="auth-logo">🥗 Bowlistry</Link>

          {!forgotSent ? (
            <>
              <div style={{ marginBottom:8 }}>
                <button onClick={() => setForgotMode(false)}
                  style={{ background:"none", border:"none", color:"var(--g)", cursor:"pointer", fontSize:".84rem", display:"flex", alignItems:"center", gap:5, padding:0, fontFamily:"'Poppins',sans-serif" }}>
                  ← Back to login
                </button>
              </div>
              <h1 className="auth-title">Forgot password?</h1>
              <p className="auth-sub">Enter your email and we'll send you a reset link.</p>
              <form onSubmit={handleForgot}>
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div className="iw">
                    <span className="ii">✉️</span>
                    <input className="form-input" type="email" value={forgotEmail}
                      onChange={e => setForgotEmail(e.target.value)} placeholder="you@example.com" autoFocus />
                  </div>
                </div>
                <button type="submit" className="btn btn-p w100 mt4" disabled={loading} style={{ width:"100%", justifyContent:"center", marginTop:16 }}>
                  {loading ? <><span className="spin" />Sending…</> : "Send Reset Link"}
                </button>
              </form>
            </>
          ) : (
            <div style={{ textAlign:"center" }}>
              <div style={{ fontSize:"4rem", marginBottom:16 }}>📧</div>
              <h2 style={{ fontWeight:800, marginBottom:8 }}>Check your inbox</h2>
              <p style={{ color:"var(--tm)", fontSize:".88rem", lineHeight:1.7 }}>
                We sent a password reset link to <strong style={{ color:"var(--t)" }}>{forgotEmail}</strong>
              </p>
              <button onClick={() => { setForgotMode(false); setForgotSent(false); }}
                className="btn btn-g" style={{ marginTop:24, width:"100%", justifyContent:"center" }}>
                Back to Login
              </button>
            </div>
          )}
        </div>
      </div>
      <AuthRightPanel title="Healthy food, fast." sub="Fresh bowls & shakes delivered in 30 minutes." />
    </div>
  );

  /* ── Main login view ── */
  return (
    <div className="auth-page">
      <div className="auth-l">
        <div style={card}>
          <Link to="/" className="auth-logo">🥗 Bowlistry</Link>
          <h1 className="auth-title">Welcome back 👋</h1>
          <p className="auth-sub">Sign in to order your favourite healthy meals</p>

          {/* Google Button */}
          <button className="btn btn-g w100" onClick={handleGoogle} disabled={gLoading}
            style={{ width:"100%", justifyContent:"center", borderRadius:12, padding:"13px 24px", fontSize:".9rem" }}>
            {gLoading ? <><span className="spin" />Connecting…</> : <><GoogleIcon />Continue with Google</>}
          </button>

          <div style={divStyle}>
            <div style={lineStyle} /><span>or sign in with email</span><div style={lineStyle} />
          </div>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <div className="iw">
                <span className="ii">✉️</span>
                <input className={`form-input${errors.email ? " err" : ""}`} type="email"
                  value={form.email} onChange={e => change("email", e.target.value)}
                  placeholder="you@example.com" autoComplete="email" />
              </div>
              {errors.email && <div className="form-err">⚠ {errors.email}</div>}
            </div>

            <div className="form-group">
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 }}>
                <label className="form-label" style={{ margin:0 }}>Password</label>
                <button type="button" onClick={() => setForgotMode(true)}
                  style={{ background:"none", border:"none", color:"var(--g)", fontSize:".76rem", cursor:"pointer", fontFamily:"'Poppins',sans-serif", fontWeight:600 }}>
                  Forgot password?
                </button>
              </div>
              <div className="iw">
                <span className="ii">🔒</span>
                <input className={`form-input${errors.password ? " err" : ""}`}
                  type={showPass ? "text" : "password"}
                  value={form.password} onChange={e => change("password", e.target.value)}
                  placeholder="Your password" autoComplete="current-password" />
                <button type="button" className="ia" onClick={() => setShowPass(s => !s)}>{showPass ? "🙈" : "👁️"}</button>
              </div>
              {errors.password && <div className="form-err">⚠ {errors.password}</div>}
            </div>

            <button type="submit" className="btn btn-p w100" disabled={loading}
              style={{ width:"100%", justifyContent:"center", marginTop:8, padding:"14px" }}>
              {loading ? <><span className="spin" />Signing in…</> : "Sign In →"}
            </button>
          </form>

          <p className="auth-sw" style={{ marginTop:20 }}>
            Don't have an account? <Link to="/register">Create one free</Link>
          </p>
        </div>
      </div>
      <AuthRightPanel title="Fuel Your Body Right" sub="50,000+ happy customers trust Bowlistry for fresh, nutritionist-approved meals delivered in 30 minutes." />
    </div>
  );
}

/* ── Shared decorative right panel ── */
function AuthRightPanel({ title, sub }) {
  return (
    <div className="auth-r">
      <div style={{ position:"relative", zIndex:1, textAlign:"center", maxWidth:380 }}>
        <div style={{ borderRadius:20, overflow:"hidden", boxShadow:"0 24px 80px rgba(0,0,0,.5)", marginBottom:28 }}>
          <img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80"
            alt="Healthy food" style={{ width:"100%", height:300, objectFit:"cover", display:"block" }} />
        </div>
        <h2 style={{ fontSize:"1.45rem", fontWeight:800, marginBottom:10 }}>
          {title.split(" ").map((w, i) =>
            i === title.split(" ").length - 1
              ? <span key={i} style={{ color:"var(--g)" }}> {w}</span>
              : <span key={i}>{w} </span>
          )}
        </h2>
        <p style={{ color:"var(--tm)", fontSize:".86rem", lineHeight:1.7 }}>{sub}</p>
        {/* Floating stat cards */}
        <div style={{ display:"flex", justifyContent:"center", gap:12, marginTop:20, flexWrap:"wrap" }}>
          {[["50k+","Customers"],["4.9★","Rating"],["30min","Delivery"]].map(([v,l]) => (
            <div key={l} style={{ background:"rgba(15,23,42,.8)", border:"1px solid var(--glb)", borderRadius:12, padding:"10px 18px", backdropFilter:"blur(10px)" }}>
              <div style={{ fontWeight:800, color:"var(--g)", fontSize:"1rem" }}>{v}</div>
              <div style={{ fontSize:".7rem", color:"var(--tm)" }}>{l}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
