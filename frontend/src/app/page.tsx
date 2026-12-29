'use client';

import React, { useState } from 'react';
import Landing from '@/components/landing';
import { UserProfile, useStoredUser, saveUserSession, LoginModal } from '@/components/login';
import Dashboard from '@/components/dashboard';

type ViewState = 'landing' | 'dashboard';

export default function Page() {
  const [currentView, setCurrentView] = useState<ViewState>('landing');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const storedUser = useStoredUser();
  const [overrideUser, setOverrideUser] = useState<UserProfile | null | undefined>(undefined);
  const user = overrideUser !== undefined ? overrideUser : storedUser;

  const handleOpenLogin = (mode: 'signin' | 'signup' = 'signin') => {
    setAuthMode(mode);
    setIsLoginModalOpen(true);
  };

  const handleAuthSuccess = (loggedInUser: UserProfile) => {
    setOverrideUser(loggedInUser);
    saveUserSession(loggedInUser);
    setIsLoginModalOpen(false);
    setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setOverrideUser(null);
    saveUserSession(null);
    setCurrentView('landing');
  };

  return (
    <>
      {currentView === 'dashboard' ? (
        <Dashboard
          user={user}
          onRequireLogin={() => handleOpenLogin('signin')}
          onLogout={handleLogout}
          onBackToLanding={() => setCurrentView('landing')}
        />
      ) : (
        <Landing
          onNavigateLogin={handleOpenLogin}
          onNavigateDashboard={() => setCurrentView('dashboard')}
        />
      )}

      {/* Sasta Bazar Transparent Animated Login Popup Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        initialMode={authMode}
        onAuthSuccess={handleAuthSuccess}
      />
    </>
  );
}