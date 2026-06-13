import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  User, Lock, Mail, ShieldCheck, ShieldAlert, 
  Check, Sparkles, KeyRound, ArrowLeft, Award
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

export const Profile = () => {
  const { user, updateProfile, updatePassword } = useAuth();
  const navigate = useNavigate();

  // Profile Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');

  // Password Form States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Load existing profile values
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
    }
  }, [user]);

  // Handle Profile Details submit
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileSuccess('');
    setProfileError('');

    try {
      await updateProfile({ name, email });
      setProfileSuccess('Profile details updated successfully!');
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile details.');
    } finally {
      setProfileLoading(false);
    }
  };

  // Handle Password change submit
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      return setPasswordError('New passwords do not match');
    }
    setPasswordLoading(true);
    setPasswordSuccess('');
    setPasswordError('');

    try {
      await updatePassword({ currentPassword, newPassword });
      setPasswordSuccess('Password successfully updated!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.message || 'Failed to update password. Verify current credentials.');
    } finally {
      setPasswordLoading(false);
    }
  };

  const handleBackToDashboard = () => {
    if (user) {
      navigate(user.role === 'Agent' || user.role === 'Admin' ? '/dashboard/agent' : '/dashboard/user');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem', paddingBottom: '3rem' }}>
      
      {/* Back to dashboard trigger */}
      <div>
        <button 
          onClick={handleBackToDashboard}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '600' }}
          onMouseEnter={(e)=>e.target.style.color='var(--primary)'}
          onMouseLeave={(e)=>e.target.style.color='var(--text-secondary)'}
        >
          <ArrowLeft size={16} />
          Back to Command Hub
        </button>
      </div>

      {/* Header Profile Title */}
      <div className="glass-panel" style={{ padding: '1.5rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem', background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.8) 0%, rgba(241, 245, 249, 0.4) 100%)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary) 0%, #d97706 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000', fontWeight: '800', fontSize: '1.5rem' }}>
            {name ? name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div>
            <h1 style={{ fontSize: '1.75rem', color: 'var(--text-primary)', margin: 0 }}>Account Settings</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '3px 0 0 0' }}>Manage your display credentials, email alerts, and security locks</p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span className="badge badge-info" style={{ fontWeight: '700' }}>{user?.role} Profile</span>
          
          {user?.mfaEnabled ? (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', background: 'rgba(5, 150, 105, 0.12)', border: '1px solid rgba(5, 150, 105, 0.3)', borderRadius: '15px', fontSize: '0.72rem', color: '#059669', fontWeight: '700' }}>
              <ShieldCheck size={12} />
              <span>Secured</span>
            </div>
          ) : (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', padding: '4px 10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '15px', fontSize: '0.72rem', color: '#f87171', fontWeight: '700' }}>
              <ShieldAlert size={12} />
              <span>Unshielded</span>
            </div>
          )}
        </div>
      </div>

      {/* Main Forms Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }} className="profile-settings-layout">
        
        {/* Card Column 1: Profile Details */}
        <div className="glass-panel" style={{ padding: '2rem', height: 'fit-content' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
            <User size={20} color="var(--primary)" />
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>Profile Details</h3>
          </div>

          {profileSuccess && (
            <div style={{ background: 'rgba(5, 150, 105, 0.1)', border: '1px solid rgba(5, 150, 105, 0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.85rem', color: '#34d399', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Check size={16} />
              <span>{profileSuccess}</span>
            </div>
          )}

          {profileError && (
            <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.85rem', color: '#f87171', marginBottom: '1.25rem' }}>
              {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Display Name</label>
              <div style={{ position: 'relative' }}>
                <User size={18} color="var(--text-muted)" style={{ position: 'absolute', left: '14px', top: '14px' }} />
                <input
                  type="text"
                  className="input-field"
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
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '45px' }}
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Account Role</label>
              <input
                type="text"
                className="input-field"
                value={user?.role || 'Client'}
                style={{ background: 'rgba(0,0,0,0.03)', color: 'var(--text-secondary)', cursor: 'not-allowed' }}
                disabled
              />
              <span style={{ display: 'block', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Account role mapping is protected and cannot be changed after registration.
              </span>
            </div>

            <button type="submit" className="btn-primary" disabled={profileLoading} style={{ alignSelf: 'flex-start', marginTop: '0.5rem' }}>
              {profileLoading ? 'Saving changes...' : 'Save Details'}
            </button>
          </form>
        </div>

        {/* Card Column 2: Password and Security */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Change Password Panel */}
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1px solid var(--border-glass)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
              <Lock size={20} color="var(--primary)" />
              <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>Change Password</h3>
            </div>

            {passwordSuccess && (
              <div style={{ background: 'rgba(5, 150, 105, 0.1)', border: '1px solid rgba(5, 150, 105, 0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.85rem', color: '#34d399', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Check size={16} />
                <span>{passwordSuccess}</span>
              </div>
            )}

            {passwordError && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', padding: '10px 14px', fontSize: '0.85rem', color: '#f87171', marginBottom: '1.25rem' }}>
                {passwordError}
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Current Password</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-secondary)' }}>New Password</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '0.4rem', fontSize: '0.82rem', fontWeight: '600', color: 'var(--text-secondary)' }}>Confirm New Password</label>
                <input
                  type="password"
                  className="input-field"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn-primary" disabled={passwordLoading} style={{ marginTop: '0.5rem' }}>
                {passwordLoading ? 'Updating credentials...' : 'Update Password'}
              </button>
            </form>
          </div>

          {/* Secure Shield Info Quick Link */}
          <div className="glass-panel glow-hover" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '10px', background: 'rgba(255,255,255,0.7)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <KeyRound size={18} color="var(--primary)" />
              <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', margin: 0 }}>MFA Protection Center</h4>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
              Shield listings and dashboard traffic analysis parameters using a secure 2FA/Google Authenticator setups.
            </p>
            <Link 
              to={user?.role === 'Agent' || user?.role === 'Admin' ? '/dashboard/agent' : '/dashboard/user'} 
              style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--primary)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}
            >
              Configure MFA inside Dashboard →
            </Link>
          </div>

        </div>

      </div>

    </div>
  );
};

export default Profile;
