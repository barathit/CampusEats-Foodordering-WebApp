import React, { useState, useEffect } from 'react';
import { Users, Store, ShoppingBag, TrendingUp, Check, X, Bell, Eye } from 'lucide-react';
import { Button, Badge, Spinner, EmptyState, Tabs, Modal, Input } from '../../components/ui/index';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingVendors, setPendingVendors] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notifModal, setNotifModal] = useState(false);
  const [notifForm, setNotifForm] = useState({ title: '', body: '', targetRole: 'student' });

  useEffect(() => { fetchDashboard(); }, []);
  useEffect(() => {
    if (tab === 'users') fetchUsers();
    if (tab === 'vendors') fetchPending();
    if (tab === 'orders') fetchOrders();
  }, [tab]);

  const fetchDashboard = async () => {
    try {
      const { data } = await api.get('/admin/dashboard');
      setStats(data.stats);
    } catch { } finally { setLoading(false); }
  };

  const fetchUsers = async () => {
    const { data } = await api.get('/admin/users?limit=50');
    setUsers(data.users || []);
  };

  const fetchPending = async () => {
    const { data } = await api.get('/admin/vendors/pending');
    setPendingVendors(data.vendors || []);
  };

  const fetchOrders = async () => {
    const { data } = await api.get('/admin/orders?limit=50');
    setAllOrders(data.orders || []);
  };

  const approveVendor = async (id, approve) => {
    try {
      await api.put(`/admin/vendors/${id}/approve`, { approve });
      setPendingVendors(prev => prev.filter(v => v._id !== id));
      toast.success(approve ? 'Vendor approved!' : 'Vendor rejected');
    } catch { toast.error('Failed'); }
  };

  const toggleUser = async (id) => {
    try {
      const { data } = await api.put(`/admin/users/${id}/toggle`);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: data.isActive } : u));
      toast.success('User status updated');
    } catch { toast.error('Failed'); }
  };

  const sendNotification = async () => {
    if (!notifForm.title || !notifForm.body) return toast.error('Fill all fields');
    try {
      const { data } = await api.post('/admin/notifications/send', notifForm);
      toast.success(data.message);
      setNotifModal(false);
    } catch { toast.error('Failed to send'); }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}><Spinner size={40} /></div>;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)', padding: '24px', color: '#fff' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '24px', marginBottom: '4px' }}>⚙️ Admin Dashboard</h1>
            <p style={{ opacity: 0.7, fontSize: '14px' }}>CampusEats Control Center</p>
          </div>
          <Button size="sm" onClick={() => setNotifModal(true)} style={{ background: 'rgba(255,255,255,0.15)', color: '#fff', border: 'none' }}>
            <Bell size={15} /> Send Notification
          </Button>
        </div>
        {stats && (
          <div style={{ maxWidth: '1100px', margin: '16px auto 0', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
            {[
              { icon: <Users size={20} />, label: 'Total Students', value: stats.totalUsers, color: '#3B82F6' },
              { icon: <Store size={20} />, label: 'Active Vendors', value: stats.totalVendors, color: '#10B981' },
              { icon: <ShoppingBag size={20} />, label: 'Total Orders', value: stats.totalOrders, color: '#F59E0B' },
              { icon: <TrendingUp size={20} />, label: "Today's Revenue", value: `₹${stats.todayRevenue || 0}`, color: '#EF4444' },
              { icon: '📋', label: "Today's Orders", value: stats.todayOrders, color: '#8B5CF6' },
              { icon: '⏳', label: 'Pending Vendors', value: stats.pendingVendors, color: '#EC4899' }
            ].map(s => (
              <div key={s.label} style={{ background: 'rgba(255,255,255,0.1)', borderRadius: '12px', padding: '16px' }}>
                <div style={{ marginBottom: '8px', opacity: 0.8, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {typeof s.icon === 'string' ? <span style={{ fontSize: '18px' }}>{s.icon}</span> : s.icon}
                </div>
                <div style={{ fontWeight: 800, fontSize: '22px', marginBottom: '2px' }}>{s.value}</div>
                <div style={{ fontSize: '12px', opacity: 0.7 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '20px 16px' }}>
        <div style={{ marginBottom: '20px' }}>
          <Tabs
            tabs={[
              { value: 'overview', label: 'Overview' },
              { value: 'vendors', label: `Vendors${stats?.pendingVendors ? ` (${stats.pendingVendors})` : ''}` },
              { value: 'users', label: 'Users' },
              { value: 'orders', label: 'Orders' }
            ]}
            activeTab={tab}
            onChange={setTab}
          />
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && stats && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ background: '#fff', borderRadius: '14px', padding: '20px', border: '1px solid var(--border)' }}>
              <h3 style={{ marginBottom: '16px' }}>Recent Orders</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border)' }}>
                      {['Order #', 'Student', 'Vendor', 'Amount', 'Status', 'Time'].map(h => (
                        <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: 600, whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {stats.recentOrders?.map(o => (
                      <tr key={o._id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '10px 12px', fontWeight: 700 }}>#{o.orderNumber}</td>
                        <td style={{ padding: '10px 12px' }}>{o.userId?.name}</td>
                        <td style={{ padding: '10px 12px' }}>{o.vendorId?.shopName}</td>
                        <td style={{ padding: '10px 12px', fontWeight: 700, color: 'var(--primary)' }}>₹{o.total}</td>
                        <td style={{ padding: '10px 12px' }}>
                          <Badge color={o.status === 'completed' ? 'green' : ['cancelled', 'rejected'].includes(o.status) ? 'red' : 'yellow'}>
                            {o.status}
                          </Badge>
                        </td>
                        <td style={{ padding: '10px 12px', color: 'var(--text-muted)' }}>{new Date(o.createdAt).toLocaleTimeString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div style={{ background: '#fff', borderRadius: '14px', padding: '20px', border: '1px solid var(--border)' }}>
              <h3 style={{ marginBottom: '16px' }}>Monthly Revenue</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {stats.monthlyRevenue?.map(m => {
                  const maxRev = Math.max(...(stats.monthlyRevenue?.map(x => x.revenue) || [1]));
                  const pct = (m.revenue / maxRev) * 100;
                  return (
                    <div key={m._id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '13px', color: 'var(--text-muted)', minWidth: '80px' }}>{m._id}</span>
                      <div style={{ flex: 1, height: '10px', borderRadius: '5px', background: '#F3F4F6', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: 'var(--primary)', borderRadius: '5px', transition: 'width 0.5s' }} />
                      </div>
                      <span style={{ fontSize: '13px', fontWeight: 700, minWidth: '80px', textAlign: 'right' }}>₹{m.revenue?.toLocaleString()}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* VENDORS */}
        {tab === 'vendors' && (
          <div>
            <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>Pending Approvals ({pendingVendors.length})</h3>
            {pendingVendors.length === 0
              ? <EmptyState icon="✅" title="No pending vendors" description="All vendors have been reviewed" />
              : <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {pendingVendors.map(v => (
                  <div key={v._id} style={{ background: '#fff', borderRadius: '14px', padding: '20px', border: '1px solid var(--border)', display: 'flex', gap: '16px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <img src={v.logo || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=100'} alt="" style={{ width: '60px', height: '60px', borderRadius: '12px', objectFit: 'cover', flexShrink: 0 }} onError={e => e.target.src = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=100'} />
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '4px' }}>{v.shopName}</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>{v.userId?.name} · {v.userId?.email}</div>
                      <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{v.category} · {v.location || 'Campus'}</div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Button size="sm" onClick={() => approveVendor(v._id, true)}><Check size={14} /> Approve</Button>
                      <Button size="sm" variant="danger" onClick={() => approveVendor(v._id, false)}><X size={14} /> Reject</Button>
                    </div>
                  </div>
                ))}
              </div>
            }
          </div>
        )}

        {/* USERS */}
        {tab === 'users' && (
          <div>
            <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>All Users ({users.length})</h3>
            <div style={{ background: '#fff', borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border)' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead style={{ background: '#F9FAFB' }}>
                    <tr>
                      {['Name', 'Email', 'Role', 'Joined', 'Status', 'Action'].map(h => (
                        <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u._id} style={{ borderTop: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--primary)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '13px', flexShrink: 0 }}>{u.name?.[0]}</div>
                          {u.name}
                        </td>
                        <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{u.email}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <Badge color={u.role === 'admin' ? 'purple' : u.role === 'vendor' ? 'green' : 'blue'}>{u.role}</Badge>
                        </td>
                        <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{new Date(u.createdAt).toLocaleDateString()}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <Badge color={u.isActive ? 'green' : 'red'}>{u.isActive ? 'Active' : 'Blocked'}</Badge>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <Button size="sm" variant={u.isActive ? 'danger' : 'outline'} onClick={() => toggleUser(u._id)}>
                            {u.isActive ? 'Block' : 'Unblock'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <div>
            <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>All Orders ({allOrders.length})</h3>
            <div style={{ background: '#fff', borderRadius: '14px', overflow: 'hidden', border: '1px solid var(--border)' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '14px' }}>
                  <thead style={{ background: '#F9FAFB' }}>
                    <tr>
                      {['Order #', 'Student', 'Vendor', 'Items', 'Total', 'Payment', 'Status', 'Date'].map(h => (
                        <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {allOrders.map(o => (
                      <tr key={o._id} style={{ borderTop: '1px solid var(--border-light)' }}>
                        <td style={{ padding: '12px 16px', fontWeight: 700 }}>#{o.orderNumber}</td>
                        <td style={{ padding: '12px 16px' }}>{o.userId?.name}</td>
                        <td style={{ padding: '12px 16px' }}>{o.vendorId?.shopName}</td>
                        <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{o.items?.length} items</td>
                        <td style={{ padding: '12px 16px', fontWeight: 700, color: 'var(--primary)' }}>₹{o.total}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <Badge color={o.paymentStatus === 'paid' ? 'green' : o.paymentStatus === 'refunded' ? 'yellow' : 'gray'}>{o.paymentStatus}</Badge>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <Badge color={o.status === 'completed' ? 'green' : ['cancelled', 'rejected'].includes(o.status) ? 'red' : o.status === 'ready' ? 'green' : 'yellow'}>
                            {o.status}
                          </Badge>
                        </td>
                        <td style={{ padding: '12px 16px', color: 'var(--text-muted)' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Notification Modal */}
      <Modal isOpen={notifModal} onClose={() => setNotifModal(false)} title="Send Push Notification">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <Input label="Title" placeholder="Notification title" value={notifForm.title} onChange={e => setNotifForm({ ...notifForm, title: e.target.value })} />
          <div>
            <label style={{ fontSize: '14px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Message</label>
            <textarea value={notifForm.body} onChange={e => setNotifForm({ ...notifForm, body: e.target.value })} rows={3}
              placeholder="Notification message..."
              style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', resize: 'none' }} />
          </div>
          <div>
            <label style={{ fontSize: '14px', fontWeight: 600, display: 'block', marginBottom: '6px' }}>Target</label>
            <select value={notifForm.targetRole} onChange={e => setNotifForm({ ...notifForm, targetRole: e.target.value })}
              style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit' }}>
              <option value="student">All Students</option>
              <option value="vendor">All Vendors</option>
              <option value="">Everyone</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button onClick={sendNotification} style={{ flex: 1 }}>Send Notification</Button>
            <Button variant="outline" onClick={() => setNotifModal(false)} style={{ flex: 1 }}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
