import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Minus, Plus, Trash2, Tag, ArrowLeft, ShoppingBag, Wallet, CreditCard, Banknote } from 'lucide-react';
import { Button, Input, Card, Badge } from '../../components/ui/index';
import useCartStore from '../../store/cartStore';
import useAuthStore from '../../store/authStore';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export function Cart() {
  const navigate = useNavigate();
  const { items, updateQuantity, removeItem, clearCart, vendorId, vendorName } = useCartStore();
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '24px', textAlign: 'center' }}>
        <div style={{ fontSize: '80px', marginBottom: '20px' }}>🛒</div>
        <h2 style={{ marginBottom: '12px' }}>Your cart is empty</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '28px' }}>Add some delicious food from campus stalls!</p>
        <Button onClick={() => navigate('/home')}>Browse Stalls</Button>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: '40px' }}>
      <div style={{ background: '#fff', padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
          <ArrowLeft size={22} />
        </button>
        <h1 style={{ fontSize: '20px' }}>Your Cart</h1>
        <span style={{ fontSize: '14px', color: 'var(--text-muted)', marginLeft: 'auto' }}>{vendorName}</span>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px 16px' }}>
        {/* Items */}
        <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: 'var(--shadow-sm)', marginBottom: '16px', border: '1px solid var(--border)' }}>
          {items.map((item, idx) => (
            <div key={item._id} style={{
              padding: '16px', display: 'flex', gap: '12px', alignItems: 'center',
              borderBottom: idx < items.length - 1 ? '1px solid var(--border-light)' : 'none'
            }}>
              <img src={item.image} alt={item.name} style={{ width: '60px', height: '60px', borderRadius: '10px', objectFit: 'cover', flexShrink: 0 }}
                onError={e => e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200'} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '15px', marginBottom: '4px' }}>{item.name}</div>
                <div style={{ color: 'var(--primary)', fontWeight: 700 }}>₹{item.price}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button onClick={() => item.quantity === 1 ? removeItem(item._id) : updateQuantity(item._id, item.quantity - 1)}
                  style={{ width: '28px', height: '28px', borderRadius: '8px', background: '#F3F4F6', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {item.quantity === 1 ? <Trash2 size={14} color="var(--error)" /> : <Minus size={14} />}
                </button>
                <span style={{ fontWeight: 700, fontSize: '15px', minWidth: '20px', textAlign: 'center' }}>{item.quantity}</span>
                <button onClick={() => updateQuantity(item._id, item.quantity + 1)}
                  style={{ width: '28px', height: '28px', borderRadius: '8px', background: 'var(--primary)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Plus size={14} color="#fff" />
                </button>
              </div>
              <div style={{ fontWeight: 700, minWidth: '60px', textAlign: 'right' }}>₹{item.price * item.quantity}</div>
            </div>
          ))}
        </div>

        {/* Bill summary */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', boxShadow: 'var(--shadow-sm)', marginBottom: '20px', border: '1px solid var(--border)' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '16px' }}>Bill Summary</h3>
          {[
            ['Subtotal', `₹${subtotal}`],
            ['Platform Fee', `₹${Math.round(subtotal * 0.02)}`],
          ].map(([l, v]) => (
            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '14px' }}>
              <span style={{ color: 'var(--text-muted)' }}>{l}</span>
              <span>{v}</span>
            </div>
          ))}
          <div style={{ borderTop: '1px dashed var(--border)', paddingTop: '12px', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '17px' }}>
            <span>Total</span>
            <span style={{ color: 'var(--primary)' }}>₹{subtotal + Math.round(subtotal * 0.02)}</span>
          </div>
        </div>

        <Button onClick={() => navigate('/checkout')} style={{ width: '100%', padding: '14px' }} size="lg">
          Proceed to Checkout →
        </Button>
      </div>
    </div>
  );
}

export function Checkout() {
  const navigate = useNavigate();
  const { items, vendorId, vendorName, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const [couponCode, setCouponCode] = useState('');
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [useWallet, setUseWallet] = useState(false);
  const [instructions, setInstructions] = useState('');
  const [placing, setPlacing] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const platformFee = Math.round(subtotal * 0.02);
  const walletUsed = useWallet ? Math.min(user?.walletBalance || 0, subtotal + platformFee - couponDiscount) : 0;
  const total = Math.max(0, subtotal + platformFee - couponDiscount - walletUsed);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const { data } = await api.post('/coupons/validate', { code: couponCode, amount: subtotal });
      setCouponDiscount(data.discount);
      setCouponApplied(true);
      toast.success(`Coupon applied! Saved ₹${data.discount}`);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Invalid coupon');
    }
  };

  const handleMockPayment = async (orderData) => {
    // Mock payment flow
    toast.loading('Processing payment...', { id: 'payment' });
    await new Promise(r => setTimeout(r, 1500));
    toast.success('Payment successful!', { id: 'payment' });
    return `PAY_MOCK_${Date.now()}`;
  };

  const placeOrder = async () => {
    if (items.length === 0) return toast.error('Cart is empty');
    setPlacing(true);
    try {
      const orderData = {
        vendorId,
        items: items.map(i => ({ productId: i._id, name: i.name, quantity: i.quantity })),
        paymentMethod,
        couponCode: couponApplied ? couponCode : undefined,
        walletAmountUsed: walletUsed,
        specialInstructions: instructions
      };

      let paymentId;
      if (paymentMethod === 'online') {
        paymentId = await handleMockPayment(orderData);
      }

      const { data } = await api.post('/orders', { ...orderData, paymentId });

      if (paymentMethod === 'online' && paymentId) {
        await api.post('/orders/verify-payment', { orderId: data.order._id, paymentId });
      }

      clearCart();
      toast.success(`Order #${data.order.orderNumber} placed! 🎉`);
      navigate(`/order/${data.order._id}`);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: '40px' }}>
      <div style={{ background: '#fff', padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
          <ArrowLeft size={22} />
        </button>
        <h1 style={{ fontSize: '20px' }}>Checkout</h1>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Order from */}
        <section style={{ background: '#fff', borderRadius: '16px', padding: '16px', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShoppingBag size={18} color="var(--primary)" />
            <span style={{ fontWeight: 700 }}>Order from</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '14px', marginLeft: 'auto' }}>{vendorName}</span>
          </div>
          <div style={{ marginTop: '12px', fontSize: '14px', color: 'var(--text-muted)' }}>
            {items.length} item{items.length > 1 ? 's' : ''} · Subtotal ₹{subtotal}
          </div>
        </section>

        {/* Coupon */}
        <section style={{ background: '#fff', borderRadius: '16px', padding: '16px', border: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Tag size={18} color="var(--primary)" />
            <span style={{ fontWeight: 700 }}>Apply Coupon</span>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              placeholder="Enter coupon code (e.g. WELCOME50)"
              value={couponCode}
              onChange={e => { setCouponCode(e.target.value.toUpperCase()); setCouponApplied(false); setCouponDiscount(0); }}
              disabled={couponApplied}
              style={{
                flex: 1, padding: '10px 14px', border: '1.5px solid var(--border)',
                borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', textTransform: 'uppercase'
              }}
            />
            <Button onClick={applyCoupon} variant={couponApplied ? 'secondary' : 'primary'} disabled={couponApplied}>
              {couponApplied ? '✓ Applied' : 'Apply'}
            </Button>
          </div>
          {couponApplied && <div style={{ marginTop: '8px', fontSize: '13px', color: 'var(--success)', fontWeight: 600 }}>✓ Saved ₹{couponDiscount}</div>}
          <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['WELCOME50', 'FLAT30', 'STUDENT20'].map(c => (
              <button key={c} onClick={() => setCouponCode(c)} style={{
                padding: '4px 10px', borderRadius: '20px', border: '1px dashed var(--primary)',
                background: 'transparent', color: 'var(--primary)', fontSize: '12px', cursor: 'pointer', fontWeight: 600
              }}>{c}</button>
            ))}
          </div>
        </section>

        {/* Wallet */}
        {user?.walletBalance > 0 && (
          <section style={{ background: '#fff', borderRadius: '16px', padding: '16px', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Wallet size={18} color="var(--primary)" />
                <span style={{ fontWeight: 700 }}>Campus Wallet</span>
                <Badge color="green">₹{user.walletBalance} available</Badge>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input type="checkbox" checked={useWallet} onChange={e => setUseWallet(e.target.checked)}
                  style={{ width: '16px', height: '16px', accentColor: 'var(--primary)' }} />
                <span style={{ fontSize: '14px', fontWeight: 600 }}>Use ₹{Math.min(user.walletBalance, subtotal + platformFee - couponDiscount)}</span>
              </label>
            </div>
          </section>
        )}

        {/* Payment method */}
        <section style={{ background: '#fff', borderRadius: '16px', padding: '16px', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '15px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CreditCard size={18} color="var(--primary)" /> Payment Method
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {[
              { value: 'online', icon: <CreditCard size={18} />, label: 'Pay Online', sub: 'UPI / Card (Simulated)' },
              { value: 'cash', icon: <Banknote size={18} />, label: 'Cash on Pickup', sub: 'Pay when you collect' },
              { value: 'wallet', icon: <Wallet size={18} />, label: 'Wallet Only', sub: `Balance: ₹${user?.walletBalance || 0}` }
            ].map(m => (
              <label key={m.value} style={{
                display: 'flex', alignItems: 'center', gap: '12px', padding: '12px',
                borderRadius: '10px', border: `1.5px solid ${paymentMethod === m.value ? 'var(--primary)' : 'var(--border)'}`,
                background: paymentMethod === m.value ? '#FFEDD5' : '#fff', cursor: 'pointer'
              }}>
                <input type="radio" name="payment" value={m.value} checked={paymentMethod === m.value} onChange={() => setPaymentMethod(m.value)} style={{ accentColor: 'var(--primary)' }} />
                <span style={{ color: 'var(--primary)' }}>{m.icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '14px' }}>{m.label}</div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{m.sub}</div>
                </div>
              </label>
            ))}
          </div>
        </section>

        {/* Instructions */}
        <section style={{ background: '#fff', borderRadius: '16px', padding: '16px', border: '1px solid var(--border)' }}>
          <h3 style={{ fontSize: '15px', marginBottom: '10px' }}>Special Instructions</h3>
          <textarea
            placeholder="Any special request? (optional)"
            value={instructions}
            onChange={e => setInstructions(e.target.value)}
            rows={2}
            style={{
              width: '100%', padding: '10px 14px', border: '1.5px solid var(--border)',
              borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', resize: 'none'
            }}
          />
        </section>

        {/* Bill summary */}
        <section style={{ background: '#fff', borderRadius: '16px', padding: '20px', border: '1px solid var(--border)' }}>
          <h3 style={{ marginBottom: '14px' }}>Bill Summary</h3>
          {[
            ['Subtotal', `₹${subtotal}`, false],
            ['Platform Fee (2%)', `₹${platformFee}`, false],
            ...(couponDiscount > 0 ? [['Coupon Discount', `-₹${couponDiscount}`, true]] : []),
            ...(walletUsed > 0 ? [['Wallet Used', `-₹${walletUsed}`, true]] : [])
          ].map(([l, v, green]) => (
            <div key={l} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '14px' }}>
              <span style={{ color: 'var(--text-muted)' }}>{l}</span>
              <span style={{ color: green ? 'var(--success)' : 'var(--text)', fontWeight: green ? 700 : 400 }}>{v}</span>
            </div>
          ))}
          <div style={{ borderTop: '2px dashed var(--border)', paddingTop: '14px', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '18px' }}>
            <span>To Pay</span>
            <span style={{ color: 'var(--primary)' }}>₹{total}</span>
          </div>
        </section>

        <Button onClick={placeOrder} loading={placing} size="lg" style={{ width: '100%', padding: '16px' }}>
          {paymentMethod === 'online' ? '💳 Pay & Place Order' : paymentMethod === 'cash' ? '🛍️ Place Order (Pay at pickup)' : '👛 Pay with Wallet'}
        </Button>
      </div>
    </div>
  );
}
