import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, Shield, Zap, ChevronRight, MapPin } from 'lucide-react';

export default function Landing() {
  const features = [
    { icon: '⚡', title: 'Lightning Fast', desc: 'Order in 30 seconds flat. No queues, no waiting.' },
    { icon: '🔒', title: 'Secure Payments', desc: 'UPI, wallet & cash on pickup — all safe.' },
    { icon: '📍', title: 'Live Tracking', desc: 'Watch your order go from prep to pickup.' },
    { icon: '🎁', title: 'Rewards & Offers', desc: 'Earn wallet credits, refer friends, get coupons.' }
  ];

  const steps = [
    { num: '01', title: 'Choose Your Stall', desc: 'Browse campus canteens and food stalls near you' },
    { num: '02', title: 'Pick Your Food', desc: 'Add items to cart, apply coupons, choose pickup time' },
    { num: '03', title: 'Pay & Track', desc: 'Pay securely and track your order in real-time' },
    { num: '04', title: 'Collect & Enjoy', desc: 'Get notified when ready, pick up and enjoy!' }
  ];

  const vendors = [
    { name: "Raj's South Indian", category: 'South Indian', rating: 4.8, image: 'https://images.unsplash.com/photo-1630383249896-424e482df921?w=300', time: '10-15 min' },
    { name: 'Biryani House', category: 'North Indian', rating: 4.6, image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300', time: '15-20 min' },
    { name: 'Dragon Wok', category: 'Chinese', rating: 4.5, image: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=300', time: '10-15 min' },
    { name: 'Fresh Juice Corner', category: 'Beverages', rating: 4.7, image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=300', time: '5-8 min' }
  ];

  return (
    <div style={{ overflow: 'hidden' }}>
      {/* Hero */}
      <section style={{
        minHeight: '92vh', display: 'flex', alignItems: 'center',
        background: 'linear-gradient(135deg, #FFF8F6 0%, #FFFBF0 50%, #F0FFF4 100%)',
        position: 'relative', overflow: 'hidden', padding: '60px 24px'
      }}>
        {/* Decorative blobs */}
        <div style={{ position: 'absolute', top: '-100px', right: '-100px', width: '500px', height: '500px', borderRadius: '50%', background: 'rgba(255,87,34,0.06)', filter: 'blur(60px)' }} />
        <div style={{ position: 'absolute', bottom: '-80px', left: '-80px', width: '400px', height: '400px', borderRadius: '50%', background: 'rgba(255,193,7,0.08)', filter: 'blur(60px)' }} />

        <div className="container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center', maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ animation: 'fadeIn 0.6s ease' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: '#FFEDD5', color: 'var(--primary)', padding: '6px 14px',
              borderRadius: '20px', fontSize: '13px', fontWeight: 600, marginBottom: '20px'
            }}>
              <span style={{ fontSize: '16px' }}>🎓</span> India's #1 Campus Food Platform
            </div>
            <h1 style={{ fontSize: 'clamp(36px, 5vw, 58px)', lineHeight: 1.1, marginBottom: '20px', color: '#111' }}>
              Skip the Queue,<br />
              <span style={{ color: 'var(--primary)' }}>Order Smart</span> 🍽️
            </h1>
            <p style={{ fontSize: '18px', color: '#555', lineHeight: 1.7, marginBottom: '32px', maxWidth: '480px' }}>
              Order food from your campus canteen, cafeteria & stalls. Pay online, track in real-time, pickup when ready.
            </p>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <Link to="/register" style={{
                padding: '14px 32px', background: 'var(--primary)', color: '#fff',
                borderRadius: '12px', fontWeight: 700, fontSize: '16px',
                boxShadow: '0 8px 24px rgba(255,87,34,0.35)', display: 'inline-flex', alignItems: 'center', gap: '8px'
              }}>
                Order Now <ChevronRight size={18} />
              </Link>
              <Link to="/login" style={{
                padding: '14px 32px', background: '#fff', color: 'var(--text)',
                borderRadius: '12px', fontWeight: 600, fontSize: '16px',
                border: '1.5px solid var(--border)', display: 'inline-flex', alignItems: 'center', gap: '8px'
              }}>
                Sign In
              </Link>
            </div>
            <div style={{ display: 'flex', gap: '32px', marginTop: '40px' }}>
              {[['50K+', 'Students'], ['100+', 'Stalls'], ['4.8★', 'Rating']].map(([val, lab]) => (
                <div key={lab}>
                  <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--primary)' }}>{val}</div>
                  <div style={{ fontSize: '13px', color: '#777' }}>{lab}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero food cards */}
          <div style={{ position: 'relative', height: '480px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{
              position: 'absolute', top: '0', left: '50%', transform: 'translateX(-50%)',
              width: '320px', height: '400px', borderRadius: '24px', overflow: 'hidden',
              boxShadow: '0 30px 60px rgba(0,0,0,0.15)'
            }}>
              <img src="https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=640" alt="Campus food" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.7) 100%)' }} />
              <div style={{ position: 'absolute', bottom: '20px', left: '20px', color: '#fff' }}>
                <div style={{ fontSize: '18px', fontWeight: 700 }}>Campus Canteen</div>
                <div style={{ fontSize: '13px', opacity: 0.85 }}>Fresh meals, daily specials</div>
              </div>
            </div>
            {/* Float cards */}
            <div style={{
              position: 'absolute', bottom: '40px', left: '0', background: '#fff',
              borderRadius: '16px', padding: '12px 16px', boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
              display: 'flex', alignItems: 'center', gap: '10px', minWidth: '180px',
              animation: 'bounce 3s ease-in-out infinite'
            }}>
              <div style={{ fontSize: '28px' }}>🍛</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '14px' }}>Masala Dosa</div>
                <div style={{ fontSize: '12px', color: '#888' }}>Ready in 10 mins</div>
              </div>
            </div>
            <div style={{
              position: 'absolute', top: '20px', right: '0', background: '#fff',
              borderRadius: '16px', padding: '12px 16px', boxShadow: '0 10px 30px rgba(0,0,0,0.12)',
              display: 'flex', alignItems: 'center', gap: '8px'
            }}>
              <Star size={16} fill="#F59E0B" color="#F59E0B" />
              <span style={{ fontWeight: 700, fontSize: '14px' }}>4.9 Rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* Categories strip */}
      <section style={{ padding: '32px 24px', background: '#fff', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
          {['🍛 South Indian', '🫓 North Indian', '🍜 Chinese', '🍔 Fast Food', '🥤 Beverages', '🍿 Snacks', '🍰 Desserts', '🥗 Healthy'].map(cat => (
            <Link key={cat} to="/home" style={{
              flexShrink: 0, padding: '8px 20px', borderRadius: '20px', fontSize: '14px', fontWeight: 600,
              background: '#FFF8F6', color: '#444', border: '1.5px solid #FFE0D3',
              whiteSpace: 'nowrap', transition: 'all 0.2s'
            }}>{cat}</Link>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding: '80px 24px', background: 'var(--bg)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '36px', marginBottom: '12px' }}>Why Students Love Us</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '17px' }}>Built for campus life, designed for convenience</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '24px' }}>
            {features.map(f => (
              <div key={f.title} style={{
                background: '#fff', borderRadius: '16px', padding: '28px 24px',
                border: '1px solid var(--border)', transition: 'all 0.2s'
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ fontSize: '36px', marginBottom: '14px' }}>{f.icon}</div>
                <h3 style={{ fontSize: '17px', marginBottom: '8px' }}>{f.title}</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.6 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section style={{ padding: '80px 24px', background: '#fff' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '36px', marginBottom: '12px' }}>How It Works</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '17px' }}>Order food in 4 simple steps</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '24px' }}>
            {steps.map((s, i) => (
              <div key={s.num} style={{ textAlign: 'center', padding: '24px' }}>
                <div style={{
                  width: '56px', height: '56px', borderRadius: '16px',
                  background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
                  color: '#fff', fontSize: '20px', fontWeight: 800, fontFamily: 'Sora',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
                }}>{s.num}</div>
                <h3 style={{ fontSize: '16px', marginBottom: '8px' }}>{s.title}</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)', lineHeight: 1.6 }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular stalls preview */}
      <section style={{ padding: '80px 24px', background: 'var(--bg)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
            <div>
              <h2 style={{ fontSize: '32px', marginBottom: '6px' }}>Popular Stalls</h2>
              <p style={{ color: 'var(--text-muted)' }}>Top-rated on campus</p>
            </div>
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '14px', display: 'flex', alignItems: 'center', gap: '4px' }}>
              View All <ChevronRight size={16} />
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
            {vendors.map(v => (
              <Link to="/register" key={v.name} style={{
                background: '#fff', borderRadius: '16px', overflow: 'hidden',
                border: '1px solid var(--border)', display: 'block', transition: 'all 0.2s'
              }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
              >
                <div style={{ height: '160px', overflow: 'hidden', position: 'relative' }}>
                  <img src={v.image} alt={v.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: '10px', right: '10px', background: '#fff', borderRadius: '8px', padding: '4px 8px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontWeight: 700 }}>
                    <Star size={12} fill="#F59E0B" color="#F59E0B" /> {v.rating}
                  </div>
                </div>
                <div style={{ padding: '16px' }}>
                  <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '4px' }}>{v.name}</div>
                  <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>{v.category}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', color: 'var(--text-muted)' }}>
                    <Clock size={13} /> {v.time}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{
        padding: '80px 24px',
        background: 'linear-gradient(135deg, var(--primary) 0%, #FF8A65 100%)',
        textAlign: 'center'
      }}>
        <h2 style={{ fontSize: '40px', color: '#fff', marginBottom: '16px' }}>
          Ready to Skip the Queue? 🚀
        </h2>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '18px', marginBottom: '32px' }}>
          Join 50,000+ students already ordering smarter on campus
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link to="/register" style={{
            padding: '14px 36px', background: '#fff', color: 'var(--primary)',
            borderRadius: '12px', fontWeight: 700, fontSize: '16px'
          }}>Get Started Free</Link>
          <Link to="/login" style={{
            padding: '14px 36px', background: 'transparent', color: '#fff',
            borderRadius: '12px', fontWeight: 600, fontSize: '16px',
            border: '2px solid rgba(255,255,255,0.5)'
          }}>Sign In</Link>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ background: '#111', color: '#aaa', padding: '48px 24px 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px', marginBottom: '40px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <div style={{ width: 32, height: 32, borderRadius: '8px', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px' }}>🍽️</div>
                <span style={{ fontFamily: 'Sora', fontWeight: 800, color: '#fff', fontSize: '16px' }}>CampusEats</span>
              </div>
              <p style={{ fontSize: '13px', lineHeight: 1.7 }}>Smart food ordering for campus life. Skip queues, order ahead, enjoy more.</p>
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, marginBottom: '16px', fontSize: '14px' }}>Platform</div>
              {['Home', 'About Us', 'Contact', 'FAQ'].map(l => <div key={l} style={{ marginBottom: '8px' }}><Link to="/" style={{ fontSize: '13px', color: '#888' }}>{l}</Link></div>)}
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, marginBottom: '16px', fontSize: '14px' }}>Legal</div>
              {['Privacy Policy', 'Terms of Service', 'Refund Policy'].map(l => <div key={l} style={{ marginBottom: '8px' }}><Link to="/" style={{ fontSize: '13px', color: '#888' }}>{l}</Link></div>)}
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, marginBottom: '16px', fontSize: '14px' }}>Contact</div>
              <p style={{ fontSize: '13px', lineHeight: 1.8 }}>support@campuseats.com<br />+91 99999 99999<br />Chennai, Tamil Nadu</p>
            </div>
          </div>
          <div style={{ borderTop: '1px solid #222', paddingTop: '20px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', fontSize: '13px' }}>
            <span>© 2024 CampusEats. All rights reserved.</span>
            <span>Made with ❤️ for Campus Students</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
