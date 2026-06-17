import Footer from "../components/layout/Footer";

export default function About() {
  return (
    <div className="pt70">
      {/* Hero */}
      <div className="about-grid">
        <div className="about-img">
          <img src="https://images.unsplash.com/photo-1606787366850-de6330128bfc?w=800&q=80" alt="Kitchen" />
        </div>
        <div>
          <div className="st">Our Story</div>
          <h2 style={{ fontSize:"clamp(1.9rem,3vw,2.8rem)", fontWeight:800, letterSpacing:"-1.5px", lineHeight:1.1, marginBottom:18 }}>
            Born from a <span style={{ color:"var(--g)" }}>passion</span> for clean eating
          </h2>
          <p style={{ color:"var(--tm)", fontSize:"1rem", lineHeight:1.8, marginBottom:16 }}>
            Bowlistry started in a small Thane kitchen in 2022 with one mission: prove that healthy food can be ridiculously delicious.
          </p>
          <p style={{ color:"var(--tm)", fontSize:".88rem", lineHeight:1.85, marginBottom:28 }}>
            Our founder, Neha Kapoor, a certified nutritionist and fitness enthusiast, was tired of choosing between taste and nutrition. She assembled a team of chefs and dietitians, and together they created a menu where every calorie has a purpose — without sacrificing flavour.
            <br /><br />
            From humble beginnings with 20 orders a day, Bowlistry now fuels over 1,500 meals daily across Thane and Mumbai. Every bowl is made fresh to order, every ingredient sourced within 48 hours, and every recipe is nutritionist-approved.
          </p>
          <div className="mv-grid">
            <div className="mv-c">
              <div className="mv-l">Our Mission</div>
              <div className="mv-t">Make clean eating effortless and enjoyable — one bowl at a time.</div>
            </div>
            <div className="mv-c">
              <div className="mv-l">Our Vision</div>
              <div className="mv-t">A healthier India, one household at a time across every metro city.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="dark-sec">
        <div style={{ maxWidth:1200, margin:"0 auto" }}>
          <div style={{ textAlign:"center", marginBottom:40 }}>
            <div className="st">By the Numbers</div>
            <div className="sh">Our <span>Impact</span></div>
          </div>
          <div className="g4">
            {[["🍽️","1.5M+","Bowls delivered"],["🤝","50k+","Happy customers"],["👨‍🍳","12","Expert chefs"],["🌍","5","Cities & growing"]].map(([i,v,l])=>(
              <div key={l} className="nut-c"><div className="nut-i">{i}</div><div className="nut-v">{v}</div><div className="nut-l">{l}</div></div>
            ))}
          </div>
        </div>
      </div>

      {/* Values */}
      <div className="sec">
        <div className="sec-hd"><div className="st">What We Stand For</div><div className="sh">Our <span>Values</span></div></div>
        <div className="g3">
          {[
            { icon:"💚", title:"Transparency",   text:"Full ingredient lists, calorie counts, and allergen info on every item. No hidden anything." },
            { icon:"🌱", title:"Sustainability",  text:"100% compostable packaging. We've eliminated 4 tonnes of plastic since launch." },
            { icon:"🔬", title:"Science-Backed",  text:"Every recipe reviewed by our panel of registered dietitians before it hits the menu." },
          ].map(v=>(
            <div key={v.title} className="usp-c">
              <div className="usp-n" style={{ fontSize:"2rem" }}>{v.icon}</div>
              <div className="usp-t">{v.title}</div>
              <div className="usp-x">{v.text}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Team */}
      <div className="sec" style={{ paddingTop:0 }}>
        <div className="sec-hd"><div className="st">The People</div><div className="sh">Faces Behind <span>Your Bowl</span></div></div>
        <div className="g3">
          {[
            { name:"Neha Kapoor",  role:"Founder & Head Nutritionist", img:"https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80" },
            { name:"Arjun Desai",  role:"Executive Chef",               img:"https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&q=80" },
            { name:"Meera Pillai", role:"Head of Operations",           img:"https://images.unsplash.com/photo-1521252659862-eec69941b071?w=300&q=80" },
          ].map(t=>(
            <div key={t.name} style={{ textAlign:"center" }}>
              <div style={{ width:110, height:110, borderRadius:"50%", overflow:"hidden", margin:"0 auto 14px", border:"3px solid var(--gb)" }}>
                <img src={t.img} alt={t.name} style={{ width:"100%", height:"100%", objectFit:"cover" }} />
              </div>
              <div style={{ fontWeight:700, marginBottom:4 }}>{t.name}</div>
              <div style={{ fontSize:".8rem", color:"var(--tm)" }}>{t.role}</div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
