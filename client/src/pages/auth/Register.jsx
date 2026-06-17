import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import OtpInput from "../../components/ui/OtpInput";

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
    </svg>
  );
}

const STEPS = ["Your Details", "Verify Email", "All Done!"];

function StepBar({ current }) {
  return (
    <div className="steps" style={{ marginBottom:24 }}>
      {STEPS.map((label, i) => (
        <div key={label} style={{ display:"flex", alignItems:"center", gap:8, flex: i < STEPS.length - 1 ? 1 : "none" }}>
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
            <div className={`step-d ${i < current ? "done" : i === current ? "active" : "pending"}`}>
              {i < current ? "✓" : i + 1}
            </div>
            <span style={{ fontSize:".62rem", color: i === current ? "var(--g)" : "var(--td)", fontWeight: i === current ? 600 : 400, whiteSpace:"nowrap" }}>{label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div className="step-l" style={{ marginBottom:16 }}>
              <div className="step-lf" style={{ width: i < current ? "100%" : "0%" }} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function Register() {
  const [step,     setStep]     = useState(0);
  const [form,     setForm]     = useState({ name:"", email:"", password:"", phone:"" });
  const [errors,   setErrors]   = useState({});
  const [otp,      setOtp]      = useState("");
  const [otpErr,   setOtpErr]   = useState("");
  const [loading,  setLoading]  = useState(false);
  const [gLoading, setGLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [showConf, setShowConf] = useState(false);
  const [confirm,  setConfirm]  = useState("");
  const [resendCount, setResendCount] = useState(0);

  const { register, loginWithGoogle, verifyEmailOtp, resendVerificationEmail } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const change = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: "" })); };

  const validate = () => {
    const e = {};
    if (!form.name.trim())           e.name     = "Full name is required";
    if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Enter a valid email address";
    if (form.phone && !/^[6-9]\d{9}$/.test(form.phone)) e.phone = "Enter a valid 10-digit Indian mobile number";
    if (form.password.length < 6)    e.password = "Password must be at least 6 characters";
    if (confirm !== form.password)   e.confirm  = "Passwords do not match";
    setErrors(e);
    return !Object.keys(e).length;
  };

  /* ── Step 0: Register ── */
  const handleRegister = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const data = await register({ name: form.name, email: form.email, password: form.password, phone: form.phone });
      if (data.user && !data.user.confirmed_at) {
        /* email not yet confirmed — show OTP step */
        setStep(1);
        showToast("Check your email for a 6-digit code 📧", "success");
      } else {
        /* Supabase auto-confirmed (e.g. on localhost) */
        setStep(2);
        showToast("Account created! Welcome to Bowlistry 🎉", "success");
        setTimeout(() => navigate("/"), 2000);
      }
    } catch (err) {
      const msg = err.message || "Registration failed";
      if (msg.toLowerCase().includes("already registered") || msg.toLowerCase().includes("already been registered")) {
        setErrors({ email: "This email is already registered" });
      } else {
        showToast(msg, "error");
      }
    } finally { setLoading(false); }
  };

  /* ── Step 1: Verify OTP ── */
  const handleVerify = async (ev) => {
    ev.preventDefault();
    if (otp.length < 6) { setOtpErr("Enter the full 6-digit code"); return; }
    setOtpErr("");
    setLoading(true);
    try {
      await verifyEmailOtp(form.email, otp);
      setStep(2);
      showToast("Email verified! Welcome to Bowlistry 🎉", "success");
      setTimeout(() => navigate("/"), 1800);
    } catch (err) {
      setOtpErr(err.message?.includes("expired") ? "Code expired — request a new one" : "Incorrect code, please try again");
    } finally { setLoading(false); }
  };

  const handleResend = async () => {
    try {
      await resendVerificationEmail(form.email);
      setResendCount(c => c + 1);
      showToast("New code sent to your email 📧");
      setOtp(""); setOtpErr("");
    } catch (err) { showToast(err.message || "Failed to resend", "error"); }
  };

  /* ── Google ── */
  const handleGoogle = async () => {
    setGLoading(true);
    try { await loginWithGoogle(); }
    catch (err) { showToast(err.message || "Google sign-up failed", "error"); setGLoading(false); }
  };

  return (
    <div className="auth-page">
      {/* LEFT — form */}
      <div className="auth-l">
        <div style={{ width:"100%", maxWidth:440 }}>
          <Link to="/" className="auth-logo">🥗 Bowlistry</Link>
          <StepBar current={step} />

          {/* ── STEP 0: Details ── */}
          {step === 0 && (
            <>
              <h1 className="auth-title">Create your account</h1>
              <p className="auth-sub">Join 50,000+ healthy eaters across Mumbai & Thane</p>

              {/* Google sign-up */}
              <button className="btn btn-g w100" onClick={handleGoogle} disabled={gLoading}
                style={{ width:"100%", justifyContent:"center", borderRadius:12, padding:"13px 24px", fontSize:".9rem" }}>
                {gLoading ? <><span className="spin" />Connecting…</> : <><GoogleIcon />Sign up with Google</>}
              </button>

              <div style={{ display:"flex", alignItems:"center", gap:14, margin:"18px 0", color:"var(--td)", fontSize:".78rem" }}>
                <div style={{ flex:1, height:1, background:"var(--glb)" }} />
                <span>or register with email</span>
                <div style={{ flex:1, height:1, background:"var(--glb)" }} />
              </div>

              <form onSubmit={handleRegister}>
                {/* Name */}
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <div className="iw">
                    <span className="ii">👤</span>
                    <input className={`form-input${errors.name ? " err" : ""}`}
                      value={form.name} onChange={e => change("name", e.target.value)}
                      placeholder="Priya Sharma" autoComplete="name" />
                  </div>
                  {errors.name && <div className="form-err">⚠ {errors.name}</div>}
                </div>

                {/* Email */}
                <div className="form-group">
                  <label className="form-label">Email Address *</label>
                  <div className="iw">
                    <span className="ii">✉️</span>
                    <input className={`form-input${errors.email ? " err" : ""}`} type="email"
                      value={form.email} onChange={e => change("email", e.target.value)}
                      placeholder="you@example.com" autoComplete="email" />
                  </div>
                  {errors.email && <div className="form-err">⚠ {errors.email}</div>}
                </div>

                {/* Phone */}
                <div className="form-group">
                  <label className="form-label">Phone Number <span style={{ color:"var(--td)", fontWeight:400 }}>(optional)</span></label>
                  <div className="iw">
                    <span className="ii">📱</span>
                    <input className={`form-input${errors.phone ? " err" : ""}`}
                      value={form.phone} onChange={e => change("phone", e.target.value.replace(/\D/g,"").slice(0,10))}
                      placeholder="98765 43210" inputMode="numeric" />
                  </div>
                  {errors.phone && <div className="form-err">⚠ {errors.phone}</div>}
                </div>

                {/* Password row */}
                <div className="row2">
                  <div className="form-group">
                    <label className="form-label">Password *</label>
                    <div className="iw">
                      <span className="ii">🔒</span>
                      <input className={`form-input${errors.password ? " err" : ""}`}
                        type={showPass ? "text" : "password"}
                        value={form.password} onChange={e => change("password", e.target.value)}
                        placeholder="Min 6 chars" autoComplete="new-password" />
                      <button type="button" className="ia" onClick={() => setShowPass(s => !s)}>{showPass ? "🙈" : "👁️"}</button>
                    </div>
                    {errors.password && <div className="form-err">⚠ {errors.password}</div>}
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm *</label>
                    <div className="iw">
                      <span className="ii">🔒</span>
                      <input className={`form-input${errors.confirm ? " err" : ""}`}
                        type={showConf ? "text" : "password"}
                        value={confirm} onChange={e => { setConfirm(e.target.value); setErrors(er => ({ ...er, confirm:"" })); }}
                        placeholder="Repeat" autoComplete="new-password" />
                      <button type="button" className="ia" onClick={() => setShowConf(s => !s)}>{showConf ? "🙈" : "👁️"}</button>
                    </div>
                    {errors.confirm && <div className="form-err">⚠ {errors.confirm}</div>}
                  </div>
                </div>

                {/* Password strength */}
                {form.password && (
                  <PasswordStrength password={form.password} />
                )}

                <button type="submit" className="btn btn-p" disabled={loading}
                  style={{ width:"100%", justifyContent:"center", marginTop:12, padding:"14px" }}>
                  {loading ? <><span className="spin" />Creating account…</> : "Create Account →"}
                </button>
              </form>

              <p className="auth-sw" style={{ marginTop:18 }}>
                Already have an account? <Link to="/login">Sign in</Link>
              </p>
            </>
          )}

          {/* ── STEP 1: OTP Verify ── */}
          {step === 1 && (
            <>
              <div className="vi" style={{ marginTop:8 }}>📧</div>
              <h1 className="auth-title" style={{ textAlign:"center" }}>Check your email</h1>
              <p className="auth-sub" style={{ textAlign:"center" }}>
                We sent a 6-digit code to<br />
                <strong style={{ color:"var(--t)" }}>{form.email}</strong>
              </p>

              <form onSubmit={handleVerify}>
                <OtpInput value={otp} onChange={v => { setOtp(v); setOtpErr(""); }} />
                {otpErr && (
                  <div style={{ textAlign:"center", color:"var(--red)", fontSize:".78rem", marginTop:6 }}>⚠ {otpErr}</div>
                )}

                <button type="submit" className="btn btn-p" disabled={loading || otp.length < 6}
                  style={{ width:"100%", justifyContent:"center", marginTop:16, padding:"14px" }}>
                  {loading ? <><span className="spin" />Verifying…</> : "Verify & Continue →"}
                </button>
              </form>

              <div style={{ textAlign:"center", marginTop:18, fontSize:".82rem", color:"var(--tm)" }}>
                Didn't receive the code?{" "}
                <button onClick={handleResend}
                  style={{ background:"none", border:"none", color:"var(--g)", fontWeight:600, cursor:"pointer", fontFamily:"'Poppins',sans-serif", fontSize:".82rem" }}>
                  Resend{resendCount > 0 ? ` (${resendCount})` : ""}
                </button>
              </div>

              <div style={{ textAlign:"center", marginTop:10, fontSize:".78rem", color:"var(--td)" }}>
                Wrong email?{" "}
                <button onClick={() => { setStep(0); setOtp(""); }}
                  style={{ background:"none", border:"none", color:"var(--g)", fontWeight:600, cursor:"pointer", fontFamily:"'Poppins',sans-serif", fontSize:".78rem" }}>
                  Go back
                </button>
              </div>
            </>
          )}

          {/* ── STEP 2: Done ── */}
          {step === 2 && (
            <div style={{ textAlign:"center", padding:"20px 0" }}>
              <div style={{ width:88, height:88, borderRadius:"50%", background:"linear-gradient(135deg,var(--gd),var(--g))", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"2.4rem", margin:"0 auto 22px", animation:"popIn .5s cubic-bezier(.34,1.56,.64,1)" }}>
                🎉
              </div>
              <h1 className="auth-title">You're in!</h1>
              <p className="auth-sub">Welcome to Bowlistry, {form.name?.split(" ")[0]}! Redirecting you now…</p>
              <div style={{ display:"flex", justifyContent:"center", marginTop:16 }}>
                <div className="spin" style={{ width:28, height:28 }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* RIGHT — decorative */}
      <div className="auth-r">
        <div style={{ position:"relative", zIndex:1, textAlign:"center", maxWidth:380 }}>
          <div style={{ borderRadius:20, overflow:"hidden", boxShadow:"0 24px 80px rgba(0,0,0,.5)", marginBottom:28 }}>
            <img src="https://images.unsplash.com/photo-1546793665-c74683f339c1?w=600&q=80"
              alt="Poke Bowl" style={{ width:"100%", height:300, objectFit:"cover", display:"block" }} />
          </div>
          <h2 style={{ fontSize:"1.45rem", fontWeight:800, marginBottom:10 }}>
            Start your <span style={{ color:"var(--g)" }}>healthy journey</span>
          </h2>
          <p style={{ color:"var(--tm)", fontSize:".86rem", lineHeight:1.75 }}>
            Fresh, nutritionist-approved meals crafted daily and delivered hot to your door in under 30 minutes.
          </p>
          <div style={{ display:"flex", flexDirection:"column", gap:10, marginTop:22 }}>
            {[
              { icon:"🥗", text:"Chef-crafted, nutritionist-approved recipes" },
              { icon:"⚡", text:"Delivered in 30 minutes, guaranteed" },
              { icon:"💪", text:"Full macro info on every single item" },
            ].map(f => (
              <div key={f.text} style={{ display:"flex", alignItems:"center", gap:12, background:"rgba(15,23,42,.7)", borderRadius:12, padding:"11px 16px", border:"1px solid var(--glb)", textAlign:"left" }}>
                <span style={{ fontSize:"1.2rem", flexShrink:0 }}>{f.icon}</span>
                <span style={{ fontSize:".82rem", color:"var(--tm)" }}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Password strength meter ── */
function PasswordStrength({ password }) {
  const checks = [
    { label:"8+ chars",      ok: password.length >= 8 },
    { label:"Uppercase",     ok: /[A-Z]/.test(password) },
    { label:"Number",        ok: /\d/.test(password) },
    { label:"Special char",  ok: /[^A-Za-z0-9]/.test(password) },
  ];
  const score = checks.filter(c => c.ok).length;
  const colors = ["#ef4444","#f59e0b","#f59e0b","#22c55e","#22c55e"];
  const labels = ["","Weak","Fair","Good","Strong"];

  return (
    <div style={{ marginBottom:12 }}>
      <div style={{ display:"flex", gap:4, marginBottom:5 }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{ flex:1, height:3, borderRadius:99, background: i < score ? colors[score] : "var(--bg3)", transition:"background .3s" }} />
        ))}
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
          {checks.map(c => (
            <span key={c.label} style={{ fontSize:".67rem", color: c.ok ? "var(--g)" : "var(--td)", display:"flex", alignItems:"center", gap:3 }}>
              {c.ok ? "✓" : "○"} {c.label}
            </span>
          ))}
        </div>
        <span style={{ fontSize:".72rem", fontWeight:700, color: colors[score] || "var(--td)" }}>{labels[score]}</span>
      </div>
    </div>
  );
}
