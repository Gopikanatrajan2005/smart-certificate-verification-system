import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import QrScannerModal from './components/QrScannerModal';
import VerifyPage from './pages/VerifyPage';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

function AppContent() {
  const { isAuthenticated, loading } = useAuth();
  const [currentView, setCurrentView] = useState('verify'); // 'verify' | 'login' | 'dashboard'
  const [scannerOpen, setScannerOpen] = useState(false);
  const [activeCertId, setActiveCertId] = useState('');
  const [scanTrigger, setScanTrigger] = useState(0);

  // Detect URL path (e.g. /verify/CERT-2026-XXXX or ?id=CERT-2026-XXXX)
  useEffect(() => {
    const checkUrlRoute = () => {
      const path = window.location.pathname;
      const search = window.location.search;

      // Check query param ?id=...
      const params = new URLSearchParams(search);
      const queryId = params.get('id') || params.get('cert');
      if (queryId) {
        setActiveCertId(queryId.toUpperCase());
        setScanTrigger((prev) => prev + 1);
        setCurrentView('verify');
        return;
      }

      // Check path /verify/:id or /verify
      const verifyMatch = path.match(/^\/verify(?:\/([^/?#]+))?/i);
      if (verifyMatch) {
        if (verifyMatch[1] && verifyMatch[1].trim()) {
          setActiveCertId(decodeURIComponent(verifyMatch[1]).trim().toUpperCase());
          setScanTrigger((prev) => prev + 1);
        }
        setCurrentView('verify');
      } else if (path.startsWith('/admin') || path.startsWith('/dashboard')) {
        setCurrentView(isAuthenticated ? 'dashboard' : 'login');
      } else if (path.startsWith('/login')) {
        setCurrentView('login');
      }
    };

    checkUrlRoute();

    window.addEventListener('popstate', checkUrlRoute);
    return () => window.removeEventListener('popstate', checkUrlRoute);
  }, [isAuthenticated]);

  const handleNavigateView = (view) => {
    if (view === 'dashboard' && !isAuthenticated) {
      setCurrentView('login');
      return;
    }
    setCurrentView(view);
    // Update browser URL cleanly without page reload
    if (view === 'verify') {
      window.history.pushState({}, '', '/');
    } else if (view === 'dashboard') {
      window.history.pushState({}, '', '/dashboard');
    } else if (view === 'login') {
      window.history.pushState({}, '', '/login');
    }
  };

  const handleScanSuccess = (scannedCertId) => {
    setActiveCertId(scannedCertId);
    setScanTrigger((prev) => prev + 1);
    setCurrentView('verify');
    window.history.pushState({}, '', `/verify/${encodeURIComponent(scannedCertId)}`);
  };

  const handleLoginSuccess = () => {
    setCurrentView('dashboard');
    window.history.pushState({}, '', '/dashboard');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar
        onOpenScanner={() => setScannerOpen(true)}
        currentView={currentView}
        setView={handleNavigateView}
      />

      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {currentView === 'verify' && (
          <VerifyPage
            onOpenScanner={() => setScannerOpen(true)}
            initialCertId={activeCertId}
            scanTrigger={scanTrigger}
          />
        )}

        {currentView === 'login' && (
          <LoginPage
            onSuccess={handleLoginSuccess}
            onNavigateHome={() => handleNavigateView('verify')}
          />
        )}

        {currentView === 'dashboard' && (
          isAuthenticated ? (
            <DashboardPage onNavigateVerify={() => handleNavigateView('verify')} />
          ) : (
            <LoginPage
              onSuccess={handleLoginSuccess}
              onNavigateHome={() => handleNavigateView('verify')}
            />
          )
        )}
      </main>

      <Footer />

      <QrScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScanSuccess={handleScanSuccess}
      />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
