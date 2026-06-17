import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { AuthProvider }  from "./context/AuthContext";
import { CartProvider }  from "./context/CartContext";
import { ToastProvider } from "./context/ToastContext";

import Loader   from "./components/layout/Loader";
import Header   from "./components/layout/Header";
import ProtectedRoute from "./components/ui/ProtectedRoute";

// Pages
import Home         from "./pages/Home";
import Menu         from "./pages/Menu";
import About        from "./pages/About";
import Contact      from "./pages/Contact";
import Checkout     from "./pages/Checkout";
import OrderSuccess from "./pages/OrderSuccess";
import NotFound     from "./pages/NotFound";

// Auth pages
import Login         from "./pages/auth/Login";
import Register      from "./pages/auth/Register";
import AuthCallback  from "./pages/auth/AuthCallback";
import ResetPassword from "./pages/auth/ResetPassword";

// Dashboard
import {
  DashboardLayout,
  DashboardOverview,
  DashboardOrders,
  DashboardAddresses,
  DashboardSettings,
} from "./pages/dashboard/Dashboard";

export default function App() {
  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <CartProvider>
            <ToastProvider>
              {/* Splash loader */}
              <Loader />

              {/* Sticky header (shown on all pages) */}
              <Header />

              <Routes>
                {/* Public */}
                <Route path="/"        element={<Home />} />
                <Route path="/menu"    element={<Menu />} />
                <Route path="/about"   element={<About />} />
                <Route path="/contact" element={<Contact />} />

                {/* Auth */}
                <Route path="/login"          element={<Login />} />
                <Route path="/register"       element={<Register />} />
                <Route path="/auth/callback"  element={<AuthCallback />} />
                <Route path="/reset-password" element={<ResetPassword />} />

                {/* Protected — checkout & order */}
                <Route path="/checkout" element={
                  <ProtectedRoute><Checkout /></ProtectedRoute>
                } />
                <Route path="/order-success/:orderId" element={
                  <ProtectedRoute><OrderSuccess /></ProtectedRoute>
                } />

                {/* Protected — dashboard */}
                <Route path="/dashboard" element={
                  <ProtectedRoute><DashboardLayout /></ProtectedRoute>
                }>
                  <Route index                element={<DashboardOverview />} />
                  <Route path="orders"        element={<DashboardOrders />} />
                  <Route path="addresses"     element={<DashboardAddresses />} />
                  <Route path="settings"      element={<DashboardSettings />} />
                </Route>

                {/* Fallback */}
                <Route path="/404"  element={<NotFound />} />
                <Route path="*"     element={<Navigate to="/404" replace />} />
              </Routes>
            </ToastProvider>
          </CartProvider>
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  );
}
