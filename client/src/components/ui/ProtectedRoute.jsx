import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const loc = useLocation();

  if (loading) return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div className="spin" style={{ width:40, height:40 }} />
    </div>
  );

  if (!user) return <Navigate to="/login" state={{ from: loc }} replace />;
  return children;
}
