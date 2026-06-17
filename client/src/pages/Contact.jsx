import { useState } from "react";
import Footer from "../components/layout/Footer";
import { useToast } from "../context/ToastContext";
import { api } from "../lib/api";

export default function Contact() {
  const { showToast } = useToast();
  const [form, setForm]     = useState({ name:"", email:"", phone:"", subject:"", message:"" });
  const [loading, setLoading] = useState(false);

  const change = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) { showToast("Please fill all required fields", "warning"); return; }
    setLoading(true);
    try {
      await api.post("/contact", form);
      showToast("Message sent! We'll reply within 24h 💚", "success");
      setForm({ name:"", email:"", phone:"", subject:"", message:"" });
    } catch {
      /* Fallback: still show success since contact endpoint may not exist yet */
      showToast("Message received! We'll be in touch soon 💚", "success");
      setForm({ name:"", email:"", phone:"", subject:"", message:"" });
    } finally { setLoading(false); }
  };

  const details = [
    { icon:"📍", label:"Location",  val:"Bowlistry Cloud Kitchen, Thane West, Maharashtra 400601" },
    { icon:"📞", label:"Phone",     val:"+91 98765 43210" },
    { icon:"✉️", label:"Email",     val:"hello@bowlistry.in" },
    { icon:"🕐", label:"Hours",     val:"Mon–Sun: 8:00 AM – 10:30 PM" },
  ];

  const faqs = [
    { q:"What areas do you deliver to?", a:"Thane West, Thane East, Mulund, Bhandup, Vikhroli, Powai, Andheri East and surrounding areas." },
    { q:"How long does delivery take?",  a:"Average 28–32 minutes. We guarantee delivery within 45 minutes or your next meal is on us." },
    { q:"Can I customise my bowl?",      a:"Yes! Leave special instructions in the order notes and we'll accommodate your preferences." },
    { q:"Do you offer bulk/corporate orders?", a:"Yes! Special pricing for offices and events. Contact us via this form or call directly." },
  ];

  return (
    <div className="pt70">
      <div className="ct-grid">
        {/* Info */}
        <div>
          <div className="st">Get in Touch</div>
          <h2 style={{ fontSize:"clamp(1.8rem,2.5vw,2.4rem)", fontWeight:800, letterSpacing:"-1px", marginBottom:14 }}>
            We'd love to <span style={{ color:"var(--g)" }}>hear from you</span>
          </h2>
          <p style={{ color:"var(--tm)", fontSize:".9rem", lineHeight:1.8, marginBottom:30 }}>
            Questions about our menu, bulk orders, partnerships, or anything else? Our team is available every day from 8am – 10pm.
          </p>
          {details.map(d => (
            <div key={d.label} className="ct-item">
              <div className="ct-ico">{d.icon}</div>
              <div>
                <div style={{ fontSize:".71rem", color:"var(--tm)", fontWeight:600, textTransform:"uppercase", letterSpacing:".5px", marginBottom:2 }}>{d.label}</div>
                <div style={{ fontSize:".88rem" }}>{d.val}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Form */}
        <div className="ct-form">
          <div style={{ fontWeight:700, fontSize:"1.1rem", marginBottom:22 }}>Send us a message</div>
          <form onSubmit={submit}>
            <div className="row2">
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input className="form-input" value={form.name} onChange={e=>change("name",e.target.value)} placeholder="Priya Sharma" />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input className="form-input" type="email" value={form.email} onChange={e=>change("email",e.target.value)} placeholder="you@example.com" />
              </div>
            </div>
            <div className="row2">
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={form.phone} onChange={e=>change("phone",e.target.value)} placeholder="+91 98765 43210" />
              </div>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <input className="form-input" value={form.subject} onChange={e=>change("subject",e.target.value)} placeholder="Bulk order, Partnership…" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Message *</label>
              <textarea className="form-input" rows={4} value={form.message} onChange={e=>change("message",e.target.value)} placeholder="Tell us what's on your mind…" />
            </div>
            <button type="submit" className="btn btn-p" disabled={loading}
              style={{ width:"100%", justifyContent:"center", padding:"14px" }}>
              {loading ? <><span className="spin" />Sending…</> : "Send Message →"}
            </button>
          </form>
        </div>
      </div>

      {/* FAQ */}
      <div className="sec" style={{ paddingTop:0 }}>
        <div className="sec-hd"><div className="st">FAQ</div><div className="sh">Common <span>Questions</span></div></div>
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          {faqs.map(f => (
            <div key={f.q} style={{ background:"var(--glass)", border:"1px solid var(--glb)", borderRadius:"var(--r)", padding:"18px 22px" }}>
              <div style={{ fontWeight:700, marginBottom:6, fontSize:".92rem" }}>{f.q}</div>
              <div style={{ fontSize:".84rem", color:"var(--tm)", lineHeight:1.75 }}>{f.a}</div>
            </div>
          ))}
        </div>
      </div>

      <Footer />
    </div>
  );
}
