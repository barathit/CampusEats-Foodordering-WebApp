import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, User, Phone, GraduationCap } from 'lucide-react';
import { Button, Input } from '../../components/ui/index';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const AuthLayout = ({ children, title, subtitle }) => (
  <div style={{
    minHeight: '100vh', display: 'flex', background: 'linear-gradient(135deg, #FFF8F6 0%, #FFFBF0 100%)'
  }}>
    {/* Left panel */}
    <div style={{
      flex: 1, display: 'none', background: 'linear-gradient(135deg, var(--primary) 0%, #FF8A65 100%)',
      alignItems: 'center', justifyContent: 'center', padding: '60px', flexDirection: 'column', textAlign: 'center'
    }} className="auth-panel">
      <div style={{ fontSize: '80px', marginBottom: '24px' }}>🍽️</div>
      <h2 style={{ color: '#fff', fontSize: '32px', marginBottom: '16px' }}>CampusEats</h2>
      <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '16px', lineHeight: 1.7, maxWidth: '320px' }}>
        Order food from campus canteens. Skip queues, track orders, eat better.
      </p>
      <div style={{ marginTop: '48px', display: 'flex', gap: '32px' }}>
        {[['50K+', 'Students'], ['100+', 'Stalls'], ['4.8★', 'Rating']].map(([v, l]) => (
          <div key={l} style={{ color: '#fff', textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 800 }}>{v}</div>
            <div style={{ fontSize: '13px', opacity: 0.8 }}>{l}</div>
          </div>
        ))}
      </div>
    </div>
    {/* Right form panel */}
    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
      <div style={{ width: '100%', maxWidth: '420px', animation: 'fadeIn 0.4s ease' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '36px' }}>
          <div style={{ width: 36, height: 36, borderRadius: '10px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px' }}>🍽️</div>
          <span style={{ fontFamily: 'Sora', fontWeight: 800, fontSize: '20px' }}>Campus<span style={{ color: 'var(--primary)' }}>Eats</span></span>
        </Link>
        <h1 style={{ fontSize: '28px', marginBottom: '6px' }}>{title}</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: '32px', fontSize: '15px' }}>{subtitle}</p>
        {children}
      </div>
    </div>
  </div>
);

export function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const { login, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.success) {
      toast.success(`Welcome back, ${result.user.name?.split(' ')[0]}!`);
      if (result.user.role === 'admin') navigate('/admin');
      else if (result.user.role === 'vendor') navigate('/vendor');
      else navigate('/home');
    } else {
      toast.error(result.error);
    }
  };

  const demoLogin = async (email, password) => {
    setForm({ email, password });
    const result = await login(email, password);
    if (result.success) {
      toast.success('Demo login successful!');
      if (result.user.role === 'admin') navigate('/admin');
      else if (result.user.role === 'vendor') navigate('/vendor');
      else navigate('/home');
    }
  };

  return (
    <AuthLayout title="Welcome back 👋" subtitle="Sign in to your CampusEats account">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <Input label="Email address" type="email" placeholder="you@college.edu" icon={Mail}
          value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        <div>
          <Input label="Password" type={showPass ? 'text' : 'password'} placeholder="Your password" icon={Lock}
            value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />
          <button type="button" onClick={() => setShowPass(!showPass)}
            style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', color: 'var(--text-muted)' }}>
            {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        <Button type="submit" loading={loading} style={{ width: '100%', padding: '13px', marginTop: '4px' }}>
          Sign In
        </Button>
      </form>

      <div style={{ margin: '20px 0', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
        <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>or try demo accounts</span>
        <div style={{ flex: 1, height: '1px', background: 'var(--border)' }} />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {[
          { label: '🎓 Student Demo', email: 'student@campuseats.com', pass: 'Student@123', color: '#FFEDD5' },
          { label: '🏪 Vendor Demo', email: 'raj@campuseats.com', pass: 'Vendor@123', color: '#D1FAE5' },
          { label: '⚙️ Admin Demo', email: 'admin@campuseats.com', pass: 'Admin@123', color: '#EDE9FE' }
        ].map(d => (
          <button key={d.label} onClick={() => demoLogin(d.email, d.pass)} style={{
            padding: '10px 16px', borderRadius: '10px', background: d.color, border: 'none',
            fontSize: '13px', fontWeight: 600, cursor: 'pointer', textAlign: 'left',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center'
          }}>
            <span>{d.label}</span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{d.email}</span>
          </button>
        ))}
      </div>

      <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-muted)' }}>
        Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign up free</Link>
      </p>
    </AuthLayout>
  );
}

export function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'student', collegeId: '' });
  const [showPass, setShowPass] = useState(false);
  const { register, loading } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await register(form);
    if (result.success) {
      toast.success('Account created! Welcome to CampusEats 🎉');
      navigate('/home');
    } else {
      toast.error(result.error);
    }
  };

  return (
    <AuthLayout title="Join CampusEats 🎓" subtitle="Create your free account today">
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <Input label="Full Name" placeholder="Your full name" icon={User}
          value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        <Input label="Email" type="email" placeholder="you@college.edu" icon={Mail}
          value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        <Input label="Phone Number" type="tel" placeholder="10-digit mobile number" icon={Phone}
          value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
        <Input label="College ID (optional)" placeholder="Roll number / Reg number" icon={GraduationCap}
          value={form.collegeId} onChange={e => setForm({ ...form, collegeId: e.target.value })} />
        <div>
          <label style={{ fontSize: '14px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Register as</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            {[['student', '🎓 Student'], ['vendor', '🏪 Vendor']].map(([val, label]) => (
              <button key={val} type="button" onClick={() => setForm({ ...form, role: val })} style={{
                flex: 1, padding: '10px', borderRadius: '10px', border: `1.5px solid ${form.role === val ? 'var(--primary)' : 'var(--border)'}`,
                background: form.role === val ? '#FFEDD5' : '#fff', fontWeight: 600, fontSize: '14px',
                color: form.role === val ? 'var(--primary)' : 'var(--text-muted)', cursor: 'pointer'
              }}>{label}</button>
            ))}
          </div>
        </div>
        <Input label="Password" type={showPass ? 'text' : 'password'} placeholder="Min 6 characters" icon={Lock}
          value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required minLength={6} />
        <Button type="submit" loading={loading} style={{ width: '100%', padding: '13px', marginTop: '4px' }}>
          Create Account
        </Button>
      </form>
      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--text-muted)' }}>
        Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
      </p>
    </AuthLayout>
  );
}
