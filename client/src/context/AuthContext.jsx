import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { supabase } from "../lib/supabase";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async (uid) => {
    if (!uid) return null;
    const { data, error } = await supabase.from("profiles").select("*").eq("id", uid).single();
    if (!error && data) setProfile(data);
    return data;
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) fetchProfile(u.id);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null;
      setUser(u);
      if (u) fetchProfile(u.id);
      else { setUser(null); setProfile(null); }
    });
    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const register = async ({ name, email, password, phone = "" }) => {
    const { data, error } = await supabase.auth.signUp({
      email, password,
      options: { data: { name, phone }, emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) throw error;
    if (data.user) {
      await supabase.from("profiles").upsert({ id: data.user.id, name, email, phone, role: "user" }, { onConflict: "id" });
    }
    return data;
  };

  const login = async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const loginWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback`, queryParams: { access_type: "offline", prompt: "consent" } },
    });
    if (error) throw error;
  };

  const resendVerificationEmail = async (email) => {
    const { error } = await supabase.auth.resend({ type: "signup", email });
    if (error) throw error;
  };

  const verifyEmailOtp = async (email, token) => {
    const { data, error } = await supabase.auth.verifyOtp({ email, token, type: "signup" });
    if (error) throw error;
    return data;
  };

  const forgotPassword = async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
    if (error) throw error;
  };

  const updatePassword = async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
  };

  const updateProfile = async (updates) => {
    if (!user) throw new Error("Not authenticated");
    const { data, error } = await supabase.from("profiles").update(updates).eq("id", user.id).select().single();
    if (error) throw error;
    setProfile(data);
    return data;
  };

  const logout = async () => { await supabase.auth.signOut(); setUser(null); setProfile(null); };

  const displayUser = user ? {
    ...user,
    name:   profile?.name  || user.user_metadata?.name  || user.email?.split("@")[0] || "User",
    phone:  profile?.phone || user.user_metadata?.phone || "",
    avatar: profile?.avatar_url || user.user_metadata?.avatar_url || "",
    role:   profile?.role  || "user",
    isEmailVerified: !!user.email_confirmed_at,
  } : null;

  return (
    <AuthCtx.Provider value={{ user: displayUser, rawUser: user, profile, loading, register, login, loginWithGoogle, resendVerificationEmail, verifyEmailOtp, forgotPassword, updatePassword, updateProfile, logout, refreshProfile: () => user && fetchProfile(user.id) }}>
      {children}
    </AuthCtx.Provider>
  );
}

export const useAuth = () => useContext(AuthCtx);
