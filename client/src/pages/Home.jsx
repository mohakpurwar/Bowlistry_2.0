import { useNavigate } from "react-router-dom";
import { menuItems, categories, reviews, galleryImages } from "../data/menuData";
import { FoodCard } from "../components/menu/FoodCards";
import Footer from "../components/layout/Footer";

export default function Home() {
  const nav = useNavigate();
  return (
    <div className="pt70">
      {/* HERO */}
      <section className="hero">
        <div className="h-bg" />
        <div className="h-grid">
          <div>
            <div className="h-tag"><div className="dot" />🌿 100% Clean & Healthy Food</div>
            <h1 className="h-h">Fuel Your<br /><span className="acc">Body Right</span></h1>
            <p className="h-p">Chef-crafted, nutritionist-approved bowls, shakes & wraps — delivered in 30 minutes. Mumbai & Thane's favourite cloud kitchen.</p>
            <div className="h-acts">
              <button className="btn btn-p btn-lg" onClick={() => nav("/menu")}>Order Now →</button>
              <button className="btn btn-g btn-lg" onClick={() => nav("/about")}>Our Story</button>
            </div>
            <div className="h-stats">
              {[["50k+","Happy Customers"],["4.9★","Rating"],["30min","Delivery"]].map(([n,l]) => (
                <div key={l}><div className="sn">{n}</div><div className="sl">{l}</div></div>
              ))}
            </div>
          </div>
          <div className="h-vis">
            <div className="h-iw"><img src="https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80" alt="Healthy Bowl" /></div>
            <div className="fc c1"><div className="fi g">🥗</div><div><div className="fv">Freshly Made</div><div className="fl">Every bowl to order</div></div></div>
            <div className="fc c2"><div className="fi a">⚡</div><div><div className="fv">28 min ETA</div><div className="fl">Live tracking</div></div></div>
            <div className="fc c3"><div className="fi b">💪</div><div><div className="fv">32g Protein</div><div className="fl">Bowl average</div></div></div>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <div className="sec">
        <div className="sec-hd"><div className="st">Browse</div><div className="sh">What Are You <span>Craving?</span></div></div>
        <div className="g4">
          {categories.map(c => (
            <div key={c.name} className="cat-c" onClick={() => nav(`/menu?cat=${c.name}`)}>
              <img className="cat-c img" src={c.img} alt={c.name} style={{ width:80, height:80, borderRadius:"50%", objectFit:"cover", margin:"0 auto 11px", border:"2px solid var(--gb)", transition:"transform .4s", display:"block" }} />
              <div className="cat-cn">{c.name}</div>
              <div className="cat-cc">{c.count} items</div>
            </div>
          ))}
        </div>
      </div>

      {/* TRENDING */}
      <div className="sec">
        <div className="sec-hd" style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-end", flexWrap:"wrap", gap:12 }}>
          <div><div className="st">Trending Now</div><div className="sh">Most <span>Loved</span> Bowls</div></div>
          <button className="btn btn-g btn-sm" onClick={() => nav("/menu")}>View Full Menu →</button>
        </div>
        <div className="g3">{menuItems.slice(0,6).map(item => <FoodCard key={item.id} item={item} />)}</div>
      </div>

      {/* NUTRITION */}
      <div className="dark-sec">
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <div className="sec-hd" style={{ textAlign:"center" }}>
            <div className="st">Nutrition</div><div className="sh">Every Bite <span>Counts</span></div>
            <div className="ss">We obsess over macros so you don't have to</div>
          </div>
          <div className="g4">
            {[["🥩","28–45g","Protein per bowl"],["🔥","350–550","Calories per meal"],["🌾","<30g","Net carbs avg"],["🫒","100%","Cold-pressed oils"]].map(([i,v,l]) => (
              <div key={l} className="nut-c"><div className="nut-i">{i}</div><div className="nut-v">{v}</div><div className="nut-l">{l}</div></div>
            ))}
          </div>
        </div>
      </div>

      {/* WHY US */}
      <div className="sec">
        <div className="sec-hd"><div className="st">Why Bowlistry</div><div className="sh">The <span>Difference</span></div></div>
        <div className="g3">
          {[["01","Farm-to-Bowl Fresh","Daily-sourced ingredients. No freezing, no shortcuts."],["02","Macro-Tracked Meals","Calorie-counted, nutritionist-reviewed meals."],["03","30-Min Guarantee","Hot, fresh, perfectly packed — every time."]].map(([n,t,x]) => (
            <div key={n} className="usp-c"><div className="usp-n">{n}</div><div className="usp-t">{t}</div><div className="usp-x">{x}</div></div>
          ))}
        </div>
      </div>

      {/* REVIEWS */}
      <div className="sec">
        <div className="sec-hd" style={{ textAlign:"center" }}><div className="st">Reviews</div><div className="sh">Loved by <span>50,000+</span></div></div>
        <div className="g3">
          {reviews.map(r => (
            <div key={r.id} className="rev-c">
              <div className="rev-s">{"★".repeat(r.rating)}</div>
              <div className="rev-t">"{r.text}"</div>
              <div className="rev-a"><img src={r.avatar} alt={r.name} /><div><div className="rev-n">{r.name}</div><div className="rev-l">{r.location}</div></div></div>
            </div>
          ))}
        </div>
      </div>

      {/* GALLERY */}
      <div className="sec">
        <div className="sec-hd"><div className="st">Gallery</div><div className="sh">Fresh From <span>Our Kitchen</span></div></div>
        <div className="gal-grid">
          {galleryImages.map((g,i) => (
            <div key={i} className="gal-i"><img src={g.src} alt={g.label} loading="lazy" /><div className="gal-ov"><span>{g.label}</span></div></div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
