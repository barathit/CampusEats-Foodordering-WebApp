import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Star, Clock, CheckCircle, XCircle, Package, ChefHat, Bell } from 'lucide-react';
import { Button, Badge, Spinner, EmptyState, Tabs } from '../../components/ui/index';
import api from '../../utils/api';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: '📋', color: '#6B7280' },
  { key: 'confirmed', label: 'Confirmed', icon: '✅', color: '#3B82F6' },
  { key: 'preparing', label: 'Preparing', icon: '👨‍🍳', color: '#F59E0B' },
  { key: 'ready', label: 'Ready!', icon: '🛍️', color: '#10B981' },
  { key: 'completed', label: 'Collected', icon: '🎉', color: '#10B981' }
];

export function OrderTracking() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [submittingRating, setSubmittingRating] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data.order);
      } catch { navigate('/orders'); }
      finally { setLoading(false); }
    };
    fetchOrder();

    // Socket connection for live updates
    socketRef.current = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');
    socketRef.current.emit('join_order', id);
    socketRef.current.on('order_updated', ({ status, order: updatedOrder }) => {
      setOrder(updatedOrder);
      const step = STATUS_STEPS.find(s => s.key === status);
      if (step) toast.success(`Order ${step.label}! ${step.icon}`, { duration: 3000 });
    });

    return () => socketRef.current?.disconnect();
  }, [id, navigate]);

  const submitRating = async () => {
    if (!rating) return toast.error('Please select a rating');
    setSubmittingRating(true);
    try {
      await api.post(`/orders/${id}/rate`, { rating, review });
      toast.success('Thanks for your review! ⭐');
      setOrder(prev => ({ ...prev, isRated: true, rating, review }));
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to submit rating');
    } finally { setSubmittingRating(false); }
  };

  const cancelOrder = async () => {
    if (!window.confirm('Cancel this order?')) return;
    try {
      await api.put(`/orders/${id}/cancel`, { reason: 'Cancelled by user' });
      setOrder(prev => ({ ...prev, status: 'cancelled' }));
      toast.success('Order cancelled');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Cannot cancel now');
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><Spinner size={40} /></div>;
  if (!order) return null;

  const currentStepIdx = STATUS_STEPS.findIndex(s => s.key === order.status);
  const isCancelled = order.status === 'cancelled' || order.status === 'rejected';

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: '40px' }}>
      <div style={{ background: '#fff', padding: '20px 24px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '12px', position: 'sticky', top: 0, zIndex: 10 }}>
        <button onClick={() => navigate('/orders')} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex' }}>
          <ArrowLeft size={22} />
        </button>
        <div>
          <h1 style={{ fontSize: '18px' }}>Order #{order.orderNumber}</h1>
          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(order.createdAt).toLocaleString()}</div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <Badge color={
            order.status === 'completed' ? 'green' :
            isCancelled ? 'red' :
            order.status === 'ready' ? 'green' :
            order.status === 'preparing' ? 'yellow' : 'blue'
          }>{order.status}</Badge>
        </div>
      </div>

      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Progress tracker */}
        {!isCancelled && (
          <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1px solid var(--border)' }}>
            <h3 style={{ marginBottom: '20px', fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bell size={16} color="var(--primary)" /> Live Order Status
            </h3>
            <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
              <div style={{
                position: 'absolute', top: '20px', left: '10%', right: '10%', height: '3px',
                background: '#F3F4F6', borderRadius: '3px'
              }}>
                <div style={{
                  height: '100%', background: 'var(--primary)', borderRadius: '3px',
                  width: currentStepIdx >= 0 ? `${(currentStepIdx / (STATUS_STEPS.length - 1)) * 100}%` : '0%',
                  transition: 'width 0.5s ease'
                }} />
              </div>
              {STATUS_STEPS.map((step, idx) => (
                <div key={step.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 1, flex: 1 }}>
                  <div style={{
                    width: '40px', height: '40px', borderRadius: '50%', marginBottom: '8px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px',
                    background: idx <= currentStepIdx ? 'var(--primary)' : '#F3F4F6',
                    transition: 'all 0.3s ease',
                    boxShadow: idx === currentStepIdx ? '0 0 0 4px rgba(255,87,34,0.2)' : 'none'
                  }}>
                    {idx <= currentStepIdx ? step.icon : <span style={{ fontSize: '14px', color: '#9CA3AF' }}>{idx + 1}</span>}
                  </div>
                  <span style={{
                    fontSize: '10px', fontWeight: 600, textAlign: 'center',
                    color: idx <= currentStepIdx ? 'var(--primary)' : 'var(--text-muted)'
                  }}>{step.label}</span>
                </div>
              ))}
            </div>
            {order.estimatedTime && order.status === 'preparing' && (
              <div style={{ marginTop: '20px', background: '#FFEDD5', borderRadius: '10px', padding: '12px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Clock size={16} color="var(--primary)" />
                <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--primary)' }}>
                  Ready in ~{order.estimatedTime} minutes
                </span>
              </div>
            )}
          </div>
        )}

        {isCancelled && (
          <div style={{ background: '#FEF2F2', borderRadius: '16px', padding: '20px', border: '1px solid #FECACA', textAlign: 'center' }}>
            <div style={{ fontSize: '40px', marginBottom: '8px' }}>❌</div>
            <h3 style={{ color: 'var(--error)', marginBottom: '4px' }}>Order {order.status === 'rejected' ? 'Rejected' : 'Cancelled'}</h3>
            {order.cancelReason && <p style={{ fontSize: '14px', color: '#666' }}>{order.cancelReason}</p>}
          </div>
        )}

        {/* Vendor info */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '16px', border: '1px solid var(--border)', display: 'flex', gap: '12px', alignItems: 'center' }}>
          <img src={order.vendorId?.logo || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=100'} alt="vendor"
            style={{ width: '48px', height: '48px', borderRadius: '12px', objectFit: 'cover' }}
            onError={e => e.target.src = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=100'} />
          <div>
            <div style={{ fontWeight: 700 }}>{order.vendorId?.shopName}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{order.vendorId?.location}</div>
          </div>
        </div>

        {/* Items */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '16px', border: '1px solid var(--border)' }}>
          <h3 style={{ marginBottom: '14px', fontSize: '15px' }}>Order Items</h3>
          {order.items.map(item => (
            <div key={item._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-light)', fontSize: '14px' }}>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <img src={item.image} alt={item.name} style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover' }}
                  onError={e => e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=100'} />
                <span>{item.name} × {item.quantity}</span>
              </div>
              <span style={{ fontWeight: 600 }}>₹{item.subtotal}</span>
            </div>
          ))}
          <div style={{ marginTop: '12px', display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '16px' }}>
            <span>Total Paid</span>
            <span style={{ color: 'var(--primary)' }}>₹{order.total}</span>
          </div>
        </div>

        {/* Rating */}
        {order.status === 'completed' && !order.isRated && (
          <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', border: '1px solid var(--border)', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '4px' }}>How was your experience?</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '16px' }}>Your feedback helps others</p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginBottom: '16px' }}>
              {[1, 2, 3, 4, 5].map(s => (
                <button key={s} onClick={() => setRating(s)} style={{
                  fontSize: '32px', background: 'none', border: 'none', cursor: 'pointer',
                  opacity: s <= rating ? 1 : 0.3, transition: 'all 0.15s',
                  transform: s <= rating ? 'scale(1.1)' : 'scale(1)'
                }}>⭐</button>
              ))}
            </div>
            <textarea
              placeholder="Write a review (optional)"
              value={review}
              onChange={e => setReview(e.target.value)}
              rows={2}
              style={{ width: '100%', padding: '10px', border: '1.5px solid var(--border)', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', resize: 'none', marginBottom: '12px' }}
            />
            <Button onClick={submitRating} loading={submittingRating} style={{ width: '100%' }}>Submit Review</Button>
          </div>
        )}

        {/* Cancel button */}
        {['pending', 'confirmed'].includes(order.status) && (
          <Button variant="outline" onClick={cancelOrder} style={{ width: '100%', borderColor: 'var(--error)', color: 'var(--error)' }}>
            Cancel Order
          </Button>
        )}
      </div>
    </div>
  );
}

export function OrderHistory() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/orders/my-orders?limit=30');
        setOrders(data.orders || []);
      } catch { }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const filtered = activeTab === 'all' ? orders : orders.filter(o => o.status === activeTab);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <div style={{ background: '#fff', padding: '20px 24px', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 10 }}>
        <h1 style={{ fontSize: '22px', marginBottom: '16px' }}>My Orders</h1>
        <Tabs
          tabs={[
            { value: 'all', label: 'All' },
            { value: 'pending', label: 'Active' },
            { value: 'completed', label: 'Completed' },
            { value: 'cancelled', label: 'Cancelled' }
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      <div style={{ maxWidth: '700px', margin: '0 auto', padding: '20px 16px' }}>
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}><Spinner size={36} /></div>
        ) : filtered.length === 0 ? (
          <EmptyState icon="📦" title="No orders yet" description="Your order history will appear here"
            action={<Button onClick={() => navigate('/home')}>Browse Stalls</Button>} />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {filtered.map(order => (
              <Link key={order._id} to={`/order/${order._id}`} style={{ display: 'block', textDecoration: 'none' }}>
                <div style={{
                  background: '#fff', borderRadius: '14px', padding: '16px',
                  border: '1px solid var(--border)', transition: 'all 0.2s'
                }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow = 'var(--shadow)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow = 'none'}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '15px' }}>#{order.orderNumber}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(order.createdAt).toLocaleString()}</div>
                    </div>
                    <Badge color={order.status === 'completed' ? 'green' : ['cancelled', 'rejected'].includes(order.status) ? 'red' : order.status === 'ready' ? 'green' : 'yellow'}>
                      {order.status}
                    </Badge>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                    <img src={order.vendorId?.logo || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=60'} alt="" style={{ width: '36px', height: '36px', borderRadius: '8px', objectFit: 'cover' }} onError={e => e.target.src = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=60'} />
                    <div style={{ fontSize: '14px', fontWeight: 600 }}>{order.vendorId?.shopName}</div>
                  </div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>
                    {order.items.slice(0, 3).map(i => i.name).join(', ')}{order.items.length > 3 ? ` +${order.items.length - 3} more` : ''}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '16px' }}>₹{order.total}</span>
                    {order.isRated && <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: '#F59E0B' }}>{'★'.repeat(order.rating)}</div>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
