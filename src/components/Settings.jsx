import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { nvidiaService } from '../services/nvidia';
import { 
  Key, Palette, Target, RefreshCw, Trash2, Eye, EyeOff, 
  User, CheckCircle, Info, ChevronRight, LogOut 
} from 'lucide-react';

export default function Settings() {
  const { 
    apiKey, setApiKey, 
    currentTheme, setCurrentTheme,
    incomeGoal, updateGoal,
    clearAllData, transactions, setActiveTab, logoutUser,
    user
  } = useContext(AppContext);

  // States
  const [keyInput, setKeyInput] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [goalTarget, setGoalTarget] = useState(incomeGoal.target || '');
  const [goalDate, setGoalDate] = useState(incomeGoal.date || '');
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleTestConnection = async () => {
    if (!keyInput) {
      alert('Please enter an API key to test.');
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await nvidiaService.testConnection(keyInput);
      setTestResult(res);
    } catch (e) {
      setTestResult({ success: false, message: e.message || 'Error occurred during test.' });
    } finally {
      setIsTesting(false);
    }
  };

  // Save API Key
  const handleSaveKey = (e) => {
    e.preventDefault();
    setApiKey(keyInput);
    triggerNotification('NVIDIA API key updated successfully.');
  };

  const triggerNotification = (msg) => {
    setSuccessMsg(msg);
    setTimeout(() => {
      setSuccessMsg('');
    }, 3000);
  };

  // Save Goal and Compile AI Roadmap
  const handleSaveGoal = async (e) => {
    e.preventDefault();
    if (!goalTarget || !goalDate) {
      alert('Please fill in both target income and target date.');
      return;
    }

    // Save inputs
    updateGoal(goalTarget, goalDate);

    // If API key exists, compile AI Roadmap
    if (apiKey) {
      setIsLoadingPlan(true);
      try {
        const plan = await nvidiaService.generateGoalPlan(apiKey, { target: parseFloat(goalTarget), date: goalDate }, transactions);
        updateGoal(goalTarget, goalDate, plan);
        triggerNotification('Income goal saved and AI strategy compiled!');
        // Automatically take them to see the newly generated roadmap
        setTimeout(() => {
          setActiveTab('goal-plan');
        }, 1000);
      } catch (err) {
        console.error(err);
        alert('Failed to generate AI plan. Goal saved locally.');
      } finally {
        setIsLoadingPlan(false);
      }
    } else {
      triggerNotification('Goal saved locally. Add an NVIDIA API key to compile the AI roadmap.');
    }
  };

  const handleReset = () => {
    if (window.confirm('This will wipe all transactions, income goals, and custom API keys. Proceed?')) {
      clearAllData();
      setKeyInput('');
      setGoalTarget('');
      setGoalDate('');
      alert('Reset complete.');
    }
  };

  const themesList = [
    { id: 'default', name: 'Neon Cyberpunk', bg: '#050508', primary: '#00f0ff', accent: '#ff007f' },
    { id: 'amethyst', name: 'Midnight Amethyst', bg: '#0b071e', primary: '#8f43eb', accent: '#ec4899' },
    { id: 'sunset', name: 'Warm Sunset', bg: '#0d0608', primary: '#f97316', accent: '#facc15' },
    { id: 'emerald', name: 'Emerald Mint', bg: '#020806', primary: '#10b981', accent: '#22d3ee' },
    { id: 'glass', name: 'Glassmorphism Blue', bg: '#060e22', primary: '#3b82f6', accent: '#10b981' }
  ];

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>System Settings</h2>
      <p style={styles.subtitle}>Configure intelligence channels, goals, and layout designs</p>

      {successMsg && (
        <div style={styles.successToast}>
          <CheckCircle size={18} style={{ marginRight: 8, color: 'var(--success)' }} />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="responsive-grid">
        {/* Left Column: API Key and Themes */}
        <div style={styles.column}>
          {/* Card 1: API Configuration */}
          <div className="glass-panel" style={styles.settingsCard}>
            <div style={styles.cardHeader}>
              <Key size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={styles.cardTitle}>NVIDIA AI Integration</h3>
            </div>
            <p style={styles.cardDesc}>
              Antigravity AI runs client-side using your personal NVIDIA key. It never stores your credentials on external servers.
            </p>
            <form onSubmit={handleSaveKey} style={styles.form}>
              <div className="form-group" style={{ position: 'relative' }}>
                <label>NVIDIA API Key</label>
                <div style={styles.inputWrapper}>
                  <input
                    type={showKey ? 'text' : 'password'}
                    className="form-control"
                    style={{ paddingRight: '45px' }}
                    value={keyInput}
                    onChange={(e) => setKeyInput(e.target.value)}
                    placeholder="nvapi-..."
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowKey(!showKey)}
                    style={styles.eyeBtn}
                  >
                    {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={handleTestConnection}
                  className="btn btn-secondary"
                  style={{ width: '100%', padding: '12px 10px' }}
                  disabled={isTesting}
                >
                  {isTesting ? 'Testing...' : 'Test Connection'}
                </button>
                <button type="submit" className="btn btn-accent" style={{ width: '100%', padding: '12px 10px' }}>
                  Save Connection Key
                </button>
              </div>

              {testResult && (
                <div style={{
                  marginTop: '15px',
                  padding: '12px',
                  borderRadius: '10px',
                  fontSize: '0.8rem',
                  lineHeight: '1.45',
                  border: '1px solid',
                  background: testResult.success ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                  borderColor: testResult.success ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)',
                  color: testResult.success ? '#a7f3d0' : '#fca5a5',
                  textAlign: 'left'
                }}>
                  {testResult.success ? (
                    <div>
                      <strong style={{ color: 'var(--success)' }}>✓ Connection Successful!</strong>
                      <div style={{ marginTop: '5px', opacity: 0.9 }}>
                        Available models: {testResult.models.length > 0 ? testResult.models.join(', ') : 'None listed (key may have restricted access)'}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <strong style={{ color: 'var(--danger)' }}>✗ Connection Failed:</strong>
                      <div style={{ marginTop: '5px', opacity: 0.9 }}>{testResult.message}</div>
                    </div>
                  )}
                </div>
              )}
            </form>
          </div>

          {/* Card 2: Theme Picker */}
          <div className="glass-panel" style={styles.settingsCard}>
            <div style={styles.cardHeader}>
              <Palette size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={styles.cardTitle}>Aesthetic Themes</h3>
            </div>
            <p style={styles.cardDesc}>
              Select a premium design palette to style the dashboards, text layers, and glassmorphism elements.
            </p>
            <div style={styles.themesGrid}>
              {themesList.map((t) => {
                const isActive = currentTheme === t.id;
                return (
                  <div
                    key={t.id}
                    className="glass-panel"
                    onClick={() => setCurrentTheme(t.id)}
                    style={{
                      ...styles.themeCard,
                      backgroundColor: t.bg,
                      borderColor: isActive ? 'var(--primary)' : 'var(--glass-border)',
                      boxShadow: isActive ? '0 0 15px rgba(var(--primary-rgb), 0.2)' : 'none'
                    }}
                  >
                    <div style={styles.themeInfo}>
                      <span style={styles.themeName}>{t.name}</span>
                      <div style={styles.themeColors}>
                        <div style={{ ...styles.themeColorDot, backgroundColor: t.primary }} />
                        <div style={{ ...styles.themeColorDot, backgroundColor: t.accent }} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Goal Setting & Reset */}
        <div style={styles.column}>
          {/* Card 3: Income Goal Form */}
          <div className="glass-panel" style={styles.settingsCard}>
            <div style={styles.cardHeader}>
              <Target size={18} style={{ color: 'var(--accent)' }} />
              <h3 style={styles.cardTitle}>Wealth Goals</h3>
            </div>
            <p style={styles.cardDesc}>
              Set a monthly income milestone. If active, NVIDIA AI will audit your ledger data and outline a steady strategy to achieve it.
            </p>
            <form onSubmit={handleSaveGoal} style={styles.form}>
              <div className="form-row">
                <div className="form-group">
                  <label>Monthly Target ($)</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="e.g. 8000"
                    value={goalTarget}
                    onChange={(e) => setGoalTarget(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Deadline Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={goalDate}
                    onChange={(e) => setGoalDate(e.target.value)}
                    required
                  />
                </div>
              </div>
              
              <button 
                type="submit" 
                className="btn btn-accent" 
                style={styles.submitBtn}
                disabled={isLoadingPlan}
              >
                {isLoadingPlan ? (
                  <>
                    <RefreshCw size={16} className="spin-icon" style={{ marginRight: 6 }} />
                    Compiling Goal Strategy Roadmap...
                  </>
                ) : (
                  'Save Goal & Generate AI Roadmap'
                )}
              </button>
            </form>

            {incomeGoal.target && (
              <div 
                className="glass-panel"
                style={styles.shortcutCard}
                onClick={() => setActiveTab('goal-plan')}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Target size={16} style={{ color: 'var(--primary)' }} />
                  <span style={styles.shortcutText}>View compiled roadmap for ${incomeGoal.target.toLocaleString()}</span>
                </div>
                <ChevronRight size={16} style={{ color: 'var(--text-secondary)' }} />
              </div>
            )}
          </div>

          {/* Card 4: Account Profile */}
          <div className="glass-panel" style={{ ...styles.settingsCard, marginBottom: '20px' }}>
            <div style={styles.cardHeader}>
              <User size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={styles.cardTitle}>Account Profile</h3>
            </div>
            <p style={styles.cardDesc}>
              Signed in as the active wealth planning manager.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <span style={{ fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-primary)' }}>{user.name}</span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{user.email}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--accent)', fontWeight: '600' }}>
                  Income Profile: ${Number(user.salary || 4500).toLocaleString()}/mo
                </span>
              </div>
              <button 
                onClick={logoutUser} 
                className="btn btn-secondary" 
                style={{ ...styles.resetBtn, display: 'flex', alignItems: 'center', gap: '6px' }}
              >
                <LogOut size={14} />
                Sign Out
              </button>
            </div>
          </div>

          {/* Card 5: Diagnostics Reset */}
          <div className="glass-panel" style={styles.settingsCard}>
            <div style={styles.cardHeader}>
              <Trash2 size={18} style={{ color: 'var(--danger)' }} />
              <h3 style={styles.cardTitle}>Danger Zone</h3>
            </div>
            <p style={styles.cardDesc}>
              Wipe out all locally stored configurations, transaction ledgers, goals, and history. This cannot be undone.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px' }}>
              <div style={styles.diagnosticText}>
                <Info size={14} style={{ marginRight: 6, opacity: 0.6 }} />
                <span>Active ledger: {transactions.length} rows</span>
              </div>
              <button onClick={handleReset} className="btn btn-danger" style={styles.resetBtn}>
                Wipe Local Database
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  title: {
    fontSize: '1.4rem',
    fontWeight: '700',
  },
  subtitle: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    marginBottom: '5px',
  },
  column: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  settingsCard: {
    padding: '24px',
    background: 'var(--gradient-card)',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '10px',
    borderBottom: '1px solid var(--glass-border)',
    paddingBottom: '10px',
  },
  cardTitle: {
    fontSize: '1.05rem',
    fontWeight: '700',
  },
  cardDesc: {
    fontSize: '0.825rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5',
    marginBottom: '18px',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  },
  eyeBtn: {
    position: 'absolute',
    right: '12px',
    background: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    opacity: 0.7,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    width: '100%',
    marginTop: '10px',
  },
  themesGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  themeCard: {
    padding: '14px 16px',
    borderRadius: '12px',
    cursor: 'pointer',
    border: '1px solid var(--glass-border)',
    transition: 'all 0.2s ease',
  },
  themeInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  themeName: {
    fontSize: '0.875rem',
    fontWeight: '600',
    color: '#fff',
  },
  themeColors: {
    display: 'flex',
    gap: '6px',
  },
  themeColorDot: {
    width: '12px',
    height: '12px',
    borderRadius: '50%',
  },
  shortcutCard: {
    marginTop: '15px',
    padding: '12px 16px',
    background: 'rgba(var(--primary-rgb), 0.05)',
    borderColor: 'rgba(var(--primary-rgb), 0.2)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    borderRadius: '12px',
    border: '1px solid',
  },
  shortcutText: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  diagnosticText: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    display: 'flex',
    alignItems: 'center',
  },
  resetBtn: {
    padding: '8px 16px',
    fontSize: '0.8rem',
  },
  successToast: {
    background: 'rgba(16, 185, 129, 0.12)',
    border: '1px solid rgba(16, 185, 129, 0.3)',
    color: '#6ee7b7',
    padding: '12px 18px',
    borderRadius: '10px',
    fontSize: '0.875rem',
    display: 'flex',
    alignItems: 'center',
    marginBottom: '10px',
  }
};
