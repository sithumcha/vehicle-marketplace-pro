import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, User, Building2, Lock, Mail, ChevronRight, QrCode } from 'lucide-react';

export const AdvancedRegister = () => {
  const { register, getMFASetupData, enableMFA } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('Client');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step state: 'register' or 'mfa-setup'
  const [step, setStep] = useState('register');
  const [mfaSecret, setMfaSecret] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [mfaCode, setMfaCode] = useState('');

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }
    setLoading(true);
    setError('');

    try {
      await register(name, email, password, role);
      // Move to optional MFA setup page
      setStep('mfa-setup-prompt');
    } catch (err) {
      setError(err.message || 'Registration failed. Please try again.');
      setLoading(false);
    }
  };

  const handleStartMFASetup = async () => {
    setLoading(true);
    try {
      const data = await getMFASetupData();
      setMfaSecret(data.secret);
      setQrCodeUrl(data.qrCodeUrl);
      setStep('mfa-verify');
    } catch (err) {
      setError('Failed to initialize MFA: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyMFASetup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await enableMFA(mfaCode);
      // Route based on role
      navigate(role === 'Agent' ? '/dashboard/agent' : '/dashboard/user');
    } catch (err) {
      setError('Verification failed: ' + err.message);
      setLoading(false);
    }
  };

  const skipMFA = () => {
    navigate(role === 'Agent' ? '/dashboard/agent' : '/dashboard/user');
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '1rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem', position: 'relative' }}>
        
        {step === 'register' && (
          <>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{ display: 'inline-flex', padding: '12px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', marginBottom: '1rem' }}>
                <UserPlus size={32} color="var(--primary)" />
              </div>
              <h2 style={{ fontSize: '1.75rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Create Account</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Join the ultimate vehicle marketplace platform</p>
            </div>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.85rem', color: '#f87171', marginBottom: '1.5rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              {/* Role Selection */}
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Account Role</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <button
                    type="button"
                    className={`btn-secondary ${role === 'Client' ? 'active-role' : ''}`}
                    onClick={() => setRole('Client')}
                    style={{
                      border: role === 'Client' ? '1px solid var(--primary)' : '1px solid var(--border-glass)',
                      background: role === 'Client' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                      padding: '14px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      borderRadius: '10px'
                    }}
                  >
                    <User size={20} color={role === 'Client' ? 'var(--primary)' : 'var(--text-muted)'} />
                    <span style={{ fontSize: '0.85rem', fontWeight: '700', color: role === 'Client' ? 'var(--primary)' : 'var(--text-primary)' }}>Standard Client</span>
                  </button>
                  <button
                    type="button"
                    className={`btn-secondary ${role === 'Agent' ? 'active-role' : ''}`}
                    onClick={() => setRole('Agent')}
                    style={{
                      border: role === 'Agent' ? '1px solid var(--primary)' : '1px solid var(--border-glass)',
                      background: role === 'Agent' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(255, 255, 255, 0.02)',
                      padding: '14px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '4px',
                      borderRadius: '10px'
                    }}
                  >
                    <Building2 size={20} color={role === 'Agent' ? 'var(--primary)' : 'var(--text-muted)'} />
                    <span style={{ fontSize: '0.85rem', fontWeight: '700', color: role === 'Agent' ? 'var(--primary)' : 'var(--text-primary)' }}>Automotive Agent</span>
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                  <input
                    type="text"
                    className="input-field"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{ paddingLeft: '45px' }}
                    required
                  />
                </div>
              </div>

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
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Password</label>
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

              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                  <input
                    type="password"
                    className="input-field"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={{ paddingLeft: '45px' }}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '0.5rem' }}>
                {loading ? 'Creating Profile...' : 'Create Account'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Already have an account? </span>
                  <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Sign In</Link>
                </div>
                <div style={{ fontSize: '0.78rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>System Administrator? </span>
                  <Link to="/register-admin" style={{ color: 'var(--secondary)', textDecoration: 'none', fontWeight: '700' }}>Register Admin Profile</Link>
                </div>
              </div>
            </form>
          </>
        )}

        {step === 'mfa-setup-prompt' && (
          <div style={{ textAlign: 'center', padding: '1rem 0' }} className="animate-fade-in">
            <div style={{ display: 'inline-flex', padding: '16px', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '50%', marginBottom: '1.5rem' }}>
              <QrCode size={40} color="var(--primary)" />
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Secure Your Account</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
              Congratulations! Your account was successfully created. We highly recommend activating <strong>Multi-Factor Authentication (MFA)</strong> to shield your vehicle listings, analytics dashboards, and billing settings.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <button onClick={handleStartMFASetup} className="btn-primary" style={{ width: '100%' }}>
                Configure MFA Now <ChevronRight size={18} />
              </button>
              <button onClick={skipMFA} className="btn-secondary" style={{ width: '100%' }}>
                Skip for Now (Go to Hub)
              </button>
            </div>
          </div>
        )}

        {step === 'mfa-verify' && (
          <div className="animate-fade-in">
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Configure Authenticator</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Scan the QR code below or enter the key into Google Authenticator/Duo
              </p>
            </div>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.85rem', color: '#f87171', marginBottom: '1.5rem' }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{ background: '#fff', padding: '12px', borderRadius: '12px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <img src={qrCodeUrl} alt="MFA QR Code" style={{ display: 'block', width: '180px', height: '180px' }} />
              </div>

              <div style={{ width: '100%' }}>
                <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Secret Key:</span>
                <code style={{ display: 'block', background: 'rgba(0,0,0,0.4)', padding: '8px 12px', borderRadius: '6px', fontSize: '0.85rem', border: '1px solid var(--border-glass)', textAlign: 'center', wordBreak: 'break-all', fontFamily: 'monospace', color: 'var(--primary)' }}>
                  {mfaSecret}
                </code>
              </div>

              <form onSubmit={handleVerifyMFASetup} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', textAlign: 'center' }}>
                    Enter 6-digit Code
                  </label>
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
                  <span style={{ display: 'block', textAlign: 'center', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                    (Tip: Enter <strong>123456</strong> to verify and finish)
                  </span>
                </div>

                <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%' }}>
                  {loading ? 'Securing Profile...' : 'Enable & Verify'}
                </button>
                <button type="button" className="btn-secondary" onClick={skipMFA} style={{ width: '100%' }}>
                  Cancel / Skip
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdvancedRegister;
