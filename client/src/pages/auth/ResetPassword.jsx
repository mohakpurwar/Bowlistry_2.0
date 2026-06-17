import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirm,  setConfirm]  = useState("");
  const [showP,    setShowP]    = useState(false);
  const [showC,    setShowC]    = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [done,     setDone]     = useState(false);
  const { updatePassword } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handle = async (ev) => {
    ev.preventDefault();
    if (password.length < 6)      { showToast("Min 6 characters", "warning"); return; }
    if (password !== confirm)     { showToast("Passwords do not match", "warning"); return; }
    setLoading(true);
    try {
      await updatePassword(password);
      setDone(true);
      showToast("Password updated! 🔐", "success");
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      showToast(err.message || "Update failed", "error");
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-l">
        <div style={{ width:"100%", maxWidth:420 }}>
          <Link to="/" className="auth-logo">🥗 Bowlistry</Link>
          {done ? (
            <div style={{ textAlign:"center" }}>
              <div style={{ fontSize:"4rem", marginBottom:16 }}>🔐</div>
              <h2 style={{ fontWeight:800, marginBottom:8 }}>Password updated!</h2>
              <p style={{ color:"var(--tm)", fontSize:".88rem", marginBottom:20 }}>Redirecting to login…</p>
            </div>
          ) : (
            <>
              <h1 className="auth-title">Set new password</h1>
              <p className="auth-sub">Choose a strong new password for your account</p>
              <form onSubmit={handle}>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <div className="iw">
                    <span className="ii">🔒</span>
                    <input className="form-input" type={showP ? "text" : "password"}
                      value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters" autoFocus />
                    <button type="button" className="ia" onClick={() => setShowP(s => !s)}>{showP ? "🙈" : "👁️"}</button>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm Password</label>
                  <div className="iw">
                    <span className="ii">🔒</span>
                    <input className="form-input" type={showC ? "text" : "password"}
                      value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat password" />
                    <button type="button" className="ia" onClick={() => setShowC(s => !s)}>{showC ? "🙈" : "👁️"}</button>
                  </div>
                </div>
                <button type="submit" className="btn btn-p" disabled={loading}
                  style={{ width:"100%", justifyContent:"center", marginTop:8, padding:"14px" }}>
                  {loading ? <><span className="spin" />Updating…</> : "Update Password →"}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
      {/* right side */}
      <div className="auth-r">
        <div style={{ position:"relative", zIndex:1, textAlign:"center" }}>
          <div style={{ fontSize:"5rem", marginBottom:20 }}>🔐</div>
          <h2 style={{ fontWeight:800, fontSize:"1.4rem", marginBottom:10 }}>Secure your account</h2>
          <p style={{ color:"var(--tm)", fontSize:".86rem", lineHeight:1.75, maxWidth:300 }}>
            Use a strong, unique password with a mix of letters, numbers, and symbols.
          </p>
        </div>
      </div>
    </div>
  );
}
