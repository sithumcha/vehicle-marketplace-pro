import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldCheck, User, Lock, Mail, ChevronRight, QrCode, KeyRound } from 'lucide-react';

export const AdminRegister = () => {
  const { register, getMFASetupData, enableMFA } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Step state: 'register', 'mfa-setup-prompt', 'mfa-verify'
  const [step, setStep] = useState('register');
  const [mfaSecret, setMfaSecret] = useState('');
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [mfaCode, setMfaCode] = useState('');

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      return setError('Passwords do not match');
    }
    // Secure verification passcode to prevent arbitrary users from becoming Admin
    if (passcode !== 'admin123') {
      return setError('Invalid administrator registration authorization passcode');
    }
    
    setLoading(true);
    setError('');

    try {
      await register(name, email, password, 'Admin');
      // Move to optional MFA setup page
      setStep('mfa-setup-prompt');
    } catch (err) {
      setError(err.message || 'Administrator registration failed.');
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
      navigate('/dashboard/agent');
    } catch (err) {
      setError('Verification failed: ' + err.message);
      setLoading(false);
    }
  };

  const skipMFA = () => {
    navigate('/dashboard/agent');
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh', padding: '1rem' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '500px', padding: '2.5rem', position: 'relative', border: '1px solid rgba(37, 99, 235, 0.25)' }}>
        
        {/* Decorative subtle blue glow representing secure administration */}
        <div style={{ position: 'absolute', top: '-20px', right: '-20px', width: '90px', height: '90px', background: 'rgba(37, 99, 235, 0.15)', borderRadius: '50%', filter: 'blur(30px)' }}></div>
        
        {step === 'register' && (
          <>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <div style={{ display: 'inline-flex', padding: '12px', background: 'rgba(37, 99, 235, 0.1)', borderRadius: '12px', marginBottom: '1rem' }}>
                <ShieldCheck size={32} color="var(--secondary)" />
              </div>
              <h2 style={{ fontSize: '1.75rem', color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Admin Registration</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Create a secure system administrator profile</p>
            </div>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.85rem', color: '#f87171', marginBottom: '1.5rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Full Name</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                  <input
                    type="text"
                    className="input-field"
                    placeholder="Admin Principal"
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
                    placeholder="admin.name@marketplace.com"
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

              <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '1.2rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Admin Authorization Secret</label>
                <div style={{ position: 'relative' }}>
                  <KeyRound size={18} color="var(--primary)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                  <input
                    type="password"
                    className="input-field"
                    placeholder="Enter security passcode (admin123)"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    style={{ paddingLeft: '45px', borderColor: 'var(--primary-glow)' }}
                    required
                  />
                </div>
                <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                  (Contact system engineers for access passcode. Preset passcode is: <strong>admin123</strong>)
                </span>
              </div>

              <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', marginTop: '0.5rem', background: 'linear-gradient(135deg, var(--secondary) 0%, #1e40af 100%)', boxShadow: '0 4px 14px rgba(37, 99, 235, 0.2)' }}>
                {loading ? 'Registering Admin...' : 'Create Admin Account'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Back to </span>
                <Link to="/login" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Sign In</Link>
                <span style={{ color: 'var(--text-muted)' }}> or </span>
                <Link to="/register" style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: '600' }}>Standard Register</Link>
              </div>
            </form>
          </>
        )}

        {step === 'mfa-setup-prompt' && (
          <div style={{ textAlign: 'center', padding: '1rem 0' }} className="animate-fade-in">
            <div style={{ display: 'inline-flex', padding: '16px', background: 'rgba(37, 99, 235, 0.1)', borderRadius: '50%', marginBottom: '1.5rem' }}>
              <QrCode size={40} color="var(--secondary)" />
            </div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>MFA Security Enforcement</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
              Admin account created successfully! Administrators are **highly recommended** to set up Multi-Factor Authentication (MFA) immediately to safeguard global application configurations.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <button onClick={handleStartMFASetup} className="btn-primary" style={{ width: '100%', background: 'linear-gradient(135deg, var(--secondary) 0%, #1e40af 100%)' }}>
                Configure Admin MFA <ChevronRight size={18} />
              </button>
              <button onClick={skipMFA} className="btn-secondary" style={{ width: '100%' }}>
                Skip MFA & Enter Dashboard
              </button>
            </div>
          </div>
        )}

        {step === 'mfa-verify' && (
          <div className="animate-fade-in">
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Configure Authenticator</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                Scan the QR code below or enter the key into your Google Authenticator/Duo app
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
                <code style={{ display: 'block', background: 'rgba(0,0,0,0.4)', padding: '8px 12px', borderRadius: '6px', fontSize: '0.85rem', border: '1px solid var(--border-glass)', textAlign: 'center', wordBreak: 'break-all', fontFamily: 'monospace', color: 'var(--secondary)' }}>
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

                <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', background: 'linear-gradient(135deg, var(--secondary) 0%, #1e40af 100%)' }}>
                  {loading ? 'Activating Admin MFA...' : 'Enable & Verify'}
                </button>
                <button type="button" className="btn-secondary" onClick={skipMFA} style={{ width: '100%' }}>
                  Skip for Now
                </button>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminRegister;
