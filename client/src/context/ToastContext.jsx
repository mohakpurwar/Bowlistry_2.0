import { createContext, useContext, useState, useCallback, useRef } from "react";
const Ctx = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const n = useRef(0);

  const showToast = useCallback((msg, type="success") => {
    const id = ++n.current;
    setToasts(t => [...t.slice(-4), { id, msg, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  const colors = { success:"#22c55e", error:"#ef4444", warning:"#f59e0b", info:"#3b82f6" };

  return (
    <Ctx.Provider value={{ showToast }}>
      {children}
      <div style={{ position:"fixed", bottom:24, right:24, zIndex:9999, display:"flex", flexDirection:"column", gap:8, alignItems:"flex-end" }}>
        {toasts.map(t => (
          <div key={t.id} style={{ background:"var(--bg-2)", border:`1px solid ${colors[t.type]}40`, color:"var(--text)", padding:"12px 20px", borderRadius:"12px", fontSize:".84rem", fontWeight:600, display:"flex", alignItems:"center", gap:8, boxShadow:"0 8px 24px rgba(0,0,0,.4)", animation:"toastSlide .3s ease", maxWidth:320, borderLeft:`3px solid ${colors[t.type]}` }}>
            <span style={{ fontSize:"1rem" }}>{t.type==="success"?"✅":t.type==="error"?"❌":t.type==="warning"?"⚠️":"ℹ️"}</span>
            {t.msg}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export const useToast = () => useContext(Ctx);
