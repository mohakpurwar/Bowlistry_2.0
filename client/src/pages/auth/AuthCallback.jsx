import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import { useToast } from "../../context/ToastContext";

export default function AuthCallback() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  useEffect(() => {
    /* Supabase automatically processes the URL hash/code.
       We just wait for the session to settle then redirect. */
    const check = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();

      if (error) {
        showToast("Authentication failed — please try again", "error");
        navigate("/login", { replace: true });
        return;
      }

      if (session?.user) {
        /* Upsert profile row for Google users */
        const u = session.user;
        const name  = u.user_metadata?.full_name || u.user_metadata?.name || u.email?.split("@")[0] || "User";
        const phone = u.user_metadata?.phone || "";
        await supabase.from("profiles").upsert(
          { id: u.id, name, email: u.email, phone, role: "user" },
          { onConflict: "id" }
        );
        showToast(`Welcome, ${name.split(" ")[0]}! 🎉`, "success");
        navigate("/", { replace: true });
      } else {
        navigate("/login", { replace: true });
      }
    };

    /* Give Supabase a moment to exchange the code */
    const t = setTimeout(check, 800);
    return () => clearTimeout(t);
  }, [navigate, showToast]);

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:16 }}>
      <div style={{ width:56, height:56, border:"4px solid var(--gg)", borderTop:"4px solid var(--g)", borderRadius:"50%", animation:"spin .8s linear infinite" }} />
      <p style={{ color:"var(--tm)", fontSize:".9rem" }}>Completing sign-in…</p>
    </div>
  );
}
