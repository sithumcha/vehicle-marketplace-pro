import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Lock, Mail, ShieldAlert, KeyRound, Sparkles, User, Building2 } from 'lucide-react';

export const UnifiedLogin = () => {
  const { login, verifyMFALogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // MFA Flow States
  const [mfaRequired, setMfaRequired] = useState(false);
  const [mfaCode, setMfaCode] = useState('');
  const [mfaUserId, setMfaUserId] = useState('');

  // Check if redirected due to session expiry or logout
  const queryParams = new URLSearchParams(location.search);
  const sessionExpired = queryParams.get('expired') === 'true';

  const fillDemoCredentials = (role) => {
    if (role === 'client') {
      setEmail('client@marketplace.com');
      setPassword('password123');
    } else if (role === 'agent') {
      setEmail('agent@marketplace.com');
      setPassword('password123');
    } else if (role === 'admin') {
      setEmail('admin@marketplace.com');
      setPassword('password123');
    }
  };

  const handleCredentialsSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login(email, password);
      if (result.mfaRequired) {
        setMfaRequired(true);
        setMfaUserId(result.userId);
      } else {
        // Successful login, route to dashboard or search
        navigate((result.user.role === 'Agent' || result.user.role === 'Admin') ? '/dashboard/agent' : '/dashboard/user');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleMfaSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const user = await verifyMFALogin(mfaCode, mfaUserId);
      navigate((user.role === 'Agent' || user.role === 'Admin') ? '/dashboard/agent' : '/dashboard/user');
    } catch (err) {
      setError(err.message || 'Invalid verification code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '1rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', padding: '2.5rem', position: 'relative', overflow: 'hidden' }}>
        
        {/* Decorative subtle glows */}
        <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '80px', height: '80px', background: 'var(--primary-glow)', borderRadius: '50%', filter: 'blur(30px)' }}></div>
        
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ display: 'inline-flex', padding: '12px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', marginBottom: '1rem' }}>
            {mfaRequired ? (
              <KeyRound size={32} color="var(--primary)" />
            ) : (
              <Lock size={32} color="var(--primary)" />
            )}
          </div>
          <h2 style={{ fontSize: '1.75rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            {mfaRequired ? 'Security Verification' : 'Welcome Back'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {mfaRequired ? 'Enter your 6-digit MFA security code' : 'Access your premium marketplace dashboard'}
          </p>
        </div>

        {sessionExpired && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.85rem', color: '#f87171', marginBottom: '1.5rem', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <ShieldAlert size={16} />
            <span>Session expired. Please sign in again.</span>
          </div>
        )}

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.85rem', color: '#f87171', marginBottom: '1.5rem' }}>
            {error}
          </div>
        )}

        {!mfaRequired ? (
          <form onSubmit={handleCredentialsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                <input
                  type="email"
                  className="input-field"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '45px' }}
                  required
                />
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <label style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Password</label>
              </div>
              <div style={{ position: 'relative' }}>
                <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                <input
                  type="password"
                  className="input-field"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingLeft: '45px' }}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '0.5rem' }}>
              {loading ? 'Decrypting Credentials...' : 'Sign In'}
            </button>
            
            <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div>
                <span style={{ color: 'var(--text-muted)' }}>Don't have an account? </span>
                <Link to="/register" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Create One</Link>
              </div>
              <div style={{ fontSize: '0.78rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>System Administrator? </span>
                <Link to="/register-admin" style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: '700' }}>Register Admin Profile</Link>
              </div>
            </div>

            
            {/* Seed values helper block */}
            <div className="glass-panel" style={{ marginTop: '1.5rem', padding: '12px', background: 'var(--bg-slate)', borderRadius: '10px', fontSize: '0.75rem', border: '1px solid var(--border-glass)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontWeight: '700', marginBottom: '8px' }}>
                <Sparkles size={12} />
                <span>Quick Demo Access (Click to Autofill):</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <button 
                  type="button" 
                  onClick={() => fillDemoCredentials('client')} 
                  className="filter-button-interactive btn-secondary" 
                  style={{ padding: '6px 10px', fontSize: '0.72rem', justifyContent: 'flex-start', background: 'rgba(255,255,255,0.5)', border: '1px solid var(--border-glass)', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', width: '100%', textAlign: 'left' }}
                >
                  <User size={12} color="var(--primary)" style={{ flexShrink: 0 }} />
                  <span>Use Client Demo (client@marketplace.com)</span>
                </button>
                <button 
                  type="button" 
                  onClick={() => fillDemoCredentials('agent')} 
                  className="filter-button-interactive btn-secondary" 
                  style={{ padding: '6px 10px', fontSize: '0.72rem', justifyContent: 'flex-start', background: 'rgba(255,255,255,0.5)', border: '1px solid var(--border-glass)', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', width: '100%', textAlign: 'left' }}
                >
                  <Building2 size={12} color="var(--secondary)" style={{ flexShrink: 0 }} />
                  <span>Use Agent Demo (agent@marketplace.com)</span>
                </button>
                <button 
                  type="button" 
                  onClick={() => fillDemoCredentials('admin')} 
                  className="filter-button-interactive btn-secondary" 
                  style={{ padding: '6px 10px', fontSize: '0.72rem', justifyContent: 'flex-start', background: 'rgba(255,255,255,0.5)', border: '1px solid var(--border-glass)', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', width: '100%', textAlign: 'left' }}
                >
                  <ShieldAlert size={12} color="#059669" style={{ flexShrink: 0 }} />
                  <span>Use Admin Demo (admin@marketplace.com)</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <form onSubmit={handleMfaSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', textAlign: 'center' }}>
                Authenticator Security Code
              </label>
              <input
                type="text"
                className="input-field"
                placeholder="123456"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                maxLength={6}
                style={{ textAlign: 'center', letterSpacing: '0.5em', fontSize: '1.5rem', fontWeight: '700', fontFamily: 'var(--font-display)' }}
                required
                autoFocus
              />
              <span style={{ display: 'block', textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
                (Tip: Enter <strong>123456</strong> or your current authenticator code to bypass)
              </span>
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '0.5rem' }}>
              {loading ? 'Verifying SecCode...' : 'Verify & Continue'}
            </button>
            
            <button type="button" className="btn-secondary" onClick={() => setMfaRequired(false)} style={{ width: '100%' }}>
              Cancel
            </button>
          </form>
        )}

      </div>
    </div>
  );
};

export default UnifiedLogin;
