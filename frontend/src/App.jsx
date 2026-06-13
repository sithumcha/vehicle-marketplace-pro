import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ComparisonProvider, useComparison } from './context/ComparisonContext';
import { CurrencyProvider, useCurrency } from './context/CurrencyContext';
import { ToastProvider } from './context/ToastContext';
import { ChatProvider, useChat } from './context/ChatContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import Home from './pages/Home';
import SearchPortal from './pages/SearchPortal';
import VehicleProfile from './pages/VehicleProfile';
import ComparisonMatrix from './pages/ComparisonMatrix';
import ChatWidget from './components/chat/ChatWidget';
import AIChatWidget from './components/layout/AIChatWidget';
import UnifiedLogin from './pages/Auth/UnifiedLogin';
import AdvancedRegister from './pages/Auth/AdvancedRegister';
import AdminRegister from './pages/Auth/AdminRegister';
import UserHub from './pages/Dashboard/UserHub';
import AgentSuite from './pages/Dashboard/AgentSuite';
import Profile from './pages/Profile';
import Wishlist from './pages/Wishlist';
import { Car, Scale, ShieldCheck, LogOut, LayoutDashboard, User, Heart, MessageSquare, Sun, Moon } from 'lucide-react';

// Protected Route Component (requires login)
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ textAlign: 'center', padding: '5rem' }}>Verifying security session...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// Protected Agent Route Component (requires Agent role)
const AgentRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{ textAlign: 'center', padding: '5rem' }}>Verifying agent credential...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'Agent' && user.role !== 'Admin') return <Navigate to="/dashboard/user" replace />;
  return children;
};

const HeaderNavbar = () => {
  const { user, logout } = useAuth();
  const { comparisonList } = useComparison();
  const { currency, setCurrency, currencies } = useCurrency();
  const { unreadCount, toggleWidget } = useChat();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSignOut = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="glass-panel" style={{ borderRadius: '0 0 16px 16px', borderTop: 'none', borderLeft: 'none', borderRight: 'none', padding: '1rem 2rem', position: 'sticky', top: 0, zIndex: 100, background: 'var(--bg-card)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '1350px', margin: '0 auto' }}>
        
        {/* Logo Brand */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', textDecoration: 'none', color: 'var(--text-primary)' }}>
          <Car size={24} color="var(--primary)" />
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: '800', fontSize: '1.2rem', letterSpacing: '0.05em' }}>
            MARKETPLACE<span style={{ color: 'var(--primary)' }}>PRO</span>
          </span>
        </Link>

        {/* Links Navigation */}
        <nav style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
          <Link to="/search" className="nav-link-hover" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600', transition: 'var(--transition-smooth)' }} onMouseEnter={(e)=>e.target.style.color='var(--text-primary)'} onMouseLeave={(e)=>e.target.style.color='var(--text-secondary)'}>
            Browse Cars
          </Link>
          
          <Link to="/compare" className="nav-link-hover" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600', transition: 'var(--transition-smooth)' }} onMouseEnter={(e)=>e.target.style.color='var(--text-primary)'} onMouseLeave={(e)=>e.target.style.color='var(--text-secondary)'}>
            <Scale size={16} />
            <span>Compare</span>
            {comparisonList.length > 0 && (
              <span style={{ padding: '1px 6px', background: 'var(--primary)', color: '#000', borderRadius: '10px', fontSize: '0.75rem', fontWeight: '800' }}>
                {comparisonList.length}
              </span>
            )}
          </Link>


          
          {user ? (
            <>
              <Link 
                to="/wishlist" 
                className="nav-link-hover"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600', transition: 'var(--transition-smooth)' }}
                onMouseEnter={(e)=>e.target.style.color='var(--text-primary)'}
                onMouseLeave={(e)=>e.target.style.color='var(--text-secondary)'}
              >
                <Heart size={16} />
                <span>Wishlist</span>
              </Link>
              
              <button 
                onClick={toggleWidget}
                className="nav-link-hover"
                style={{ background: 'none', border: 'none', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: '600', cursor: 'pointer', transition: 'var(--transition-smooth)' }}
                onMouseEnter={(e)=>e.target.style.color='var(--text-primary)'}
                onMouseLeave={(e)=>e.target.style.color='var(--text-secondary)'}
              >
                <MessageSquare size={16} />
                <span>Messages</span>
                {unreadCount > 0 && (
                  <span style={{ padding: '1px 6px', background: 'var(--primary)', color: '#000', borderRadius: '10px', fontSize: '0.75rem', fontWeight: '800' }}>
                    {unreadCount}
                  </span>
                )}
              </button>
              
              <Link 
                to={user.role === 'Agent' || user.role === 'Admin' ? '/dashboard/agent' : '/dashboard/user'} 
                className="nav-link-hover"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '700' }}
              >
                <LayoutDashboard size={16} />
                <span>Dashboard</span>
              </Link>
              
              <Link 
                to="/profile" 
                className="nav-link-hover"
                style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600', transition: 'var(--transition-smooth)' }}
                onMouseEnter={(e)=>e.target.style.color='var(--text-primary)'}
                onMouseLeave={(e)=>e.target.style.color='var(--text-secondary)'}
              >
                <User size={16} />
                <span>Settings</span>
              </Link>
              
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderLeft: '1px solid var(--border-glass)', paddingLeft: '1.25rem', marginLeft: '0.5rem' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                  Hi, <strong>{user.name}</strong>
                </span>
                
                <button 
                  onClick={handleSignOut} 
                  className="btn-secondary" 
                  style={{ padding: '6px 12px', fontSize: '0.8rem', display: 'flex', gap: '6px', borderColor: 'rgba(239, 68, 68, 0.2)', color: '#f87171' }}
                >
                  <LogOut size={12} />
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', borderLeft: '1px solid var(--border-glass)', paddingLeft: '1.25rem' }}>
              <Link to="/login" className="nav-link-hover" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem', fontWeight: '600' }} onMouseEnter={(e)=>e.target.style.color='var(--text-primary)'} onMouseLeave={(e)=>e.target.style.color='var(--text-secondary)'}>
                Sign In
              </Link>
              <Link to="/register" className="btn-primary" style={{ textDecoration: 'none', padding: '8px 16px', fontSize: '0.85rem' }}>
                Sign Up
              </Link>
            </div>
          )}

          {/* Theme Toggle Button */}
          <button 
            onClick={toggleTheme}
            style={{
              background: 'rgba(15, 23, 42, 0.05)',
              border: '1px solid var(--border-glass)',
              color: 'var(--text-primary)',
              width: '32px',
              height: '32px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'var(--transition-smooth)',
              marginLeft: '8px'
            }}
            title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
            className="filter-button-interactive"
          >
            {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
          </button>
        </nav>

      </div>
    </header>
  );
};

const GlobalChatWrapper = () => {
  const { isWidgetOpen, chatTargetId, chatTargetName, closeWidget } = useChat();
  return (
    <ChatWidget 
      isOpen={isWidgetOpen} 
      onClose={closeWidget} 
      targetAgentId={chatTargetId}
      targetAgentName={chatTargetName}
    />
  );
};

export default function App() {
  return (
    <Router>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <CurrencyProvider>
              <ComparisonProvider>
                <ChatProvider>
                  <div className="app-container">
                <div className="background-blobs">
                  <div className="blob blob-1"></div>
                  <div className="blob blob-2"></div>
                  <div className="blob blob-3"></div>
                </div>
                <HeaderNavbar />
                
                <main className="main-content">
                  <Routes>
                    <Route path="/" element={<Home />} />
                    <Route path="/search" element={<SearchPortal />} />
                    <Route path="/vehicle/:id" element={<VehicleProfile />} />
                    <Route path="/compare" element={<ComparisonMatrix />} />
                    <Route path="/login" element={<UnifiedLogin />} />
                    <Route path="/register" element={<AdvancedRegister />} />
                    <Route path="/register-admin" element={<AdminRegister />} />
                    
                    {/* Protected Dashboard Channels */}
                    <Route path="/dashboard/user" element={
                      <ProtectedRoute>
                        <UserHub />
                      </ProtectedRoute>
                    } />
                    <Route path="/dashboard/agent" element={
                      <AgentRoute>
                        <AgentSuite />
                      </AgentRoute>
                    } />
                    <Route path="/profile" element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    } />
                    <Route path="/wishlist" element={
                      <ProtectedRoute>
                        <Wishlist />
                      </ProtectedRoute>
                    } />
                    
                    {/* Fallback redirect */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                  </Routes>
                </main>

                <footer style={{ borderTop: '1px solid var(--border-glass)', padding: '2rem 1rem', marginTop: '4rem', background: 'var(--bg-slate)' }}>
                  <div style={{ maxWidth: '1350px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <div>
                      © 2026 Vehicle Marketplace Pro. Built under Planning/Execution specifications.
                    </div>
                    <div style={{ display: 'flex', gap: '1rem' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <ShieldCheck size={14} color="var(--success)" />
                        MFA Protected
                      </span>
                      <span>Enterprise API Engine</span>
                    </div>
                  </div>
                </footer>
                    
                    {/* Global Chat Widget */}
                    <GlobalChatWrapper />
                    
                    {/* AI Assistant Widget */}
                    <AIChatWidget />
                  </div>
                </ChatProvider>
              </ComparisonProvider>
            </CurrencyProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </Router>
  );
}
