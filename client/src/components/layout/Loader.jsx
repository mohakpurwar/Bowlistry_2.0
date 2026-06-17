import { useState, useEffect } from "react";
export default function Loader() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => { const t = setTimeout(() => setHidden(true), 2100); return () => clearTimeout(t); }, []);
  return (
    <div className={`loader-wrap${hidden ? " hidden" : ""}`}>
      <div className="loader-logo">🥗 Bowlistry</div>
      <div className="loader-bar"><div className="loader-fill" /></div>
      <p style={{ color:"var(--tm)", fontSize:".8rem" }}>Preparing your healthy feast…</p>
    </div>
  );
}
