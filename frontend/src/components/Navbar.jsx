import React, { useState } from 'react';
import { ShieldCheck, QrCode, LayoutDashboard, LogIn, LogOut, Menu, X, Award } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onOpenScanner, currentView, setView }) {
  const { isAuthenticated, user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view) => {
    setView(view);
    setMobileMenuOpen(false);
  };

  return (
    <header className="no-print" style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backgroundColor: 'rgba(255, 255, 255, 0.92)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid var(--slate-200)',
      boxShadow: 'var(--shadow-sm)'
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '70px'
      }}>
        {/* Brand Logo */}
        <div
          onClick={() => handleNav('verify')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem',
            cursor: 'pointer',
            userSelect: 'none'
          }}
        >
          <div style={{
            width: '42px',
            height: '42px',
            borderRadius: '10px',
            background: 'linear-gradient(135deg, #2563EB 0%, #1E3A8A 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#ffffff',
            boxShadow: '0 4px 10px rgba(37, 99, 235, 0.3)'
          }}>
            <ShieldCheck size={26} strokeWidth={2.2} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
              <span style={{
                fontFamily: 'var(--font-heading)',
                fontSize: '1.25rem',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'var(--slate-900)'
              }}>
                Smart<span style={{ color: 'var(--primary-600)' }}>Cert</span>
              </span>
              <span style={{
                fontSize: '0.65rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                backgroundColor: 'var(--primary-100)',
                color: 'var(--primary-800)',
                padding: '0.15rem 0.4rem',
                borderRadius: '4px'
              }}>
                Pro
              </span>
            </div>
            <div style={{
              fontSize: '0.6875rem',
              color: 'var(--slate-500)',
              fontWeight: 500,
              marginTop: '-2px'
            }}>
              Certificate Verification System
            </div>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav style={{
          display: 'none',
          alignItems: 'center',
          gap: '0.75rem',
          marginRight: 'auto',
          marginLeft: '2.5rem',
        }} className="desktop-nav">
          <button
            onClick={() => handleNav('verify')}
            className={`btn ${currentView === 'verify' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            style={{ borderRadius: 'var(--radius-full)' }}
          >
            <ShieldCheck size={16} />
            Verify Certificate
          </button>

          <button
            onClick={onOpenScanner}
            className="btn btn-secondary btn-sm"
            style={{ borderRadius: 'var(--radius-full)' }}
          >
            <QrCode size={16} />
            Scan QR Code
          </button>

          {isAuthenticated && (
            <button
              onClick={() => handleNav('dashboard')}
              className={`btn ${currentView === 'dashboard' ? 'btn-primary' : 'btn-secondary'} btn-sm`}
              style={{ borderRadius: 'var(--radius-full)' }}
            >
              <LayoutDashboard size={16} />
              Admin Dashboard
            </button>
          )}
        </nav>

        {/* Right CTA / Auth Status */}
        <div style={{ display: 'none', alignItems: 'center', gap: '0.75rem' }} className="desktop-auth">
          {isAuthenticated ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.35rem 0.75rem',
                backgroundColor: 'var(--slate-100)',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.8125rem'
              }}>
                <div style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--emerald-500)'
                }} />
                <span style={{ fontWeight: 600, color: 'var(--slate-700)' }}>
                  {user?.username || 'Admin'}
                </span>
              </div>
              <button
                onClick={logout}
                className="btn btn-secondary btn-sm"
                title="Log out of admin session"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => handleNav('login')}
              className={`btn ${currentView === 'login' ? 'btn-primary' : 'btn-outline-primary'} btn-sm`}
            >
              <LogIn size={16} />
              Admin Login
            </button>
          )}
        </div>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="btn btn-secondary btn-sm mobile-menu-btn"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div style={{
          backgroundColor: '#ffffff',
          borderTop: '1px solid var(--slate-200)',
          padding: '1rem 1.25rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          boxShadow: 'var(--shadow-lg)'
        }}>
          <button
            onClick={() => handleNav('verify')}
            className={`btn ${currentView === 'verify' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ justifyContent: 'flex-start' }}
          >
            <ShieldCheck size={18} />
            Verify Certificate
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenScanner();
            }}
            className="btn btn-secondary"
            style={{ justifyContent: 'flex-start' }}
          >
            <QrCode size={18} />
            Scan QR Code with Camera
          </button>

          {isAuthenticated ? (
            <>
              <button
                onClick={() => handleNav('dashboard')}
                className={`btn ${currentView === 'dashboard' ? 'btn-primary' : 'btn-secondary'}`}
                style={{ justifyContent: 'flex-start' }}
              >
                <LayoutDashboard size={18} />
                Admin Dashboard
              </button>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '0.5rem',
                borderTop: '1px solid var(--slate-100)'
              }}>
                <span style={{ fontSize: '0.875rem', color: 'var(--slate-600)' }}>
                  Logged in as <strong>{user?.username}</strong>
                </span>
                <button onClick={logout} className="btn btn-danger btn-sm">
                  <LogOut size={16} />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <button
              onClick={() => handleNav('login')}
              className="btn btn-primary"
              style={{ justifyContent: 'flex-start' }}
            >
              <LogIn size={18} />
              Admin Portal Login
            </button>
          )}
        </div>
      )}

      <style>{`
        @media (min-width: 768px) {
          .desktop-nav { display: flex !important; }
          .desktop-auth { display: flex !important; }
          .mobile-menu-btn { display: none !important; }
        }
      `}</style>
    </header>
  );
}
