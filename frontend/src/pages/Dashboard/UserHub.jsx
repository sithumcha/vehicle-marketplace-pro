import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../services/apiClient';
import { 
  Trash2, Eye, Award, Settings, BellRing, Sparkles,
  ShieldAlert, ShieldCheck, Heart, User, Check, X, ShieldX,
  TrendingDown, BadgePercent, Calendar, Fuel, Gauge, Search, Play
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useCurrency } from '../../context/CurrencyContext';

export const UserHub = () => {
  const { user, refreshProfile, enableMFA, disableMFA, getMFASetupData } = useAuth();
  const navigate = useNavigate();
  const { formatPrice } = useCurrency();

  const [activeTab, setActiveTab] = useState('security'); // wishlist, security
  const [loading, setLoading] = useState(false);
  
  // MFA configurations
  const [mfaQr, setMfaQr] = useState('');
  const [mfaSecret, setMfaSecret] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaSetupActive, setMfaSetupActive] = useState(false);

  // Load User Data
  useEffect(() => {
    refreshProfile();
  }, [activeTab]);

  // Configure price threshold alert
  const handleConfigAlert = async (vehicleId, threshold) => {
    try {
      await apiClient.post('/vehicles/wishlist/config', { vehicleId, priceAlertThreshold: threshold });
      refreshProfile();
    } catch (err) {
      alert('Failed to save price drop trigger: ' + err.message);
    }
  };

  // Remove vehicle from wishlist directly
  const handleRemoveFromWishlist = async (vehicleId) => {
    if (window.confirm('Are you sure you want to remove this vehicle from your wishlist?')) {
      try {
        await apiClient.post('/vehicles/wishlist/toggle', { vehicleId });
        refreshProfile();
      } catch (err) {
        alert('Failed to remove vehicle from wishlist: ' + err.message);
      }
    }
  };

  const handleDeleteSavedSearch = async (searchId) => {
    if (window.confirm('Delete this saved search?')) {
      try {
        await apiClient.delete(`/auth/saved-searches/${searchId}`);
        refreshProfile();
      } catch (err) {
        alert('Failed to delete search: ' + err.message);
      }
    }
  };

  const executeSavedSearch = (params) => {
    const searchStr = new URLSearchParams(params).toString();
    navigate(`/search?${searchStr}`);
  };

  // Toggle MFA setup configurations
  const handleMFAClick = async () => {
    if (user.mfaEnabled) {
      if (window.confirm('Do you want to deactivate Multi-Factor Authentication?')) {
        try {
          await disableMFA();
          alert('MFA disabled successfully');
        } catch (err) {
          alert(err.message);
        }
      }
    } else {
      setLoading(true);
      try {
        const data = await getMFASetupData();
        setMfaSecret(data.secret);
        setMfaQr(data.qrCodeUrl);
        setMfaSetupActive(true);
      } catch (err) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleConfirmMFA = async (e) => {
    e.preventDefault();
    try {
      await enableMFA(mfaCode);
      setMfaSetupActive(false);
      setMfaCode('');
      alert('MFA enabled successfully!');
    } catch (err) {
      alert('Verification code invalid: ' + err.message);
    }
  };

  // Stats Calculations
  const wishlistCount = user?.wishlist?.length || 0;
  const alertCount = user?.wishlist?.filter(item => item.priceAlertThreshold > 0).length || 0;
  const avgThreshold = wishlistCount > 0 
    ? Math.round(user.wishlist.reduce((acc, item) => acc + (item.priceAlertThreshold || 0), 0) / wishlistCount * 10) / 10
    : 0;

  return (
    <div className="hub-layout animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '2rem' }}>
      
      {/* Sidebar Controls */}
      <aside className="glass-panel" style={{ padding: '1.25rem', height: 'fit-content', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 12px', borderBottom: '1px solid var(--border-glass)', marginBottom: '8px' }}>
          <User size={18} color="var(--primary)" />
          <span style={{ fontWeight: '700', fontSize: '0.95rem' }}>Client Command</span>
        </div>

        <button
          onClick={() => setActiveTab('security')}
          style={{
            background: activeTab === 'security' ? 'var(--primary)' : 'none',
            border: 'none',
            color: activeTab === 'security' ? '#000' : 'var(--text-primary)',
            padding: '10px 14px',
            textAlign: 'left',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.85rem',
            transition: 'var(--transition-smooth)'
          }}
        >
          Security & MFA
        </button>
        <button
          onClick={() => setActiveTab('saved-searches')}
          style={{
            background: activeTab === 'saved-searches' ? 'var(--primary)' : 'none',
            border: 'none',
            color: activeTab === 'saved-searches' ? '#000' : 'var(--text-primary)',
            padding: '10px 14px',
            textAlign: 'left',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            fontSize: '0.85rem',
            transition: 'var(--transition-smooth)'
          }}
        >
          Saved Searches
        </button>
      </aside>

      {/* Main panel displays */}
      <main style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        
        {/* Profile Header Card */}
        <div className="glass-panel animate-fade-in" style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(241, 245, 249, 0.4) 100%)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, #d97706 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: '800', fontSize: '1.35rem' }}>
              {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h1 style={{ fontSize: '1.6rem', color: 'var(--text-primary)', margin: 0 }}>{user?.name || 'Client Hub'}</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '2px 0 0 0' }}>{user?.email} • Premium Client Profile</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {user?.mfaEnabled ? (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(5, 150, 105, 0.12)', border: '1px solid rgba(5, 150, 105, 0.3)', borderRadius: '20px', fontSize: '0.78rem', color: '#059669', fontWeight: '700' }}>
                <ShieldCheck size={14} />
                <span>MFA Shield Secured</span>
              </div>
            ) : (
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 12px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '20px', fontSize: '0.78rem', color: '#f87171', fontWeight: '700' }}>
                <ShieldAlert size={14} />
                <span>Security Shield Inactive</span>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Client Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
          <div className="glass-panel glow-hover" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.7)', transition: 'var(--transition-smooth)' }}>
            <div style={{ padding: '10px', background: 'rgba(217, 119, 6, 0.1)', border: '1px solid rgba(217, 119, 6, 0.2)', borderRadius: '10px' }}>
              <Heart size={20} color="var(--primary)" />
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Saved Vehicles</span>
              <strong style={{ display: 'block', fontSize: '1.45rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginTop: '2px' }}>{wishlistCount}</strong>
            </div>
          </div>

          <div className="glass-panel glow-hover" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.7)', transition: 'var(--transition-smooth)' }}>
            <div style={{ padding: '10px', background: 'rgba(37, 99, 235, 0.1)', border: '1px solid rgba(37, 99, 235, 0.2)', borderRadius: '10px' }}>
              <BellRing size={20} color="var(--secondary)" />
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Active Triggers</span>
              <strong style={{ display: 'block', fontSize: '1.45rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginTop: '2px' }}>{alertCount}</strong>
            </div>
          </div>

          <div className="glass-panel glow-hover" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '12px', background: 'rgba(255,255,255,0.7)', transition: 'var(--transition-smooth)' }}>
            <div style={{ padding: '10px', background: 'rgba(5, 150, 105, 0.1)', border: '1px solid rgba(5, 150, 105, 0.2)', borderRadius: '10px' }}>
              <BadgePercent size={20} color="#059669" />
            </div>
            <div>
              <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Avg. Target Threshold</span>
              <strong style={{ display: 'block', fontSize: '1.45rem', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', marginTop: '2px' }}>{avgThreshold}%</strong>
            </div>
          </div>
        </div>
        
        {/* Tab 3: Security & MFA Configuration */}
        {activeTab === 'security' && (
          <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '6px' }}>Security Settings</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '2rem' }}>Manage account shields and security systems</p>

            <div className="glass-panel" style={{ padding: '1.5rem', border: '1px solid rgba(255,255,255,0.05)', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  {user?.mfaEnabled ? (
                    <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '10px', borderRadius: '50%' }}>
                      <ShieldCheck size={28} color="#34d399" />
                    </div>
                  ) : (
                    <div style={{ background: 'rgba(239, 68, 68, 0.15)', padding: '10px', borderRadius: '50%' }}>
                      <ShieldAlert size={28} color="#f87171" />
                    </div>
                  )}
                  <div>
                    <h4 style={{ fontSize: '1.05rem' }}>Multi-Factor Authentication (MFA)</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginTop: '2px' }}>
                      {user?.mfaEnabled ? 'Shield active. Access requests require Google Authenticator codes.' : 'Shield disabled. We suggest enabling MFA to prevent scraping hijackers.'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleMFAClick}
                  className="btn-primary"
                  style={{
                    background: user?.mfaEnabled ? 'rgba(239, 68, 68, 0.15)' : 'linear-gradient(135deg, var(--primary) 0%, #d97706 100%)',
                    color: user?.mfaEnabled ? '#f87171' : '#000',
                    border: user?.mfaEnabled ? '1px solid rgba(239, 68, 68, 0.3)' : 'none',
                    fontWeight: '700',
                    padding: '10px 20px',
                    fontSize: '0.85rem',
                    boxShadow: user?.mfaEnabled ? 'none' : '0 4px 14px var(--primary-glow)'
                  }}
                >
                  {user?.mfaEnabled ? 'Deactivate MFA' : 'Activate MFA Now'}
                </button>
              </div>

              {/* MFA Setup Panel */}
              {!user?.mfaEnabled && mfaSetupActive && (
                <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '450px' }}>
                    Scan the QR code with Google Authenticator, then enter the 6-digit verification code below to enable shield protection.
                  </p>
                  
                  <div style={{ background: '#fff', padding: '10px', borderRadius: '10px' }}>
                    <img src={mfaQr} alt="MFA Code" style={{ display: 'block', width: '150px', height: '150px' }} />
                  </div>
                  
                  <div style={{ width: '100%', maxWidth: '300px' }}>
                    <code style={{ display: 'block', background: 'rgba(0,0,0,0.3)', padding: '6px', fontSize: '0.8rem', textAlign: 'center', color: 'var(--primary)', border: '1px solid var(--border-glass)', borderRadius: '4px', wordBreak: 'break-all' }}>
                      {mfaSecret}
                    </code>
                  </div>

                  <form onSubmit={handleConfirmMFA} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', maxWidth: '300px' }}>
                    <input
                      type="text"
                      className="input-field"
                      placeholder="123456"
                      value={mfaCode}
                      onChange={(e) => setMfaCode(e.target.value)}
                      maxLength={6}
                      style={{ textAlign: 'center', letterSpacing: '0.4em', fontSize: '1.25rem', fontWeight: '700' }}
                      required
                    />
                    <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                      Confirm & Enable MFA
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Saved Searches */}
        {activeTab === 'saved-searches' && (
          <div className="glass-panel animate-fade-in" style={{ padding: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '6px' }}>Saved Searches</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '2rem' }}>Quickly access your frequent search queries.</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1rem' }}>
              {!user?.savedSearches || user.savedSearches.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem', padding: '2rem', textAlign: 'center', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
                  <Search size={32} style={{ opacity: 0.3, marginBottom: '12px' }} />
                  <p>You haven't saved any searches yet.</p>
                </div>
              ) : (
                user.savedSearches.map((search) => (
                  <div key={search._id} className="glass-panel" style={{ padding: '1.25rem', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)', fontWeight: '600' }}>{search.name}</h4>
                      <button 
                        onClick={() => handleDeleteSavedSearch(search._id)}
                        style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '4px' }}
                        title="Delete Search"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', flex: 1, background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '8px' }}>
                      <code style={{ wordBreak: 'break-word', fontFamily: 'monospace' }}>
                        {JSON.stringify(search.params).substring(0, 100)}{JSON.stringify(search.params).length > 100 ? '...' : ''}
                      </code>
                    </div>

                    <button 
                      onClick={() => executeSavedSearch(search.params)}
                      className="btn-primary" 
                      style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px', fontSize: '0.85rem' }}
                    >
                      <Play size={14} /> Execute Search
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </main>

    </div>
  );
};

export default UserHub;
