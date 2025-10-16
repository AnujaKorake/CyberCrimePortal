import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Import components
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import Report from './components/Report';
import Awareness from './components/Awareness';
import Navigation from './components/Navigation';
import Home from './components/Home';
import AdminLogin from './components/AdminLogin';
import AdminPanel from './components/AdminPanel';
import Track from './components/Track';
import ComplaintManagement from './components/ComplaintManagement';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import OTPVerification from './components/OTPVerification';
import Header from './components/Header';
import AuthModal from './components/AuthModal';
import VoiceRecorder from './components/VoiceRecorder';
import EmergencyContacts from './components/EmergencyContacts';
import CybersecurityTips from './components/CybersecurityTips';
import GamifiedLearningHub from './components/games/GamifiedLearningHub';
import PhishingDetective from './components/games/PhishingDetective';
import PasswordGuardian from './components/games/PasswordGuardian';
import ScenarioSurvivor from './components/games/ScenarioSurvivor';
import Leaderboard from './components/games/Leaderboard';

// Component to handle tracking badge reset on route change
const NavigationWithTracking = ({ user, admin, onLogout, showTrackBadge, resetTrackBadge, unreadNotifications }) => {
  const location = useLocation();

  useEffect(() => {
    // Reset tracking badge when navigating away from the report page
    if (location.pathname !== '/report') {
      resetTrackBadge();
    }
  }, [location, resetTrackBadge]);

  return (
    <Navigation
      user={user}
      admin={admin}
      onLogout={onLogout}
      showTrackBadge={showTrackBadge}
      unreadNotifications={unreadNotifications}
    />
  );
};

function App() {
  const [user, setUser] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showTrackBadge, setShowTrackBadge] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalType, setAuthModalType] = useState('login');
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [emergencyMode, setEmergencyMode] = useState(false);

  // Check localStorage on app load
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    const savedAdmin = localStorage.getItem('admin');
    const savedEmergency = localStorage.getItem('emergencyMode');

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedAdmin) setAdmin(JSON.parse(savedAdmin));
    if (savedEmergency) setEmergencyMode(JSON.parse(savedEmergency));

    setLoading(false);

    // Check for notifications
    checkNotifications();
  }, []);

  // Check for new notifications periodically
  useEffect(() => {
    if (user || admin) {
      const interval = setInterval(() => {
        checkNotifications();
      }, 30000); // Check every 30 seconds

      return () => clearInterval(interval);
    }
  }, [user, admin]);

  const checkNotifications = async () => {
    if (!user?.user_id && !admin?.admin_id) return;

    try {
      const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';
      const endpoint = admin ? '/admin/notifications/unread' : '/notifications/unread';

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Authorization': `Token ${user?.token || admin?.token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setUnreadNotifications(data.count || 0);
      }
    } catch (error) {
      console.error('Error checking notifications:', error);
    }
  };

  // User Functions
  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setShowAuthModal(false);
    checkNotifications();
  };

  const handleRegister = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    setShowAuthModal(false);
    checkNotifications();
  };

  const handleLogout = () => {
    setUser(null);
    setAdmin(null);
    setUnreadNotifications(0);
    
    // Clear all auth-related localStorage items
    localStorage.removeItem('user');
    localStorage.removeItem('admin');
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    
    setShowTrackBadge(false);
    
    // Redirect to home/login page
    window.location.href = '/';
  };

  const handleUpdateProfile = (profileData) => {
    if (!user) return;
    const updatedUser = { ...user, ...profileData };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  // Track report submission
  const handleReportSubmit = () => {
    setShowTrackBadge(true);
    setUnreadNotifications(prev => prev + 1); // Increment notifications
  };

  // Reset track badge
  const resetTrackBadge = () => {
    setShowTrackBadge(false);
  };

  // Handle authentication required
  const handleAuthRequired = () => {
    setShowAuthModal(true);
  };

  // Admin Functions
  const handleAdminLogin = (adminData) => {
    setAdmin(adminData);
    localStorage.setItem('admin', JSON.stringify(adminData));
    checkNotifications();
  };

  // Toggle emergency mode
  const toggleEmergencyMode = () => {
    const newMode = !emergencyMode;
    setEmergencyMode(newMode);
    localStorage.setItem('emergencyMode', JSON.stringify(newMode));

    if (newMode) {
      // Emergency mode activated - show emergency contacts
      window.dispatchEvent(new CustomEvent('showEmergency', { detail: true }));
    }
  };

  // Auth modal functions
  const openAuthModal = (type = 'login') => {
    setAuthModalType(type);
    setShowAuthModal(true);
  };

  const closeAuthModal = () => {
    setShowAuthModal(false);
  };

  // Private Route Wrappers
  const PrivateUserRoute = ({ children }) => (user ? children : <Navigate to="/login" replace />);
  const PrivateAdminRoute = ({ children }) => (admin ? children : <Navigate to="/admin/login" replace />);

  if (loading) {
    return (
      <Container className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </Container>
    );
  }

  return (
    <Router>
      <div className={`App ${emergencyMode ? 'emergency-mode' : ''}`}>
        {/* Emergency mode overlay */}
        {emergencyMode && (
          <div className="emergency-overlay">
            <div className="emergency-alert">
              <span className="pulse-alert">⚠️</span>
              <span>EMERGENCY MODE ACTIVATED</span>
            </div>
          </div>
        )}

        {/* Show header on home page if no user or admin is logged in */}
        {!user && !admin && <Header onOpenAuthModal={openAuthModal} />}

        {/* Show navigation only if user or admin is logged in */}
        {(user || admin) && (
          <NavigationWithTracking
            user={user}
            admin={admin}
            onLogout={handleLogout}
            showTrackBadge={showTrackBadge}
            resetTrackBadge={resetTrackBadge}
            unreadNotifications={unreadNotifications}
            onEmergencyToggle={toggleEmergencyMode}
            emergencyMode={emergencyMode}
          />
        )}

        <Routes>
          {/* Home route */}
          <Route
            path="/"
            element={user ? <Navigate to="/dashboard" replace /> : admin ? <Navigate to="/admin" replace /> : <Home onOpenAuthModal={openAuthModal} />}
          />

          {/* User Auth Routes */}
          <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login onLogin={handleLogin} />} />
          <Route
            path="/register"
            element={user ? <Navigate to="/dashboard" replace /> : <Register onRegister={handleRegister} />}
          />

          {/* OTP Verification */}
          <Route
            path="/verify-otp"
            element={
              <OTPVerification
                onVerify={handleLogin}
                onResend={() => console.log('Resend OTP')}
              />
            }
          />

          {/* User Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <PrivateUserRoute>
                <Dashboard
                  user={user}
                  onAuthRequired={handleAuthRequired}
                  onUpdateProfile={handleUpdateProfile}
                  emergencyMode={emergencyMode}
                  onEmergencyToggle={toggleEmergencyMode}
                />
              </PrivateUserRoute>
            }
          />
          <Route
            path="/report"
            element={
              <PrivateUserRoute>
                <Report user={user} onReportSubmit={handleReportSubmit} onAuthRequired={handleAuthRequired} />
              </PrivateUserRoute>
            }
          />
          <Route
            path="/report/:id"
            element={
              <PrivateUserRoute>
                <Report user={user} onReportSubmit={handleReportSubmit} onAuthRequired={handleAuthRequired} />
              </PrivateUserRoute>
            }
          />
          <Route
            path="/awareness"
            element={
              <PrivateUserRoute>
                <Awareness user={user} />
              </PrivateUserRoute>
            }
          />
          {/* Track route */}
          <Route
            path="/track"
            element={
              <PrivateUserRoute>
                <Track user={user} />
              </PrivateUserRoute>
            }
          />

          {/* Analytics route */}
          <Route
            path="/analytics"
            element={
              <PrivateUserRoute>
                <AnalyticsDashboard user={user} />
              </PrivateUserRoute>
            }
          />

          {/* Voice Recorder route */}
          <Route
            path="/voice-report"
            element={
              <PrivateUserRoute>
                <VoiceRecorder user={user} onReportSubmit={handleReportSubmit} />
              </PrivateUserRoute>
            }
          />

          {/* Emergency Contacts route */}
          <Route
            path="/emergency"
            element={
              <PrivateUserRoute>
                <EmergencyContacts />
              </PrivateUserRoute>
            }
          />

          {/* Cybersecurity Tips route */}
          <Route
            path="/security-tips"
            element={
              <PrivateUserRoute>
                <CybersecurityTips />
              </PrivateUserRoute>
            }
          />

          {/* Gamified Learning Hub route */}
          <Route
            path="/games"
            element={
              <PrivateUserRoute>
                <GamifiedLearningHub user={user} />
              </PrivateUserRoute>
            }
          />

          {/* Individual Game Routes */}
          <Route
            path="/games/phishing-detective"
            element={
              <PrivateUserRoute>
                <PhishingDetective user={user} />
              </PrivateUserRoute>
            }
          />
          <Route
            path="/games/password-guardian"
            element={
              <PrivateUserRoute>
                <PasswordGuardian user={user} />
              </PrivateUserRoute>
            }
          />
          <Route
            path="/games/scenario-survivor"
            element={
              <PrivateUserRoute>
                <ScenarioSurvivor user={user} />
              </PrivateUserRoute>
            }
          />
          <Route
            path="/games/leaderboard"
            element={
              <PrivateUserRoute>
                <Leaderboard user={user} />
              </PrivateUserRoute>
            }
          />

          {/* Admin Routes */}
          <Route path="/admin/login" element={admin ? <Navigate to="/admin" replace /> : <AdminLogin onAdminLogin={handleAdminLogin} />} />
          <Route
            path="/admin"
            element={
              <PrivateAdminRoute>
                <AdminPanel admin={admin} />
              </PrivateAdminRoute>
            }
          />
          <Route
            path="/admin/complaints"
            element={
              <PrivateAdminRoute>
                <ComplaintManagement admin={admin} />
              </PrivateAdminRoute>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <PrivateAdminRoute>
                <AnalyticsDashboard admin={admin} />
              </PrivateAdminRoute>
            }
          />
          {/* Redirect any other /admin/* paths to admin login */}
          <Route path="/admin/*" element={<Navigate to="/admin/login" replace />} />
        </Routes>

        {/* Emergency Contacts Modal (appears in emergency mode) */}
        {emergencyMode && <EmergencyContacts modal={true} />}

        {/* Auth Modal for home page */}
        {showAuthModal && (
          <AuthModal
            show={showAuthModal}
            onHide={closeAuthModal}
            type={authModalType}
            onSwitchType={() => setAuthModalType(authModalType === 'login' ? 'register' : 'login')}
            onLogin={handleLogin}
            onRegister={handleRegister}
          />
        )}
      </div>
    </Router>
  );
}

export default App;