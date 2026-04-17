import React, { useState } from 'react';
import { User, Phone, GraduationCap, Wallet as WalletIcon, Plus, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { Button, Input, Badge } from '../../components/ui/index';
import useAuthStore from '../../store/authStore';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export function Profile() {
  const { user, updateUser } = useAuthStore();
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '', collegeId: user?.collegeId || '' });
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', form);
      updateUser(data.user);
      toast.success('Profile updated!');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to update');
    } finally { setSaving(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '24px 16px' }}>
      <div style={{ maxWidth: '560px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '24px', marginBottom: '24px' }}>My Profile</h1>

        {/* Avatar */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1px solid var(--border)', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{
            width: 72, height: 72, borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), #FF8A65)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '28px', fontWeight: 700
          }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '18px' }}>{user?.name}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>{user?.email}</div>
            <Badge color={user?.role === 'admin' ? 'purple' : user?.role === 'vendor' ? 'green' : 'orange'}>{user?.role}</Badge>
          </div>
        </div>

        <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', border: '1px solid var(--border)', marginBottom: '16px' }}>
          <h3 style={{ marginBottom: '20px', fontSize: '16px' }}>Edit Info</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <Input label="Full Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} icon={User} />
            <Input label="Phone Number" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} icon={Phone} />
            <Input label="College ID" value={form.collegeId} onChange={e => setForm({ ...form, collegeId: e.target.value })} icon={GraduationCap} />
            <Button onClick={save} loading={saving}>Save Changes</Button>
          </div>
        </div>

        {/* Wallet balance */}
        <div style={{ background: 'linear-gradient(135deg, var(--primary), #FF8A65)', borderRadius: '16px', padding: '20px', color: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '13px', opacity: 0.85, marginBottom: '4px' }}>Wallet Balance</div>
              <div style={{ fontSize: '32px', fontWeight: 800 }}>₹{user?.walletBalance || 0}</div>
            </div>
            <WalletIcon size={40} opacity={0.4} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function Wallet() {
  const { user, updateUser } = useAuthStore();
  const [balance, setBalance] = useState(user?.walletBalance || 0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [amount, setAmount] = useState('');

  React.useEffect(() => {
    api.get('/wallet').then(({ data }) => {
      setBalance(data.balance);
      setTransactions(data.transactions || []);
    }).finally(() => setLoading(false));
  }, []);

  const addMoney = async (amt) => {
    setAdding(true);
    try {
      const { data } = await api.post('/wallet/add', { amount: amt });
      setBalance(data.balance);
      updateUser({ walletBalance: data.balance });
      const { data: wData } = await api.get('/wallet');
      setTransactions(wData.transactions || []);
      toast.success(`₹${amt} added to wallet!`);
      setAmount('');
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed');
    } finally { setAdding(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '24px 16px' }}>
      <div style={{ maxWidth: '560px', margin: '0 auto' }}>
        <h1 style={{ fontSize: '24px', marginBottom: '24px' }}>Campus Wallet</h1>

        {/* Balance card */}
        <div style={{
          background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
          borderRadius: '20px', padding: '28px', color: '#fff', marginBottom: '20px',
          position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: '-40px', right: '-40px', width: '160px', height: '160px', borderRadius: '50%', background: 'rgba(255,87,34,0.15)' }} />
          <div style={{ position: 'absolute', bottom: '-30px', left: '40%', width: '100px', height: '100px', borderRadius: '50%', background: 'rgba(255,193,7,0.1)' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <WalletIcon size={24} />
              <span style={{ fontSize: '14px', opacity: 0.8 }}>Available Balance</span>
            </div>
            <div style={{ fontSize: '48px', fontWeight: 800, marginBottom: '8px' }}>₹{balance}</div>
            <div style={{ fontSize: '13px', opacity: 0.6 }}>CampusEats Digital Wallet</div>
          </div>
        </div>

        {/* Add money */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', border: '1px solid var(--border)', marginBottom: '20px' }}>
          <h3 style={{ marginBottom: '14px', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Plus size={16} color="var(--primary)" /> Add Money (Simulated)
          </h3>
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
            {[50, 100, 200, 500].map(amt => (
              <button key={amt} onClick={() => addMoney(amt)} style={{
                padding: '8px 18px', borderRadius: '10px', border: '1.5px solid var(--primary)',
                color: 'var(--primary)', background: 'transparent', fontWeight: 700, fontSize: '14px', cursor: 'pointer'
              }}>+₹{amt}</button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input type="number" placeholder="Custom amount" value={amount} onChange={e => setAmount(e.target.value)}
              style={{ flex: 1, padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit' }} />
            <Button onClick={() => amount > 0 && addMoney(Number(amount))} loading={adding} disabled={!amount || amount <= 0}>Add</Button>
          </div>
        </div>

        {/* Transactions */}
        <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', border: '1px solid var(--border)' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '15px' }}>Transaction History</h3>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Loading...</div>
          ) : transactions.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '32px', marginBottom: '8px' }}>💸</div>
              No transactions yet
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
              {transactions.map((t, i) => (
                <div key={t._id} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '12px 0', borderBottom: i < transactions.length - 1 ? '1px solid var(--border-light)' : 'none'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '10px',
                      background: t.type === 'credit' ? '#D1FAE5' : '#FEE2E2',
                      display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                      {t.type === 'credit'
                        ? <ArrowDownLeft size={16} color="var(--success)" />
                        : <ArrowUpRight size={16} color="var(--error)" />}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '14px' }}>{t.description}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{new Date(t.createdAt).toLocaleString()}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 800, fontSize: '15px', color: t.type === 'credit' ? 'var(--success)' : 'var(--error)' }}>
                      {t.type === 'credit' ? '+' : '-'}₹{t.amount}
                    </div>
                    {t.balanceAfter !== undefined && <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Bal: ₹{t.balanceAfter}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
