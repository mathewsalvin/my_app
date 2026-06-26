import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Home, BarChart2, MessageSquare, Settings } from 'lucide-react';

export default function BottomNav() {
  const { activeTab, setActiveTab } = useContext(AppContext);

  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
    { id: 'chat', label: 'Assistant', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  return (
    <nav className="bottom-nav">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            className={`nav-item ${isActive ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
            style={styles.navBtn}
          >
            <Icon size={22} style={isActive ? styles.activeIcon : styles.inactiveIcon} />
            <span style={{ 
              ...styles.labelText, 
              color: isActive ? 'var(--primary)' : 'var(--text-secondary)',
              fontWeight: isActive ? '600' : '500'
            }}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

const styles = {
  navBtn: {
    outline: 'none',
  },
  activeIcon: {
    color: 'var(--primary)',
    transform: 'scale(1.1)',
    transition: 'transform 0.2s ease, color 0.2s ease',
  },
  inactiveIcon: {
    color: 'var(--text-secondary)',
    transition: 'transform 0.2s ease, color 0.2s ease',
  },
  labelText: {
    fontSize: '0.7rem',
    letterSpacing: '0.01em',
    marginTop: '2px',
    transition: 'color 0.2s ease',
  }
};
