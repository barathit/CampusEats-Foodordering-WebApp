import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Star, Clock, ShoppingCart, Plus, Minus, ArrowLeft, Search } from 'lucide-react';
import { Button, Badge, Spinner, EmptyState } from '../../components/ui/index';
import useCartStore from '../../store/cartStore';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function VendorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);

  const { items, addItem, updateQuantity, removeItem } = useCartStore();
  const cartTotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const cartCount = items.reduce((s, i) => s + i.quantity, 0);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        const [vRes, pRes] = await Promise.all([api.get(`/vendors/${id}`), api.get(`/products?vendorId=${id}`)]);
        setVendor(vRes.data.vendor);
        setProducts(pRes.data.products || []);
      } catch { navigate('/home'); }
      finally { setLoading(false); }
    };
    fetchAll();
  }, [id, navigate]);

  const categories = ['All', ...new Set(products.map(p => p.category))];

  const filtered = products.filter(p => {
    const matchCat = activeCategory === 'All' || p.category === activeCategory;
    const matchVeg = !vegOnly || p.isVeg;
    const matchSearch = !search || p.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchVeg && matchSearch;
  });

  const getQty = (pid) => items.find(i => i._id === pid)?.quantity || 0;

  const handleAdd = (product) => {
    addItem(product, vendor._id, vendor.shopName);
    toast.success(`${product.name} added to cart`, { duration: 1500 });
  };

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
      <Spinner size={40} />
    </div>
  );

  if (!vendor) return null;

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', paddingBottom: '100px' }}>
      {/* Cover */}
      <div style={{ position: 'relative', height: '240px', overflow: 'hidden' }}>
        <img
          src={vendor.coverImage || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=900'}
          alt={vendor.shopName}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          onError={e => e.target.src = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=900'}
        />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.6) 100%)' }} />
        <button onClick={() => navigate(-1)} style={{
          position: 'absolute', top: '16px', left: '16px', background: 'rgba(255,255,255,0.9)',
          border: 'none', borderRadius: '10px', padding: '8px', cursor: 'pointer', display: 'flex'
        }}>
          <ArrowLeft size={20} />
        </button>
      </div>

      <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 16px' }}>
        {/* Vendor info card */}
        <div style={{
          background: '#fff', borderRadius: '20px', padding: '20px',
          marginTop: '-50px', position: 'relative', boxShadow: 'var(--shadow-lg)',
          display: 'flex', gap: '16px', alignItems: 'flex-start', marginBottom: '20px'
        }}>
          <img
            src={vendor.logo || 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=150'}
            alt={vendor.shopName}
            style={{ width: '72px', height: '72px', borderRadius: '14px', objectFit: 'cover', border: '3px solid var(--border)', flexShrink: 0 }}
            onError={e => e.target.src = 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=150'}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
              <h1 style={{ fontSize: '20px' }}>{vendor.shopName}</h1>
              <Badge color={vendor.isOpen ? 'green' : 'red'}>{vendor.isOpen ? '● Open' : '● Closed'}</Badge>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px' }}>{vendor.description}</p>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px' }}>
                <Star size={14} fill="#F59E0B" color="#F59E0B" />
                <strong>{Number(vendor.avgRating || 0).toFixed(1)}</strong>
                <span style={{ color: 'var(--text-muted)' }}>({vendor.ratingCount || 0} ratings)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--text-muted)' }}>
                <Clock size={13} /> {vendor.deliveryTime || '10-15 mins'}
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div style={{ background: '#fff', borderRadius: '14px', padding: '16px', marginBottom: '16px', boxShadow: 'var(--shadow-sm)' }}>
          <div style={{ position: 'relative', marginBottom: '12px' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#999' }} />
            <input
              placeholder="Search in menu..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%', padding: '10px 12px 10px 36px', borderRadius: '10px',
                border: '1.5px solid var(--border)', fontSize: '14px'
              }}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto' }}>
            {categories.map(c => (
              <button key={c} onClick={() => setActiveCategory(c)} style={{
                flexShrink: 0, padding: '6px 14px', borderRadius: '16px', border: 'none',
                fontSize: '13px', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s',
                background: activeCategory === c ? 'var(--primary)' : '#F3F4F6',
                color: activeCategory === c ? '#fff' : 'var(--text-muted)'
              }}>{c}</button>
            ))}
            <button onClick={() => setVegOnly(!vegOnly)} style={{
              flexShrink: 0, padding: '6px 14px', borderRadius: '16px', border: 'none',
              fontSize: '13px', fontWeight: 600, cursor: 'pointer',
              background: vegOnly ? '#D1FAE5' : '#F3F4F6',
              color: vegOnly ? '#065F46' : 'var(--text-muted)'
            }}>🟢 Veg Only</button>
          </div>
        </div>

        {/* Products */}
        {filtered.length === 0
          ? <EmptyState icon="🍽️" title="No items found" description="Try a different category or search" />
          : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filtered.map(product => {
                const qty = getQty(product._id);
                return (
                  <div key={product._id} style={{
                    background: '#fff', borderRadius: '16px', padding: '16px',
                    display: 'flex', gap: '14px', alignItems: 'flex-start',
                    boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border)'
                  }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <span style={{
                          width: '16px', height: '16px', borderRadius: '3px', flexShrink: 0,
                          border: `2px solid ${product.isVeg ? '#4CAF50' : '#F44336'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: product.isVeg ? '#4CAF50' : '#F44336', display: 'block' }} />
                        </span>
                        <h3 style={{ fontSize: '15px', fontWeight: 700 }}>{product.name}</h3>
                      </div>
                      {product.description && (
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px', lineHeight: 1.5 }}>{product.description}</p>
                      )}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontWeight: 800, fontSize: '16px', color: 'var(--primary)' }}>₹{product.price}</span>
                        {product.avgRating > 0 && (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '12px', color: '#888' }}>
                            <Star size={11} fill="#F59E0B" color="#F59E0B" />
                            {Number(product.avgRating).toFixed(1)}
                          </div>
                        )}
                        <div style={{ fontSize: '12px', color: '#888' }}>
                          <Clock size={11} style={{ display: 'inline', marginRight: '2px' }} />{product.preparationTime} min
                        </div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <div style={{ width: '90px', height: '90px', borderRadius: '12px', overflow: 'hidden', flexShrink: 0 }}>
                        <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={e => e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200'} />
                      </div>
                      {!product.isAvailable ? (
                        <span style={{ fontSize: '11px', color: 'var(--error)', fontWeight: 600 }}>Not Available</span>
                      ) : qty === 0 ? (
                        <button onClick={() => handleAdd(product)} style={{
                          width: '90px', padding: '7px 0', background: 'var(--primary)', color: '#fff',
                          border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '13px', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px'
                        }}>
                          <Plus size={14} /> ADD
                        </button>
                      ) : (
                        <div style={{
                          display: 'flex', alignItems: 'center', gap: '8px',
                          background: 'var(--primary)', borderRadius: '8px', padding: '4px 8px', width: '90px', justifyContent: 'space-between'
                        }}>
                          <button onClick={() => qty === 1 ? removeItem(product._id) : updateQuantity(product._id, qty - 1)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: 0, display: 'flex' }}>
                            <Minus size={14} />
                          </button>
                          <span style={{ color: '#fff', fontWeight: 700, fontSize: '14px' }}>{qty}</span>
                          <button onClick={() => updateQuantity(product._id, qty + 1)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: 0, display: 'flex' }}>
                            <Plus size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        }
      </div>

      {/* Cart bar */}
      {cartCount > 0 && (
        <div style={{
          position: 'fixed', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 50, width: 'calc(100% - 32px)', maxWidth: '500px',
          animation: 'slideIn 0.3s ease'
        }}>
          <button
            onClick={() => navigate('/cart')}
            style={{
              width: '100%', padding: '16px 24px', background: 'var(--primary)',
              color: '#fff', border: 'none', borderRadius: '16px', cursor: 'pointer',
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              boxShadow: '0 8px 24px rgba(255,87,34,0.4)', fontFamily: 'inherit'
            }}
          >
            <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: '8px', padding: '4px 10px', fontWeight: 700, fontSize: '14px' }}>
              {cartCount} item{cartCount > 1 ? 's' : ''}
            </div>
            <span style={{ fontWeight: 700, fontSize: '15px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <ShoppingCart size={18} /> View Cart
            </span>
            <span style={{ fontWeight: 700, fontSize: '15px' }}>₹{cartTotal}</span>
          </button>
        </div>
      )}
    </div>
  );
}
