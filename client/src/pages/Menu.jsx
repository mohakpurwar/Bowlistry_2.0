import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { menuItems } from "../data/menuData";
import { MenuCard } from "../components/menu/FoodCards";
import Footer from "../components/layout/Footer";

const CATS = ["All","Salads","Shakes","Bowls","Wraps"];
const ICONS = { All:"🌟", Salads:"🥗", Shakes:"🥤", Bowls:"🍲", Wraps:"🌯" };

export default function Menu() {
  const [sp, setSp] = useSearchParams();
  const [filter, setFilter] = useState(sp.get("cat") || "All");
  const [search, setSearch] = useState(sp.get("q") || "");

  useEffect(() => { const c=sp.get("cat"); const q=sp.get("q"); if(c) setFilter(c); if(q) setSearch(q); }, [sp]);

  const apply = (cat) => { setFilter(cat); setSp(cat!=="All"?{cat}:{}); };

  const filtered = menuItems.filter(item => {
    const mc = filter==="All" || item.category===filter;
    const ms = !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.desc.toLowerCase().includes(search.toLowerCase());
    return mc && ms;
  });

  return (
    <div>
      <div className="menu-layout">
        <aside className="m-sb">
          <div className="m-sbh">📋 Categories</div>
          <div className="m-sbn">
            {CATS.map(cat => (
              <div key={cat} className={`m-sbi${filter===cat?" active":""}`} onClick={() => apply(cat)}>
                <span>{ICONS[cat]}</span>{cat==="All"?"All Items":cat}
              </div>
            ))}
          </div>
        </aside>
        <div>
          <div className="m-search">
            <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" style={{ color:"var(--td)", flexShrink:0 }}><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search salads, bowls, wraps…" />
            {search && <button onClick={()=>setSearch("")} style={{ background:"none",border:"none",color:"var(--tm)",cursor:"pointer",fontSize:"1.1rem" }}>✕</button>}
          </div>
          <div className="ftabs">
            {CATS.map(cat => (
              <button key={cat} className={`ftab${filter===cat?" active":""}`} onClick={() => apply(cat)}>{ICONS[cat]} {cat}</button>
            ))}
          </div>
          <div style={{ marginBottom:16, fontSize:".81rem", color:"var(--tm)" }}>
            {filtered.length} item{filtered.length!==1?"s":""} found
            {filter!=="All"&&<span> in <strong style={{color:"var(--g)"}}>{filter}</strong></span>}
            {search&&<span> for "<strong style={{color:"var(--g)"}}>{search}</strong>"</span>}
          </div>
          <div className="m-grid">
            {filtered.length===0
              ? <div className="m-empty"><div style={{fontSize:"2.5rem",marginBottom:10}}>🥗</div><div style={{fontWeight:600,marginBottom:5}}>No items found</div><div style={{fontSize:".82rem",color:"var(--td)"}}>Try a different search or category</div></div>
              : filtered.map(item => <MenuCard key={item.id} item={item} />)}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
