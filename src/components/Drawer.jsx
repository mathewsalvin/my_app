import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  X, Home, LayoutDashboard, MessageSquare, Settings, 
  LogOut, Trash2, Shield, User, Palette, TrendingUp 
} from 'lucide-react';

export default function Drawer() {
  const { 
    isDrawerOpen, setIsDrawerOpen, 
    activeTab, setActiveTab, 
    currentTheme, setCurrentTheme,
    transactions, logoutUser, clearAllData, user 
  } = useContext( useContext(AppContext) === undefined ? React.createContext() : AppContext ); // fallback protection

  const balance = transactions.reduce((acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount), 0);

  const menuItems = [
    { id: 'home', label: 'Home Feed', icon: Home },
    { id: 'dashboard', label: 'Analytics Dashboard', icon: LayoutDashboard },
    { id: 'chat', label: 'AI Financial Assistant', icon: MessageSquare },
    { id: 'settings', label: 'App Settings', icon: Settings },
  ];

  const handleNav = (tabId) => {
    setActiveTab(tabId);
    setIsDrawerOpen(false);
  };

  const handleClear = () => {
    if (window.confirm('Are you sure you want to clear all transactions, goals, and reset the API key?')) {
      clearAllData();
      setIsDrawerOpen(false);
      alert('All local storage data has been reset.');
    }
  };

  const handleLogout = () => {
    logoutUser();
    setIsDrawerOpen(false);
  };

  const themes = [
    { id: 'default', name: 'Cyberpunk', color: '#00f0ff' },
    { id: 'amethyst', name: 'Amethyst', color: '#8f43eb' },
    { id: 'sunset', name: 'Sunset', color: '#f97316' },
    { id: 'emerald', name: 'Emerald', color: '#10b981' },
    { id: 'glass', name: 'Glass Blue', color: '#3b82f6' }
  ];

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        className={`drawer-overlay ${isDrawerOpen ? 'open' : ''}`} 
        onClick={() => setIsDrawerOpen(false)}
      />

      {/* Drawer sheet container */}
      <div className={`drawer-sheet ${isDrawerOpen ? 'open' : ''}`}>
        <div style={styles.header}>
          <div style={styles.profile}>
            <div className="avatar" style={styles.avatar}>
              {user.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="drawer-user-info">
              <span className="drawer-name">{user.name}</span>
              <span className="drawer-email">{user.email}</span>
            </div>
          </div>
          <button className="icon-btn" onClick={() => setIsDrawerOpen(false)} style={styles.closeBtn}>
            <X size={20} />
          </button>
        </div>

        <div className="drawer-content">
          {/* Quick Metrics panel */}
          <div className="glass-panel" style={styles.metricsPanel}>
            <div style={styles.metricRow}>
              <span style={styles.metricLabel}>Net Liquidity</span>
              <span style={{ 
                ...styles.metricValue, 
                color: balance >= 0 ? 'var(--success)' : 'var(--danger)'
              }}>
                ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div style={styles.metricRow}>
              <span style={styles.metricLabel}>Total Transactions</span>
              <span style={styles.metricSub}>{transactions.length} items logged</span>
            </div>
          </div>

          {/* Navigation Links */}
          <ul className="drawer-menu">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <li 
                  key={item.id}
                  className={`drawer-menu-item ${isActive ? 'active' : ''}`}
                  onClick={() => handleNav(item.id)}
                >
                  <Icon size={20} />
                  <span>{item.label}</span>
                </li>
              );
            })}
          </ul>

          {/* Theme Quick Selector */}
          <div style={styles.section}>
            <div style={styles.sectionTitleContainer}>
              <Palette size={16} style={{ color: 'var(--primary)' }} />
              <h4 style={styles.sectionTitle}>Themes</h4>
            </div>
            <div style={styles.themeGrid}>
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setCurrentTheme(t.id)}
                  style={{
                    ...styles.themeDot,
                    backgroundColor: t.color,
                    borderColor: currentTheme === t.id ? 'var(--text-primary)' : 'transparent',
                    boxShadow: currentTheme === t.id ? `0 0 12px ${t.color}` : 'none'
                  }}
                  title={t.name}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="drawer-footer" style={styles.footer}>
          <button 
            className="drawer-menu-item" 
            onClick={handleClear} 
            style={{ ...styles.footerItem, color: 'var(--danger)' }}
          >
            <Trash2 size={18} />
            <span>Reset Data</span>
          </button>
          
          <button 
            className="drawer-menu-item" 
            onClick={handleLogout} 
            style={styles.footerItem}
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </>
  );
}

const styles = {
  header: {
    padding: '24px 20px',
    borderBottom: '1px solid var(--glass-border)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.02)',
  },
  profile: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  avatar: {
    width: '40px',
    height: '40px',
    fontSize: '1rem',
  },
  closeBtn: {
    padding: 0,
    width: '32px',
    height: '32px',
  },
  metricsPanel: {
    padding: '16px',
    background: 'rgba(255, 255, 255, 0.02)',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    marginBottom: '10px',
  },
  metricRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    fontWeight: '500',
  },
  metricValue: {
    fontSize: '1.1rem',
    fontWeight: '700',
    fontFamily: 'Outfit, sans-serif',
  },
  metricSub: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  section: {
    marginTop: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '0 5px',
  },
  sectionTitleContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  sectionTitle: {
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  themeGrid: {
    display: 'flex',
    gap: '12px',
    padding: '8px 4px',
  },
  themeDot: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    border: '2px solid transparent',
    cursor: 'pointer',
    transition: 'transform 0.2s, border-color 0.2s, box-shadow 0.2s',
  },
  footer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
    background: 'rgba(0, 0, 0, 0.1)',
  },
  footerItem: {
    padding: '10px 16px',
    width: '100%',
    background: 'transparent',
    border: 'none',
    textAlign: 'left',
  }
};
