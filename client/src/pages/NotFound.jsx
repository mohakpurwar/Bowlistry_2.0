import { useNavigate } from "react-router-dom";
export default function NotFound() {
  const nav = useNavigate();
  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", textAlign:"center", padding:"0 5%" }}>
      <div>
        <div style={{ fontSize:"6rem", marginBottom:20 }}>🥗</div>
        <h1 style={{ fontSize:"clamp(2rem,4vw,3.2rem)", fontWeight:800, letterSpacing:-2, marginBottom:14 }}>Page Not Found</h1>
        <p style={{ color:"var(--tm)", fontSize:".95rem", marginBottom:28, maxWidth:380, margin:"0 auto 28px" }}>
          Looks like this bowl got lost in transit. Let's get you back on track.
        </p>
        <div style={{ display:"flex", gap:12, justifyContent:"center", flexWrap:"wrap" }}>
          <button className="btn btn-p" onClick={() => nav("/")}>Go Home</button>
          <button className="btn btn-g" onClick={() => nav("/menu")}>View Menu</button>
        </div>
      </div>
    </div>
  );
}
