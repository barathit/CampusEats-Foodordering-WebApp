import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Clock, Star, Filter, Flame, ChevronRight } from 'lucide-react';
import { Skeleton, Card, Badge } from '../../components/ui/index';
import api from '../../utils/api';
import useAuthStore from '../../store/authStore';

export default function Home() {
  const { user } = useAuthStore();
  const [vendors, setVendors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [featuredProducts, setFeaturedProducts] = useState([]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [vRes, cRes, pRes] = await Promise.all([
        api.get(`/vendors?${activeCategory !== 'All' ? `category=${activeCategory}` : ''}${search ? `&search=${search}` : ''}`),
        api.get('/categories'),
        api.get('/products?limit=8')
      ]);
      setVendors(vRes.data.vendors || []);
      setCategories([{ name: 'All', icon: '🍽️' }, ...(cRes.data.categories || [])]);
      setFeaturedProducts(pRes.data.products || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [activeCategory, search]);

  useEffect(() => {
    const t = setTimeout(fetchData, search ? 400 : 0);
    return () => clearTimeout(t);
  }, [fetchData]);

  const getGreeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, var(--primary) 0%, #FF8A65 100%)',
        padding: '28px 24px 80px', position: 'relative', overflow: 'hidden'
      }}>
        <div style={{ position: 'absolute', top: '-50px', right: '-50px', width: '200px', height: '200px', borderRadius: '50%', background: 'rgba(255,255,255,0.08)' }} />
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: '14px', marginBottom: '4px' }}>{getGreeting()},</p>
          <h1 style={{ color: '#fff', fontSize: '26px', marginBottom: '20px' }}>
            {user?.name?.split(' ')[0]} 👋
          </h1>
          {/* Search */}
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: '#999', zIndex: 1 }} />
            <input
              type="text"
              placeholder="Search food, stalls, cuisines..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', padding: '14px 16px 14px 46px', borderRadius: '14px',
                border: 'none', fontSize: '15px', background: '#fff',
                boxShadow: '0 8px 24px rgba(0,0,0,0.15)'
              }}
            />
          </div>
        </div>
      </div>

      <div style={{ maxWidth: '900px', margin: '-44px auto 0', padding: '0 24px 40px', position: 'relative', zIndex: 1 }}>
        {/* Quick stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '12px', marginBottom: '24px' }}>
          {[
            { icon: '🏪', label: `${vendors.length} Stalls`, sub: 'Open now' },
            { icon: '⏱️', label: '5-20 min', sub: 'Avg pickup' },
            { icon: '🎁', label: 'Offers', sub: 'Available' }
          ].map(s => (
            <div key={s.label} style={{
              background: '#fff', borderRadius: '14px', padding: '16px',
              boxShadow: 'var(--shadow)', textAlign: 'center'
            }}>
              <div style={{ fontSize: '24px', marginBottom: '4px' }}>{s.icon}</div>
              <div style={{ fontWeight: 700, fontSize: '14px' }}>{s.label}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{s.sub}</div>
            </div>
          ))}
        </div>

        {/* Categories */}
        <div style={{ marginBottom: '28px' }}>
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '8px' }}>
            {categories.map(cat => (
              <button
                key={cat.name}
                onClick={() => setActiveCategory(cat.name)}
                style={{
                  flexShrink: 0, display: 'flex', alignItems: 'center', gap: '6px',
                  padding: '8px 16px', borderRadius: '20px', border: 'none', cursor: 'pointer',
                  fontWeight: 600, fontSize: '13px', transition: 'all 0.2s',
                  background: activeCategory === cat.name ? 'var(--primary)' : '#fff',
                  color: activeCategory === cat.name ? '#fff' : 'var(--text-muted)',
                  boxShadow: activeCategory === cat.name ? '0 4px 12px rgba(255,87,34,0.3)' : 'var(--shadow-sm)'
                }}
              >
                <span>{cat.icon}</span> {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Featured products */}
        {!search && activeCategory === 'All' && (
          <div style={{ marginBottom: '32px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Flame size={20} color="var(--primary)" /> Popular Items
              </h2>
            </div>
            <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
              {loading
                ? Array(4).fill(0).map((_, i) => (
                  <div key={i} style={{ flexShrink: 0, width: '160px' }}>
                    <Skeleton height={120} />
                    <div style={{ marginTop: '8px' }}><Skeleton height={14} /></div>
                    <div style={{ marginTop: '6px' }}><Skeleton height={12} width="60%" /></div>
                  </div>
                ))
                : featuredProducts.map(p => (
                  <Link
                    key={p._id}
                    to={`/vendor/${p.vendorId?._id}`}
                    style={{
                      flexShrink: 0, width: '160px', background: '#fff', borderRadius: '14px',
                      overflow: 'hidden', boxShadow: 'var(--shadow-sm)', display: 'block',
                      border: '1px solid var(--border)', transition: 'all 0.2s'
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
                  >
                    <div style={{ height: '110px', overflow: 'hidden', position: 'relative' }}>
                      <img src={p.image} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} onError={e => e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300'} />
                      <span style={{
                        position: 'absolute', top: '6px', left: '6px', width: '16px', height: '16px',
                        borderRadius: '50%', border: `2px solid ${p.isVeg ? '#4CAF50' : '#F44336'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', fontSize: '8px'
                      }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: p.isVeg ? '#4CAF50' : '#F44336', display: 'block' }} />
                      </span>
                    </div>
                    <div style={{ padding: '10px' }}>
                      <div style={{ fontWeight: 700, fontSize: '13px', marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                      <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--primary)' }}>₹{p.price}</div>
                    </div>
                  </Link>
                ))
              }
            </div>
          </div>
        )}

        {/* Vendors */}
        <div>
          <h2 style={{ fontSize: '20px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {activeCategory === 'All' ? 'All Stalls' : activeCategory}
            <span style={{ fontSize: '13px', color: 'var(--text-muted)', fontWeight: 400 }}>{vendors.length} available</span>
          </h2>
          {loading
            ? <div style={{ display: 'grid', gap: '16px' }}>
              {Array(3).fill(0).map((_, i) => <VendorCardSkeleton key={i} />)}
            </div>
            : vendors.length === 0
              ? <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                <div style={{ fontSize: '48px', marginBottom: '12px' }}>🔍</div>
                <h3>No stalls found</h3>
                <p style={{ color: 'var(--text-muted)' }}>Try a different category or search term</p>
              </div>
              : <div style={{ display: 'grid', gap: '16px' }}>
                {vendors.map(v => <VendorCard key={v._id} vendor={v} />)}
              </div>
          }
        </div>
      </div>
    </div>
  );
}

function VendorCard({ vendor }) {
  return (
    <Link to={`/vendor/${vendor._id}`} style={{ display: 'block', textDecoration: 'none' }}>
      <div style={{
        background: '#fff', borderRadius: '16px', overflow: 'hidden',
        boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)', transition: 'all 0.2s'
      }}
        onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
        onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'var(--shadow-sm)'; }}
      >
        <div style={{ position: 'relative', height: '160px' }}>
          <img
            src={vendor.coverImage || vendor.logo || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600'}
            alt={vendor.shopName}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => e.target.src = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=600'}
          />
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.5) 100%)' }} />
          {!vendor.isOpen && (
            <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <span style={{ background: '#fff', padding: '6px 16px', borderRadius: '20px', fontWeight: 700, fontSize: '14px' }}>Closed</span>
            </div>
          )}
          <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
            <Badge color={vendor.isOpen ? 'green' : 'red'}>{vendor.isOpen ? 'Open' : 'Closed'}</Badge>
          </div>
        </div>
        <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '14px' }}>
          <img
            src={vendor.logo || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=100'}
            alt={vendor.shopName}
            style={{ width: '52px', height: '52px', borderRadius: '12px', objectFit: 'cover', border: '2px solid var(--border)', flexShrink: 0 }}
            onError={e => e.target.src = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=100'}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '4px' }}>{vendor.shopName}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{vendor.description}</div>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                <Star size={13} fill="#F59E0B" color="#F59E0B" />
                <span style={{ fontWeight: 600 }}>{Number(vendor.avgRating || 0).toFixed(1)}</span>
                <span style={{ color: 'var(--text-muted)' }}>({vendor.ratingCount || 0})</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--text-muted)' }}>
                <Clock size={13} /> {vendor.deliveryTime || '10-15 mins'}
              </div>
              {vendor.minOrder > 0 && (
                <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Min ₹{vendor.minOrder}</div>
              )}
            </div>
          </div>
          <ChevronRight size={18} color="var(--text-muted)" />
        </div>
      </div>
    </Link>
  );
}

function VendorCardSkeleton() {
  return (
    <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', border: '1px solid var(--border)' }}>
      <Skeleton height={160} borderRadius={0} />
      <div style={{ padding: '16px', display: 'flex', gap: '14px' }}>
        <Skeleton width={52} height={52} borderRadius={12} />
        <div style={{ flex: 1 }}>
          <Skeleton height={16} width="60%" />
          <div style={{ marginTop: '8px' }}><Skeleton height={12} width="90%" /></div>
          <div style={{ marginTop: '8px' }}><Skeleton height={12} width="50%" /></div>
        </div>
      </div>
    </div>
  );
}
