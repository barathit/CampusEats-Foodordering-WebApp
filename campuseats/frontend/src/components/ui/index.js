import React from 'react';

// Button component
export const Button = ({ children, variant = 'primary', size = 'md', loading, disabled, className = '', onClick, type = 'button', ...props }) => {
  const base = 'btn';
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    outline: 'btn-outline',
    ghost: 'btn-ghost',
    danger: 'btn-danger'
  };
  const sizes = { sm: 'btn-sm', md: '', lg: 'btn-lg' };

  return (
    <button
      type={type}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
        padding: size === 'sm' ? '6px 14px' : size === 'lg' ? '14px 28px' : '10px 20px',
        borderRadius: '10px', fontWeight: 600,
        fontSize: size === 'sm' ? '13px' : size === 'lg' ? '16px' : '14px',
        transition: 'all 0.2s ease', cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.6 : 1,
        background: variant === 'primary' ? 'var(--primary)' : variant === 'danger' ? 'var(--error)' : variant === 'outline' ? 'transparent' : variant === 'ghost' ? 'transparent' : '#F3F4F6',
        color: variant === 'primary' || variant === 'danger' ? '#fff' : variant === 'outline' ? 'var(--primary)' : 'var(--text)',
        border: variant === 'outline' ? '1.5px solid var(--primary)' : 'none',
        boxShadow: variant === 'primary' ? '0 4px 12px rgba(255,87,34,0.3)' : 'none',
      }}
      {...props}
    >
      {loading ? <Spinner size={16} color="currentColor" /> : children}
    </button>
  );
};

// Input component
export const Input = ({ label, error, icon: Icon, className = '', ...props }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
    {label && <label style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text)' }}>{label}</label>}
    <div style={{ position: 'relative' }}>
      {Icon && (
        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>
          <Icon size={16} />
        </span>
      )}
      <input
        style={{
          width: '100%', padding: Icon ? '10px 12px 10px 38px' : '10px 14px',
          border: `1.5px solid ${error ? 'var(--error)' : 'var(--border)'}`,
          borderRadius: '10px', fontSize: '14px', background: '#fff',
          transition: 'border-color 0.2s', color: 'var(--text)',
        }}
        className={className}
        {...props}
        onFocus={e => e.target.style.borderColor = error ? 'var(--error)' : 'var(--primary)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--error)' : 'var(--border)'}
      />
    </div>
    {error && <span style={{ fontSize: '12px', color: 'var(--error)' }}>{error}</span>}
  </div>
);

// Card component
export const Card = ({ children, className = '', onClick, hover = false, style = {} }) => (
  <div
    onClick={onClick}
    style={{
      background: 'var(--bg-card)', borderRadius: 'var(--radius)', border: '1px solid var(--border)',
      boxShadow: 'var(--shadow-sm)', transition: 'all 0.2s ease', overflow: 'hidden',
      cursor: onClick || hover ? 'pointer' : 'default',
      ...style
    }}
    onMouseEnter={e => { if (onClick || hover) { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; } }}
    onMouseLeave={e => { if (onClick || hover) { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; } }}
    className={className}
  >
    {children}
  </div>
);

// Spinner
export const Spinner = ({ size = 24, color = 'var(--primary)' }) => (
  <div style={{
    width: size, height: size, border: `2px solid ${color}20`,
    borderTop: `2px solid ${color}`, borderRadius: '50%',
    animation: 'spin 0.7s linear infinite', flexShrink: 0
  }} />
);

// Badge
export const Badge = ({ children, color = 'gray' }) => {
  const colors = {
    green: { bg: '#D1FAE5', text: '#065F46' },
    red: { bg: '#FEE2E2', text: '#991B1B' },
    yellow: { bg: '#FEF3C7', text: '#92400E' },
    blue: { bg: '#DBEAFE', text: '#1E40AF' },
    orange: { bg: '#FFEDD5', text: '#9A3412' },
    gray: { bg: '#F3F4F6', text: '#374151' },
    purple: { bg: '#EDE9FE', text: '#5B21B6' }
  };
  const c = colors[color] || colors.gray;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', padding: '3px 10px',
      borderRadius: '20px', fontSize: '12px', fontWeight: 600,
      background: c.bg, color: c.text
    }}>
      {children}
    </span>
  );
};

// Modal
export const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;
  const maxWidths = { sm: '400px', md: '560px', lg: '720px', xl: '900px' };
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
    }} onClick={onClose}>
      <div
        style={{
          background: '#fff', borderRadius: '16px', width: '100%',
          maxWidth: maxWidths[size], maxHeight: '90vh', overflow: 'auto',
          boxShadow: 'var(--shadow-xl)', animation: 'fadeIn 0.2s ease'
        }}
        onClick={e => e.stopPropagation()}
      >
        {title && (
          <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ fontSize: '18px' }}>{title}</h3>
            <button onClick={onClose} style={{ background: 'none', fontSize: '20px', color: 'var(--text-muted)', lineHeight: 1 }}>×</button>
          </div>
        )}
        <div style={{ padding: '24px' }}>{children}</div>
      </div>
    </div>
  );
};

// Empty state
export const EmptyState = ({ icon, title, description, action }) => (
  <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-muted)' }}>
    <div style={{ fontSize: '48px', marginBottom: '16px' }}>{icon || '📭'}</div>
    <h3 style={{ color: 'var(--text)', marginBottom: '8px', fontSize: '18px' }}>{title}</h3>
    {description && <p style={{ fontSize: '14px', marginBottom: '20px' }}>{description}</p>}
    {action}
  </div>
);

// Star rating
export const StarRating = ({ rating, count, size = 14, showCount = true }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
    <span style={{ color: '#F59E0B', fontSize: size }}>★</span>
    <span style={{ fontSize: size, fontWeight: 600 }}>{Number(rating).toFixed(1)}</span>
    {showCount && count && <span style={{ fontSize: size - 2, color: 'var(--text-muted)' }}>({count})</span>}
  </div>
);

// Skeleton loader
export const Skeleton = ({ width = '100%', height = 20, borderRadius = 8 }) => (
  <div className="skeleton" style={{ width, height, borderRadius }} />
);

// Toggle switch
export const Toggle = ({ checked, onChange, label }) => (
  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
    <div
      onClick={() => onChange(!checked)}
      style={{
        width: 44, height: 24, borderRadius: 12, position: 'relative',
        background: checked ? 'var(--primary)' : '#D1D5DB', transition: 'background 0.2s',
        flexShrink: 0
      }}
    >
      <div style={{
        position: 'absolute', top: 2, left: checked ? 22 : 2,
        width: 20, height: 20, borderRadius: '50%', background: '#fff',
        transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
      }} />
    </div>
    {label && <span style={{ fontSize: '14px', fontWeight: 500 }}>{label}</span>}
  </label>
);

// Tab bar
export const Tabs = ({ tabs, activeTab, onChange }) => (
  <div style={{ display: 'flex', gap: '4px', background: '#F3F4F6', borderRadius: '10px', padding: '4px' }}>
    {tabs.map(tab => (
      <button
        key={tab.value}
        onClick={() => onChange(tab.value)}
        style={{
          flex: 1, padding: '8px 16px', borderRadius: '8px', border: 'none',
          fontSize: '13px', fontWeight: 600, transition: 'all 0.2s',
          background: activeTab === tab.value ? '#fff' : 'transparent',
          color: activeTab === tab.value ? 'var(--primary)' : 'var(--text-muted)',
          boxShadow: activeTab === tab.value ? 'var(--shadow-sm)' : 'none',
          cursor: 'pointer'
        }}
      >
        {tab.label}
      </button>
    ))}
  </div>
);
