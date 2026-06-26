import React, { useContext } from 'react';
import { AppContext } from './context/AppContext';
import { Menu, Terminal, Sparkles, Key, LogOut } from 'lucide-react';

// Core Screens
import Login from './components/Login';
import Drawer from './components/Drawer';
import BottomNav from './components/BottomNav';
import Home from './components/Home';
import Dashboard from './components/Dashboard';
import Chat from './components/Chat';
import Settings from './components/Settings';
import DetailedReport from './components/DetailedReport';
import GoalPlan from './components/GoalPlan';

export default function App() {
  const { 
    isLoggedIn, activeTab, isDrawerOpen, setIsDrawerOpen, 
    apiKey, user, logoutUser, setActiveTab
  } = useContext(AppContext);

  // 1. Guard check: show login screen if unauthorized
  if (!isLoggedIn) {
    return <Login />;
  }

  // 2. Map activeTab to corresponding page component
  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <Home />;
      case 'dashboard':
        return <Dashboard />;
      case 'chat':
        return <Chat />;
      case 'settings':
        return <Settings />;
      case 'detailed-report':
        return <DetailedReport />;
      case 'goal-plan':
        return <GoalPlan />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar navigation drawer */}
      <Drawer />

      {/* Sticky top header bar */}
      <header className="app-header">
        <div className="header-brand">
          <button 
            className="icon-btn" 
            onClick={() => setIsDrawerOpen(true)}
            aria-label="Toggle Drawer Menu"
          >
            <Menu size={22} />
          </button>
          <div className="header-logo">
            <Terminal size={16} />
          </div>
          <span className="header-title">ANTIGRAVITY</span>
        </div>

        <div className="header-actions">
          {/* AI connection indicator */}
          {apiKey ? (
            <div 
              style={styles.aiIndicator} 
              title="NVIDIA Intelligence Connected"
              onClick={() => setActiveTab('chat')}
            >
              <Sparkles size={16} style={{ color: 'var(--accent)' }} />
              <span style={styles.aiText}>AI Connected</span>
            </div>
          ) : (
            <div 
              style={styles.keyIndicator} 
              title="Add NVIDIA API key in Settings"
              onClick={() => setActiveTab('settings')}
            >
              <Key size={14} style={{ color: '#ef4444' }} />
              <span style={styles.keyText}>Key Missing</span>
            </div>
          )}

          {/* User profile avatar */}
          <div 
            className="avatar" 
            onClick={() => setActiveTab('settings')}
            title="Settings"
          >
            {user.name.split(' ').map(n => n[0]).join('')}
          </div>
        </div>
      </header>

      {/* Main viewport area */}
      <main className="app-content">
        {renderContent()}
      </main>

      {/* Bottom Nav Bar */}
      <BottomNav />
    </div>
  );
}

const styles = {
  aiIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    borderRadius: '20px',
    background: 'rgba(236, 72, 153, 0.08)',
    border: '1px solid rgba(236, 72, 153, 0.2)',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  aiText: {
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'var(--accent)',
  },
  keyIndicator: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 12px',
    borderRadius: '20px',
    background: 'rgba(239, 68, 68, 0.08)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  keyText: {
    fontSize: '0.75rem',
    fontWeight: '600',
    color: '#ef4444',
  }
};
