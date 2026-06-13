import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, Compass, Scale, ShieldCheck, BarChart3, UploadCloud, Store, 
  TrendingUp, Gauge, Zap, DollarSign, Activity, Award, Sparkles, Car, 
  ArrowRight, ShieldAlert, BadgePercent, CheckCircle2 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { useTilt } from '../hooks/useTilt';

export const Home = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isCardHovered, setIsCardHovered] = useState(false);
  const [hoveredFeature, setHoveredFeature] = useState(null);

  // Scroll reveal hooks
  const revealHero = useScrollReveal();
  const revealStats = useScrollReveal({ threshold: 0.1 });
  const revealCategories = useScrollReveal();
  const revealFeaturesTitle = useScrollReveal();
  const revealFeatures = useScrollReveal({ threshold: 0.1 });

  const tiltRef = useTilt({ max: 12, scale: 1.03 });

  const stats = [
    { value: "1,300+", label: "Traffic Log Entries", desc: "Detailed impression & CTR metrics", icon: <Activity size={18} color="var(--primary)" /> },
    { value: "0.3s", label: "Search Indexing", desc: "Advanced facet & fuzzy logic filters", icon: <Zap size={18} color="var(--secondary)" /> },
    { value: "100%", label: "MFA Authentication", desc: "Self-service client & agent security", icon: <ShieldCheck size={18} color="#059669" /> },
    { value: "Live CTR", label: "Agent Dashboards", desc: "Aggregated click conversion metrics", icon: <BarChart3 size={18} color="var(--primary)" /> }
  ];

  const categories = [
    { name: "Sedan", count: "450+ Listings", desc: "Executive luxury & comfort", url: "/search?bodyType=Sedan", gradient: "linear-gradient(135deg, rgba(37, 99, 235, 0.08) 0%, rgba(255,255,255,0.7) 100%)" },
    { name: "SUV", count: "380+ Listings", desc: "Adventure-ready space & power", url: "/search?bodyType=SUV", gradient: "linear-gradient(135deg, rgba(217, 119, 6, 0.08) 0%, rgba(255,255,255,0.7) 100%)" },
    { name: "Coupe", count: "210+ Listings", desc: "Aerodynamic sports performance", url: "/search?bodyType=Coupe", gradient: "linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(255,255,255,0.7) 100%)" },
    { name: "Electric", count: "120+ Listings", desc: "Sustainable next-gen electrics", url: "/search?fuelType=Electric", gradient: "linear-gradient(135deg, rgba(139, 92, 246, 0.08) 0%, rgba(255,255,255,0.7) 100%)" }
  ];

  const features = [
    {
      icon: <Search size={24} color="var(--primary)" />,
      title: "Intelligent Faceted Search",
      description: "Advanced fuzzy matching with real-time aggregate filters. Find vehicles instantly with automatic matching category counters.",
      path: "/search"
    },
    {
      icon: <Scale size={24} color="var(--secondary)" />,
      title: "Specs Comparison Engine",
      description: "Select up to 3 cars and align technical specifications side-by-side. Toggle differences with the Spec Difference Highlighter.",
      path: "/compare"
    },
    {
      icon: <ShieldCheck size={24} color="#059669" />,
      title: "Multi-Factor Authentication",
      description: "Shield your listings, configurations, and inquiries with standard Authenticator MFA. Self-service setups in seconds.",
      path: "/profile"
    },
    {
      icon: <BarChart3 size={24} color="var(--primary)" />,
      title: "Real-Time CTR Analytics",
      description: "For agents: Track daily impressions, clicks, leads, and monthly conversion rates on custom graphic dashboards.",
      path: "/dashboard/agent"
    },
    {
      icon: <UploadCloud size={24} color="var(--secondary)" />,
      title: "Bulk Inventory Loader",
      description: "Instantly upload hundreds of listings using standard CSV or JSON sheets. Auto-parses specifications and details.",
      path: "/dashboard/agent"
    },
    {
      icon: <Store size={24} color="#d97706" />,
      title: "Virtual Storefront Designer",
      description: "Create your agent storefront. Customize logo, banners, hours, address, and descriptions dynamically.",
      path: "/dashboard/agent"
    }
  ];

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '4rem', paddingBottom: '3rem' }}>
      
      {/* Premium Hero Section */}
      <section 
        className="hero-section parallax-bg scroll-reveal" 
        ref={revealHero}
        style={{ 
          display: 'grid', 
          gridTemplateColumns: '1.2fr 1fr', 
          gap: '4rem', 
          alignItems: 'center', 
          padding: '3rem 1.5rem', 
          position: 'relative',
          backgroundImage: 'linear-gradient(to right, var(--bg-dark) 40%, transparent), url("https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&q=80")',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}>
        
        {/* Ambient background glow inside section */}
        <div style={{ 
          position: 'absolute', 
          top: '30%', 
          left: '10%', 
          width: '300px', 
          height: '300px', 
          background: 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)', 
          filter: 'blur(50px)', 
          pointerEvents: 'none', 
          zIndex: 0 
        }}></div>

        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 12px', background: 'rgba(217, 119, 6, 0.08)', border: '1px solid rgba(217, 119, 6, 0.2)', borderRadius: '20px', width: 'fit-content' }}>
            <Sparkles size={14} color="var(--primary)" />
            <span style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Enterprise Trading Portal</span>
          </div>

          <h1 style={{ 
            fontSize: '3.8rem', 
            fontWeight: '800', 
            lineHeight: '1.15',
            background: 'linear-gradient(135deg, var(--text-primary) 30%, var(--primary) 100%)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent', 
            letterSpacing: '-0.03em',
            fontFamily: 'var(--font-display)'
          }}>
            Next-Gen Automotive Marketplace.
          </h1>
          
          <p style={{ 
            fontSize: '1.15rem', 
            color: 'var(--text-secondary)', 
            lineHeight: '1.6', 
            fontWeight: '400',
            maxWidth: '580px'
          }}>
            Browse vetted vehicle specs, calculate real-time amortization details, execute multi-car side-by-side comparisons, and access dedicated dashboards configured with MFA protection.
          </p>

          {/* Dealership Showroom Showcase Card */}
          <div style={{ 
            display: 'flex', 
            gap: '12px', 
            alignItems: 'center', 
            padding: '10px 14px', 
            background: 'rgba(255, 255, 255, 0.6)', 
            border: '1px solid var(--border-glass)', 
            borderRadius: '12px',
            maxWidth: '420px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
          }}>
            <div style={{ width: '65px', height: '50px', borderRadius: '6px', overflow: 'hidden', flexShrink: 0 }}>
              <img src="https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=150" alt="Showroom" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </div>
            <div>
              <span style={{ fontSize: '0.68rem', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Partner Dealer Network</span>
              <h4 style={{ fontSize: '0.88rem', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>Apex Premium Showroom</h4>
              <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', margin: '1px 0 0 0' }}>Las Vegas Blvd • Vetted Exotic Inventory</p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            <Link to="/search" className="btn-primary glow-hover" style={{ textDecoration: 'none', padding: '14px 28px', fontSize: '0.95rem' }}>
              <Compass size={18} />
              Explore Inventory
              <ArrowRight size={16} />
            </Link>
            
            {user ? (
              <Link to={user.role === 'Agent' || user.role === 'Admin' ? '/dashboard/agent' : '/dashboard/user'} className="btn-secondary" style={{ textDecoration: 'none', padding: '14px 28px', fontSize: '0.95rem' }}>
                Go to Dashboard
              </Link>
            ) : (
              <Link to="/login" className="btn-secondary" style={{ textDecoration: 'none', padding: '14px 28px', fontSize: '0.95rem' }}>
                Agent & Client Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Premium Spec Mockup Widget */}
        <div 
          ref={tiltRef}
          className="glass-panel"
          style={{ 
            padding: '1.25rem', 
            position: 'relative',
            zIndex: 2,
            transition: 'box-shadow 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
            boxShadow: isCardHovered ? '0 30px 60px rgba(15, 23, 42, 0.2)' : 'var(--card-shadow)',
            cursor: 'pointer',
            borderColor: isCardHovered ? 'var(--primary)' : 'var(--border-glass)',
            transformStyle: 'preserve-3d'
          }}
          onMouseEnter={() => setIsCardHovered(true)}
          onMouseLeave={() => setIsCardHovered(false)}
          onClick={() => navigate('/search?make=Porsche')}
        >
          {/* Card Image Banner */}
          <div style={{ position: 'relative', height: '220px', borderRadius: '12px', overflow: 'hidden', background: '#111' }}>
            <img 
              src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800" 
              alt="Porsche 911 Carrera S" 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
            />
            <div style={{ 
              position: 'absolute', 
              top: '12px', 
              left: '12px', 
              background: 'rgba(15, 23, 42, 0.85)', 
              backdropFilter: 'blur(8px)',
              padding: '4px 10px', 
              borderRadius: '20px', 
              fontSize: '0.75rem', 
              fontWeight: '700', 
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <Award size={12} color="var(--primary)" />
              <span>Apex Featured Offer</span>
            </div>
            
            <div style={{ 
              position: 'absolute', 
              bottom: '12px', 
              right: '12px', 
              background: 'rgba(5, 150, 105, 0.95)', 
              padding: '4px 10px', 
              borderRadius: '6px', 
              fontSize: '0.75rem', 
              fontWeight: '700', 
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              <BadgePercent size={12} />
              <span>Fair Market Deal</span>
            </div>
          </div>

          {/* Description details */}
          <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <img 
                  src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80" 
                  alt="Apex Logo" 
                  style={{ width: '32px', height: '32px', borderRadius: '50%', border: '1px solid var(--border-glass)', objectFit: 'cover' }} 
                />
                <div>
                  <span style={{ fontSize: '0.72rem', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Porsche • Apex Premium</span>
                  <h3 style={{ fontSize: '1.2rem', color: 'var(--text-primary)', marginTop: '2px' }}>911 Carrera S Coupe</h3>
                </div>
              </div>
              <strong style={{ fontSize: '1.45rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)' }}>$119,900</strong>
            </div>

            {/* Performance Specs Matrix */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', background: 'rgba(15, 23, 42, 0.02)', padding: '10px', borderRadius: '8px', border: '1px solid rgba(15, 23, 42, 0.04)' }}>
              <div style={{ textAlign: 'center' }}>
                <span style={{ display: 'block', fontSize: '0.68rem', color: 'var(--text-secondary)' }}>Power</span>
                <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>443 HP</strong>
              </div>
              <div style={{ textAlign: 'center', borderLeft: '1px solid var(--border-glass)', borderRight: '1px solid var(--border-glass)' }}>
                <span style={{ display: 'block', fontSize: '0.68rem', color: 'var(--text-secondary)' }}>0-60 MPH</span>
                <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>3.5s</strong>
              </div>
              <div style={{ textAlign: 'center' }}>
                <span style={{ display: 'block', fontSize: '0.68rem', color: 'var(--text-secondary)' }}>Drive</span>
                <strong style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>RWD</strong>
              </div>
            </div>

            {/* Amortization estimate block */}
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              justifyContent: 'space-between', 
              fontSize: '0.78rem', 
              color: 'var(--text-secondary)',
              borderTop: '1px solid var(--border-glass)',
              paddingTop: '10px',
              marginTop: '4px'
            }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <DollarSign size={12} color="var(--primary)" />
                Est. Finance Payment: <strong>$1,630/mo</strong>
              </span>
              <span style={{ color: 'var(--text-muted)' }}>72 mos @ 4.9%</span>
            </div>
            
            {/* Spec Compare Hint */}
            <div style={{
              maxHeight: isCardHovered ? '40px' : '0px',
              opacity: isCardHovered ? 1 : 0,
              overflow: 'hidden',
              transition: 'all 0.4s ease',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '0.75rem',
              color: 'var(--secondary)',
              fontWeight: '600',
              marginTop: '2px'
            }}>
              <CheckCircle2 size={12} color="var(--secondary)" />
              <span>Faceted Search & Specs Compare Matrix Enabled</span>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Scale Metrics */}
      <section ref={revealStats} className="scroll-reveal" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem', marginTop: '-20px', zIndex: 10, position: 'relative', background: 'rgba(255, 255, 255, 0.4)', border: '1px solid var(--border-glass)', borderRadius: '16px', padding: '2rem 1.5rem' }}>
        {stats.map((stat, idx) => (
          <div key={idx} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
            <div style={{ 
              padding: '8px', 
              background: 'rgba(255, 255, 255, 0.8)', 
              border: '1px solid var(--border-glass)', 
              borderRadius: '8px', 
              display: 'inline-flex' 
            }}>
              {stat.icon}
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '1.5rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', fontWeight: '800' }}>
                {stat.value}
              </strong>
              <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-primary)', marginTop: '2px' }}>
                {stat.label}
              </span>
              <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                {stat.desc}
              </span>
            </div>
          </div>
        ))}
      </section>

      {/* Category Navigation */}
      <section ref={revealCategories} className="scroll-reveal" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', padding: '2rem 1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '2rem', color: 'var(--text-primary)' }}>Trending Classifications</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>Instantly launch faceted filtering on our pre-seeded active inventory</p>
          </div>
          <Link to="/search" style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--primary)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '4px' }}>
            Browse Full Catalog
            <ArrowRight size={14} />
          </Link>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '1.5rem' }}>
          {categories.map((cat, idx) => (
            <div 
              key={idx}
              className="glass-card-interactive"
              onClick={() => navigate(cat.url)}
              style={{ 
                padding: '1.5rem', 
                background: cat.gradient,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                minHeight: '130px',
                justifyContent: 'space-between'
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ fontSize: '1.25rem', color: 'var(--text-primary)', fontWeight: '700' }}>{cat.name}</h3>
                  <span style={{ fontSize: '0.72rem', fontWeight: '800', background: 'rgba(15, 23, 42, 0.05)', color: 'var(--text-primary)', padding: '2px 6px', borderRadius: '4px' }}>
                    {cat.count}
                  </span>
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: '6px', lineHeight: '1.4' }}>{cat.desc}</p>
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                Filter listings <ArrowRight size={12} />
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Deep Feature Dive */}
      <section style={{ padding: '3rem 1.5rem', background: 'rgba(15, 23, 42, 0.02)', borderRadius: '24px', margin: '0 1.5rem' }}>
        <div ref={revealFeaturesTitle} className="scroll-reveal" style={{ textAlign: 'center', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto 3rem auto' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Platform Architecture</span>
          <h2 style={{ fontSize: '2.4rem', color: 'var(--text-primary)', marginTop: '8px' }}>Engineered for Performance.</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '12px' }}>
            A comprehensive suite of tools built for high-volume agencies and discerning clients. Everything you need to scale.
          </p>
        </div>
        
        <div ref={revealFeatures} className="scroll-reveal" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
          {features.map((feat, idx) => (
            <div 
              key={idx} 
              className="glass-panel" 
              style={{ 
                padding: '2rem', 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '1rem', 
                border: '1px solid rgba(255,255,255,0.05)',
                transition: 'all 0.3s ease',
                transform: hoveredFeature === idx ? 'translateY(-5px)' : 'translateY(0)',
                borderColor: hoveredFeature === idx ? 'var(--primary)' : 'var(--border-glass)',
                boxShadow: hoveredFeature === idx ? '0 12px 28px rgba(15, 23, 42, 0.06)' : 'var(--card-shadow)',
                cursor: 'pointer'
              }}
              onClick={() => navigate(feat.path)}
              onMouseEnter={() => setHoveredFeature(idx)}
              onMouseLeave={() => setHoveredFeature(null)}
            >
              <div style={{ 
                display: 'inline-flex', 
                alignSelf: 'flex-start', 
                padding: '10px', 
                background: 'rgba(255,255,255,0.8)', 
                border: '1px solid var(--border-glass)',
                borderRadius: '10px' 
              }}>
                {feat.icon}
              </div>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--text-primary)', fontWeight: '700' }}>{feat.title}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.6' }}>{feat.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Professional Call to Action */}
      <section 
        className="glass-panel glow-hover" 
        style={{ 
          padding: '3.5rem 3rem', 
          display: 'grid', 
          gridTemplateColumns: '1.5fr 1fr', 
          gap: '3rem', 
          alignItems: 'center', 
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.9) 0%, rgba(241, 245, 249, 0.5) 100%)', 
          border: '1px solid rgba(217, 119, 6, 0.15)',
          borderRadius: '24px'
        }}
      >
        <div>
          <span style={{ color: 'var(--primary)', fontWeight: '800', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.12em', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <CheckCircle2 size={12} color="var(--primary)" /> Seed Database Seeded & Verified
          </span>
          <h2 style={{ fontSize: '2rem', marginTop: '0.75rem', marginBottom: '1rem', fontWeight: '800', letterSpacing: '-0.02em' }}>
            Ready to test operations?
          </h2>
          <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6', fontSize: '0.92rem', maxWidth: '620px' }}>
            Login with preset credentials to test client wishlists and multi-factor logins, or access the Agent Suite to drag-and-drop car photos, manage virtual storefront configurations, and analyze click statistics.
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          <Link to="/search" className="btn-primary" style={{ textDecoration: 'none' }}>
            Launch Search Portal
          </Link>
          <Link to="/login" className="btn-secondary" style={{ textDecoration: 'none' }}>
            Access Demo Accounts
          </Link>
        </div>
      </section>

    </div>
  );
};

export default Home;
