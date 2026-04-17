import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import useAuthStore from './store/authStore';
import Navbar from './components/layout/Navbar';
import { Spinner } from './components/ui/index';
import './styles/global.css';

// Pages
import Landing from './pages/Landing';
import { Login, Register } from './pages/auth/Auth';
import Home from './pages/student/Home';
import VendorDetail from './pages/student/VendorDetail';
import { Cart, Checkout } from './pages/student/CartCheckout';
import { OrderTracking, OrderHistory } from './pages/student/Orders';
import { Profile, Wallet } from './pages/student/ProfileWallet';
import VendorDashboard from './pages/vendor/VendorDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';

// Guards
const PrivateRoute = ({ element, roles }) => {
  const { user, initialized } = useAuthStore();
  if (!initialized) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}><Spinner size={48} /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/home" replace />;
  return element;
};

const PublicOnly = ({ element }) => {
  const { user, initialized } = useAuthStore();
  if (!initialized) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}><Spinner size={48} /></div>;
  if (user) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    if (user.role === 'vendor') return <Navigate to="/vendor" replace />;
    return <Navigate to="/home" replace />;
  }
  return element;
};

function AppContent() {
  const { init } = useAuthStore();
  useEffect(() => { init(); }, [init]);

  return (
    <Router>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<><Navbar /><Landing /></>} />
        <Route path="/login" element={<PublicOnly element={<Login />} />} />
        <Route path="/register" element={<PublicOnly element={<Register />} />} />

        {/* Student routes */}
        <Route path="/home" element={<PrivateRoute roles={['student']} element={<><Navbar /><Home /></>} />} />
        <Route path="/vendor/:id" element={<PrivateRoute roles={['student']} element={<><Navbar /><VendorDetail /></>} />} />
        <Route path="/cart" element={<PrivateRoute roles={['student']} element={<><Navbar /><Cart /></>} />} />
        <Route path="/checkout" element={<PrivateRoute roles={['student']} element={<><Navbar /><Checkout /></>} />} />
        <Route path="/orders" element={<PrivateRoute roles={['student']} element={<><Navbar /><OrderHistory /></>} />} />
        <Route path="/order/:id" element={<PrivateRoute roles={['student']} element={<><Navbar /><OrderTracking /></>} />} />
        <Route path="/profile" element={<PrivateRoute roles={['student']} element={<><Navbar /><Profile /></>} />} />
        <Route path="/wallet" element={<PrivateRoute roles={['student']} element={<><Navbar /><Wallet /></>} />} />

        {/* Vendor routes */}
        <Route path="/vendor" element={<PrivateRoute roles={['vendor']} element={<><Navbar /><VendorDashboard /></>} />} />

        {/* Admin routes */}
        <Route path="/admin" element={<PrivateRoute roles={['admin']} element={<><Navbar /><AdminDashboard /></>} />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default function App() {
  return (
    <>
      <AppContent />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            borderRadius: '12px',
            background: '#1a1a1a',
            color: '#fff',
            fontSize: '14px',
            fontFamily: 'DM Sans, sans-serif',
            padding: '12px 16px',
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)'
          },
          success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
          error: { iconTheme: { primary: '#EF4444', secondary: '#fff' } }
        }}
      />
    </>
  );
}
