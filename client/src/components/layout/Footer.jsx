import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer>
      <div className="ft-grid">
        <div>
          <Link to="/" className="logo" style={{ display:"block", marginBottom:8 }}>Bowl<em>istry</em></Link>
          <p className="ft-bp">Nourishing Mumbai & Thane with clean, chef-crafted meals since 2022. Eat well. Live better.</p>
        </div>
        <div>
          <div className="ft-t">Quick Links</div>
          <ul className="ft-links">
            {[["Home","/"],["Menu","/menu"],["About","/about"],["Contact","/contact"]].map(([l,t])=>(
              <li key={t}><Link to={t}>{l}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <div className="ft-t">Categories</div>
          <ul className="ft-links">
            {["Salads","Shakes","Bowls","Wraps"].map(c=>(
              <li key={c}><Link to={`/menu?cat=${c}`}>{c}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <div className="ft-t">Contact</div>
          <ul className="ft-links">
            <li><a>📍 Thane West, Mumbai 400601</a></li>
            <li><a>📞 +91 98765 43210</a></li>
            <li><a>✉️ hello@bowlistry.in</a></li>
            <li><a>🕐 8AM – 10:30PM daily</a></li>
          </ul>
        </div>
      </div>
      <div className="ft-bot">
        © 2025 Bowlistry Cloud Kitchen · Crafted with 💚 in Mumbai ·{" "}
        <a href="#" style={{ color:"var(--td)", textDecoration:"none" }}>Privacy</a> ·{" "}
        <a href="#" style={{ color:"var(--td)", textDecoration:"none" }}>Terms</a>
      </div>
    </footer>
  );
}
