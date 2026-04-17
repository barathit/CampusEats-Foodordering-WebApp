import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, Bell, User, Search, Menu, X, ChevronDown, LogOut, Settings, LayoutDashboard } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useCartStore from '../../store/cartStore';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const cartItems = useCartStore(s => s.items);
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out!');
    navigate('/');
  };

  const getDashboardLink = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'vendor') return '/vendor';
    return '/home';
  };

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--border)', padding: '0 24px', height: '64px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between'
    }}>
      {/* Logo */}
      <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}>
        <div style={{
          width: 36, height: 36, borderRadius: '10px',
          background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '20px'
        }}>🍽️</div>
        <div>
          <div style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: '18px', color: 'var(--text)', lineHeight: 1 }}>
            Campus<span style={{ color: 'var(--primary)' }}>Eats</span>
          </div>
          <div style={{ fontSize: '10px', color: 'var(--text-muted)', lineHeight: 1 }}>Campus Food Delivery</div>
        </div>
      </Link>

      {/* Desktop nav */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {user && user.role === 'student' && (
          <>
            <NavLink to="/home">Home</NavLink>
            <NavLink to="/orders">My Orders</NavLink>
            <NavLink to="/wallet">Wallet</NavLink>
          </>
        )}
        {!user && (
          <>
            <NavLink to="/">Home</NavLink>
            <NavLink to="/about">About</NavLink>
          </>
        )}
      </div>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {user && user.role === 'student' && (
          <Link to="/cart" style={{
            position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 40, height: 40, borderRadius: '10px', background: cartCount > 0 ? '#FFEDD5' : '#F3F4F6',
            color: cartCount > 0 ? 'var(--primary)' : 'var(--text-muted)'
          }}>
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span style={{
                position: 'absolute', top: -4, right: -4, background: 'var(--primary)', color: '#fff',
                borderRadius: '50%', width: 18, height: 18, fontSize: '11px', fontWeight: 700,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
              }}>{cartCount}</span>
            )}
          </Link>
        )}

        {user ? (
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px',
                padding: '6px 12px', borderRadius: '10px', background: '#F3F4F6',
                border: 'none', cursor: 'pointer'
              }}
            >
              <div style={{
                width: 28, height: 28, borderRadius: '50%', background: 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontSize: '13px', fontWeight: 700
              }}>
                {user.name?.[0]?.toUpperCase()}
              </div>
              <span style={{ fontSize: '14px', fontWeight: 600, maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name?.split(' ')[0]}</span>
              <ChevronDown size={14} />
            </button>

            {userMenuOpen && (
              <div style={{
                position: 'absolute', right: 0, top: '48px', background: '#fff',
                borderRadius: '12px', border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg)',
                minWidth: '200px', overflow: 'hidden', animation: 'fadeIn 0.15s ease'
              }} onMouseLeave={() => setUserMenuOpen(false)}>
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-light)' }}>
                  <div style={{ fontWeight: 700, fontSize: '14px' }}>{user.name}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{user.email}</div>
                  <span style={{
                    display: 'inline-block', marginTop: '4px', padding: '2px 8px', borderRadius: '20px',
                    fontSize: '11px', fontWeight: 600,
                    background: user.role === 'admin' ? '#EDE9FE' : user.role === 'vendor' ? '#D1FAE5' : '#FFEDD5',
                    color: user.role === 'admin' ? '#5B21B6' : user.role === 'vendor' ? '#065F46' : '#9A3412'
                  }}>{user.role}</span>
                </div>
                <DropdownItem icon={<LayoutDashboard size={15} />} label="Dashboard" to={getDashboardLink()} onClose={() => setUserMenuOpen(false)} />
                {user.role === 'student' && <DropdownItem icon={<User size={15} />} label="Profile" to="/profile" onClose={() => setUserMenuOpen(false)} />}
                <div style={{ borderTop: '1px solid var(--border-light)' }} />
                <button
                  onClick={handleLogout}
                  style={{
                    width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer',
                    fontSize: '14px', color: 'var(--error)', fontWeight: 500, textAlign: 'left'
                  }}
                >
                  <LogOut size={15} /> Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', gap: '8px' }}>
            <Link to="/login" style={{
              padding: '8px 18px', borderRadius: '10px', fontSize: '14px', fontWeight: 600,
              color: 'var(--primary)', border: '1.5px solid var(--primary)', display: 'flex', alignItems: 'center'
            }}>Sign In</Link>
            <Link to="/register" style={{
              padding: '8px 18px', borderRadius: '10px', fontSize: '14px', fontWeight: 600,
              color: '#fff', background: 'var(--primary)', display: 'flex', alignItems: 'center',
              boxShadow: '0 4px 12px rgba(255,87,34,0.3)'
            }}>Get Started</Link>
          </div>
        )}
      </div>
    </nav>
  );
}

const NavLink = ({ to, children }) => {
  const location = useLocation();
  const active = location.pathname === to;
  return (
    <Link to={to} style={{
      padding: '6px 14px', borderRadius: '8px', fontSize: '14px', fontWeight: 500,
      color: active ? 'var(--primary)' : 'var(--text-muted)',
      background: active ? '#FFEDD5' : 'transparent',
      transition: 'all 0.15s'
    }}>{children}</Link>
  );
};

const DropdownItem = ({ icon, label, to, onClose }) => {
  const navigate = useNavigate();
  return (
    <button
      onClick={() => { navigate(to); onClose(); }}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
        padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer',
        fontSize: '14px', color: 'var(--text)', fontWeight: 500, textAlign: 'left'
      }}
    >
      <span style={{ color: 'var(--text-muted)' }}>{icon}</span>
      {label}
    </button>
  );
};
