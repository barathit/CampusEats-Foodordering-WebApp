import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, TrendingUp, Star, Clock, Check, X, ChefHat, Bell, ToggleLeft, ToggleRight, Plus, Edit2, Trash2 } from 'lucide-react';
import { Button, Badge, Spinner, EmptyState, Toggle, Tabs, Modal, Input } from '../../components/ui/index';
import api from '../../utils/api';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

export default function VendorDashboard() {
  const [tab, setTab] = useState('orders');
  const [vendor, setVendor] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [orderFilter, setOrderFilter] = useState('pending');
  const [productModal, setProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [prodForm, setProdForm] = useState({ name: '', price: '', category: 'South Indian', description: '', isVeg: true, preparationTime: 10, image: '' });
  const socketRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchAll();
    socketRef.current = io(process.env.REACT_APP_SOCKET_URL || 'http://localhost:5000');
    socketRef.current.on('new_order', ({ order }) => {
      setOrders(prev => [order, ...prev]);
      toast.success(`New order #${order.orderNumber}! 🔔`, { duration: 5000 });
    });
    socketRef.current.on('order_cancelled', ({ orderId }) => {
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status: 'cancelled' } : o));
      toast.error('Order cancelled by student');
    });
    return () => socketRef.current?.disconnect();
  }, []);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [vRes, pRes, aRes] = await Promise.all([
        api.get('/vendors/my-profile'),
        api.get('/products/my-products'),
        api.get('/vendors/analytics')
      ]);
      setVendor(vRes.data.vendor);
      setProducts(pRes.data.products || []);
      setAnalytics(aRes.data.analytics);
      socketRef.current?.emit('join_vendor', vRes.data.vendor._id);
    } catch { }
    finally { setLoading(false); }
  };

  const fetchOrders = async (status) => {
    try {
      const { data } = await api.get(`/orders/vendor-orders?status=${status}&limit=30`);
      setOrders(data.orders || []);
    } catch { }
  };

  useEffect(() => { if (tab === 'orders') fetchOrders(orderFilter === 'all' ? '' : orderFilter); }, [orderFilter, tab]);

  const updateOrderStatus = async (orderId, status, estimatedTime) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status, estimatedTime });
      setOrders(prev => prev.map(o => o._id === orderId ? { ...o, status } : o));
      toast.success(`Order ${status}`);
    } catch { toast.error('Failed to update order'); }
  };

  const toggleShop = async () => {
    try {
      const { data } = await api.put('/vendors/toggle-status');
      setVendor(prev => ({ ...prev, isOpen: data.isOpen }));
      toast.success(data.isOpen ? 'Shop is now Open!' : 'Shop is now Closed');
    } catch { toast.error('Failed to toggle'); }
  };

  const toggleProduct = async (id) => {
    try {
      await api.put(`/products/${id}/toggle`);
      setProducts(prev => prev.map(p => p._id === id ? { ...p, isAvailable: !p.isAvailable } : p));
    } catch { toast.error('Failed to toggle'); }
  };

  const openProductModal = (product = null) => {
    setEditingProduct(product);
    setProdForm(product ? {
      name: product.name, price: product.price, category: product.category,
      description: product.description || '', isVeg: product.isVeg,
      preparationTime: product.preparationTime, image: product.image || ''
    } : { name: '', price: '', category: 'South Indian', description: '', isVeg: true, preparationTime: 10, image: '' });
    setProductModal(true);
  };

  const saveProduct = async () => {
    if (!prodForm.name || !prodForm.price) return toast.error('Name and price required');
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, prodForm);
        setProducts(prev => prev.map(p => p._id === editingProduct._id ? { ...p, ...prodForm } : p));
        toast.success('Product updated');
      } else {
        const { data } = await api.post('/products', prodForm);
        setProducts(prev => [data.product, ...prev]);
        toast.success('Product added');
      }
      setProductModal(false);
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to save'); }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(prev => prev.filter(p => p._id !== id));
      toast.success('Product deleted');
    } catch { toast.error('Failed to delete'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><Spinner size={40} /></div>;

  const categories = ['South Indian', 'North Indian', 'Chinese', 'Fast Food', 'Beverages', 'Snacks', 'Desserts', 'Healthy'];

  const pendingCount = orders.filter(o => o.status === 'pending').length;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)', padding: '24px', color: '#fff' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '22px', marginBottom: '4px' }}>{vendor?.shopName}</h1>
            <p style={{ opacity: 0.7, fontSize: '14px' }}>Vendor Dashboard</p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            {pendingCount > 0 && (
              <div style={{ background: 'var(--primary)', borderRadius: '20px', padding: '6px 14px', fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Bell size={14} /> {pendingCount} new order{pendingCount > 1 ? 's' : ''}
              </div>
            )}
            <Toggle checked={vendor?.isOpen} onChange={toggleShop} label={vendor?.isOpen ? '🟢 Open' : '🔴 Closed'} />
          </div>
        </div>
        {/* Stats */}
        {analytics && (
          <div style={{ maxWidth: '1000px', margin: '16px auto 0', display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>
            {[
              { icon: '📦', label: "Today's Orders", value: analytics.todayOrders },
              { icon: '💰', label: 'Total Revenue', value: `₹${analytics.totalRevenue?.toLocaleString() || 0}` },
              { icon: '⭐', label: 'Avg Rating', value: Number(analytics.avgRating || 0).toFixed(1) },
              { icon: '🛍️', label: 'Total Orders', value: analytics.totalOrders }
            ].map(s => (
              <div key={s.label} style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '12px', padding: '14px', textAlign: 'center' }}>
                <div style={{ fontSize: '20px', marginBottom: '4px' }}>{s.icon}</div>
                <div style={{ fontWeight: 800, fontSize: '18px', marginBottom: '2px' }}>{s.value}</div>
                <div style={{ fontSize: '11px', opacity: 0.7 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '20px 16px' }}>
        <div style={{ marginBottom: '20px' }}>
          <Tabs
            tabs={[
              { value: 'orders', label: `Orders${pendingCount > 0 ? ` (${pendingCount})` : ''}` },
              { value: 'menu', label: 'Menu' },
              { value: 'analytics', label: 'Analytics' }
            ]}
            activeTab={tab}
            onChange={setTab}
          />
        </div>

        {/* ORDERS TAB */}
        {tab === 'orders' && (
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
              {[
                { value: 'pending', label: '⏳ Pending' },
                { value: 'confirmed', label: '✅ Confirmed' },
                { value: 'preparing', label: '👨‍🍳 Preparing' },
                { value: 'ready', label: '🛍️ Ready' },
                { value: 'completed', label: '✔ Done' },
                { value: 'all', label: 'All' }
              ].map(f => (
                <button key={f.value} onClick={() => setOrderFilter(f.value)} style={{
                  padding: '7px 14px', borderRadius: '20px', border: 'none', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
                  background: orderFilter === f.value ? 'var(--primary)' : '#fff',
                  color: orderFilter === f.value ? '#fff' : 'var(--text-muted)',
                  border: `1px solid ${orderFilter === f.value ? 'var(--primary)' : 'var(--border)'}`,
                  boxShadow: orderFilter === f.value ? '0 4px 12px rgba(255,87,34,0.25)' : 'none'
                }}>{f.label}</button>
              ))}
            </div>
            {orders.length === 0
              ? <EmptyState icon="📋" title="No orders" description="Orders will appear here" />
              : <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {orders.map(order => (
                  <div key={order._id} style={{ background: '#fff', borderRadius: '14px', padding: '16px', border: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '15px' }}>#{order.orderNumber}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                          {order.userId?.name} · {new Date(order.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <Badge color={
                          order.status === 'completed' ? 'green' :
                          order.status === 'ready' ? 'green' :
                          order.status === 'preparing' ? 'yellow' :
                          order.status === 'confirmed' ? 'blue' :
                          ['cancelled', 'rejected'].includes(order.status) ? 'red' : 'gray'
                        }>{order.status}</Badge>
                        <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '16px' }}>₹{order.total}</span>
                      </div>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '12px' }}>
                      {order.items.map(i => `${i.name} ×${i.quantity}`).join(', ')}
                    </div>
                    {order.specialInstructions && (
                      <div style={{ background: '#FFFBEB', borderRadius: '8px', padding: '8px 12px', fontSize: '13px', marginBottom: '12px', color: '#92400E' }}>
                        📝 {order.specialInstructions}
                      </div>
                    )}
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {order.status === 'pending' && (
                        <>
                          <Button size="sm" onClick={() => updateOrderStatus(order._id, 'confirmed', 15)}><Check size={14} /> Accept</Button>
                          <Button size="sm" variant="danger" onClick={() => updateOrderStatus(order._id, 'rejected')}><X size={14} /> Reject</Button>
                        </>
                      )}
                      {order.status === 'confirmed' && (
                        <Button size="sm" onClick={() => updateOrderStatus(order._id, 'preparing', 10)}><ChefHat size={14} /> Start Cooking</Button>
                      )}
                      {order.status === 'preparing' && (
                        <Button size="sm" onClick={() => updateOrderStatus(order._id, 'ready')}>🛍️ Mark Ready</Button>
                      )}
                      {order.status === 'ready' && (
                        <Button size="sm" onClick={() => updateOrderStatus(order._id, 'completed')}>✅ Mark Collected</Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            }
          </div>
        )}

        {/* MENU TAB */}
        {tab === 'menu' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '18px' }}>Menu ({products.length} items)</h2>
              <Button size="sm" onClick={() => openProductModal()}>
                <Plus size={15} /> Add Item
              </Button>
            </div>
            {products.length === 0
              ? <EmptyState icon="🍽️" title="No menu items" description="Add products to your menu" action={<Button onClick={() => openProductModal()}>Add First Item</Button>} />
              : <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px,1fr))', gap: '12px' }}>
                {products.map(p => (
                  <div key={p._id} style={{ background: '#fff', borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                    <div style={{ position: 'relative', height: '140px' }}>
                      <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={e => e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300'} />
                      <div style={{ position: 'absolute', top: '8px', right: '8px', display: 'flex', gap: '4px' }}>
                        <button onClick={() => openProductModal(p)} style={{ background: '#fff', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', display: 'flex' }}><Edit2 size={14} /></button>
                        <button onClick={() => deleteProduct(p._id)} style={{ background: '#FEE2E2', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', display: 'flex' }}><Trash2 size={14} color="var(--error)" /></button>
                      </div>
                    </div>
                    <div style={{ padding: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                        <div style={{ fontWeight: 700, fontSize: '14px' }}>{p.name}</div>
                        <span style={{ fontWeight: 800, color: 'var(--primary)', fontSize: '15px' }}>₹{p.price}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '10px' }}>{p.category}</div>
                      <Toggle checked={p.isAvailable} onChange={() => toggleProduct(p._id)} label={p.isAvailable ? 'Available' : 'Unavailable'} />
                    </div>
                  </div>
                ))}
              </div>
            }
          </div>
        )}

        {/* ANALYTICS TAB */}
        {tab === 'analytics' && analytics && (
          <div style={{ display: 'grid', gap: '16px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px,1fr))', gap: '12px' }}>
              {analytics.topProducts?.map(p => (
                <div key={p._id} style={{ background: '#fff', borderRadius: '14px', padding: '16px', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: '20px', marginBottom: '8px' }}>🔥</div>
                  <div style={{ fontWeight: 700, marginBottom: '4px' }}>{p._id}</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{p.count} orders · ₹{p.revenue}</div>
                </div>
              ))}
            </div>
            <div style={{ background: '#fff', borderRadius: '14px', padding: '20px', border: '1px solid var(--border)' }}>
              <h3 style={{ marginBottom: '16px' }}>Revenue (Last 30 days)</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {analytics.revenueData?.slice(0, 10).map(d => (
                  <div key={d._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border-light)', fontSize: '14px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{d._id}</span>
                    <div style={{ display: 'flex', gap: '16px' }}>
                      <span>{d.orders} orders</span>
                      <span style={{ fontWeight: 700, color: 'var(--primary)' }}>₹{d.revenue}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Modal */}
      <Modal isOpen={productModal} onClose={() => setProductModal(false)} title={editingProduct ? 'Edit Product' : 'Add Product'}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input label="Product Name *" placeholder="e.g. Masala Dosa" value={prodForm.name} onChange={e => setProdForm({ ...prodForm, name: e.target.value })} />
          <Input label="Price (₹) *" type="number" placeholder="45" value={prodForm.price} onChange={e => setProdForm({ ...prodForm, price: e.target.value })} />
          <div>
            <label style={{ fontSize: '14px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Category</label>
            <select value={prodForm.category} onChange={e => setProdForm({ ...prodForm, category: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit' }}>
              {categories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: '14px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Description</label>
            <textarea value={prodForm.description} onChange={e => setProdForm({ ...prodForm, description: e.target.value })} rows={2}
              style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', resize: 'none' }} />
          </div>
          <Input label="Image URL (Unsplash/any)" placeholder="https://images.unsplash.com/..." value={prodForm.image} onChange={e => setProdForm({ ...prodForm, image: e.target.value })} />
          <Input label="Prep Time (mins)" type="number" value={prodForm.preparationTime} onChange={e => setProdForm({ ...prodForm, preparationTime: e.target.value })} />
          <Toggle checked={prodForm.isVeg} onChange={v => setProdForm({ ...prodForm, isVeg: v })} label={prodForm.isVeg ? '🟢 Vegetarian' : '🔴 Non-Vegetarian'} />
          <div style={{ display: 'flex', gap: '10px', paddingTop: '4px' }}>
            <Button onClick={saveProduct} style={{ flex: 1 }}>{editingProduct ? 'Update Product' : 'Add Product'}</Button>
            <Button variant="outline" onClick={() => setProductModal(false)} style={{ flex: 1 }}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
