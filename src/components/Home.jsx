import React, { useContext, useState, useEffect } from 'react';
import { AppContext, CATEGORY_META } from '../context/AppContext';
import { nvidiaService } from '../services/nvidia';
import * as Icons from 'lucide-react';

const PRESETS = [
  { icon: '🏠', label: 'Room Rent', description: 'Room Rent', type: 'expense', category: 'Rent / Mortgage' },
  { icon: '🛒', label: 'Groceries', description: 'Groceries', type: 'expense', category: 'Groceries' },
  { icon: '⚡', label: 'WiFi Bill', description: 'WiFi Bill', type: 'expense', category: 'Utilities' },
  { icon: '☕', label: 'Coffee run', description: 'Coffee run', type: 'expense', category: 'Dining Out' },
  { icon: '💼', label: 'Salary', description: 'Salary', type: 'income', category: 'Salary' }
];

export default function Home() {
  const { 
    apiKey, transactions, addTransaction, deleteTransaction, 
    aiTip, setAiTip, setActiveTab, activeTab
  } = useContext(AppContext);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [txType, setTxType] = useState('expense');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Groceries');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isTipLoading, setIsTipLoading] = useState(false);

  // 1. Calculate Summary Stats
  const balance = transactions.reduce((acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount), 0);
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  // 2. Fetch Personalized AI Tip if API Key is set
  useEffect(() => {
    const fetchTip = async () => {
      if (apiKey && transactions.length > 0) {
        setIsTipLoading(true);
        try {
          const tip = await nvidiaService.generatePersonalizedTip(apiKey, transactions);
          setAiTip(tip);
        } catch (e) {
          console.error(e);
          setAiTip('Unable to load AI tips. Please verify your NVIDIA API key in Settings.');
        } finally {
          setIsTipLoading(false);
        }
      }
    };
    // Fetch only if it's the default placeholder tip and we have a key
    if (apiKey && aiTip.includes('Loading custom financial tips')) {
      fetchTip();
    }
  }, [apiKey, transactions, aiTip, setAiTip]);

  // Trigger manual tip refresh
  const handleRefreshTip = async (e) => {
    e.stopPropagation();
    if (!apiKey) {
      alert('Please enter your NVIDIA API key in Settings first!');
      return;
    }
    setIsTipLoading(true);
    try {
      const tip = await nvidiaService.generatePersonalizedTip(apiKey, transactions);
      setAiTip(tip);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTipLoading(false);
    }
  };

  // 3. Handle Add Transaction Submit
  const handleAdd = (e) => {
    e.preventDefault();
    if (!description || !amount) {
      alert('Please enter description and amount.');
      return;
    }
    addTransaction({
      description,
      category,
      amount: parseFloat(amount),
      type: txType,
      date
    });
    // Reset form
    setDescription('');
    setAmount('');
    setIsModalOpen(false);
    
    // Automatically trigger tip updates on data changes
    if (apiKey) {
      // Give a tiny timeout for state to settle, then fetch in background
      setTimeout(async () => {
        try {
          const tip = await nvidiaService.generatePersonalizedTip(apiKey, [...transactions]);
          setAiTip(tip);
        } catch (e) {
          console.error(e);
          setAiTip('Unable to load AI tips. Please verify your NVIDIA API key in Settings.');
        }
      }, 500);
    }
  };

  // Switch categories based on type
  const handleTypeChange = (type) => {
    setTxType(type);
    if (type === 'income') {
      setCategory('Salary');
    } else {
      setCategory('Groceries');
    }
  };

  // Helper component to render Lucide Icons dynamically
  const CategoryIcon = ({ catName }) => {
    const meta = CATEGORY_META[catName] || { icon: 'HelpCircle', color: '#ccc' };
    const IconComponent = Icons[meta.icon] || Icons.HelpCircle;
    return (
      <div style={{
        ...styles.iconWrapper,
        background: `rgba(255, 255, 255, 0.05)`,
        border: `1px solid ${meta.color}33`
      }}>
        <IconComponent size={18} style={{ color: meta.color }} />
      </div>
    );
  };

  return (
    <div>
      {/* 1. Header Banner if API key is missing */}
      {!apiKey && (
        <div className="api-key-banner">
          <span>⚠️ AI features are locked. Provide your NVIDIA API key in Settings to activate your advisor.</span>
          <button onClick={() => setActiveTab('settings')}>Configure</button>
        </div>
      )}

      {/* 2. Balance Summary Grid */}
      <div style={styles.grid}>
        <div className="glass-panel" style={{ ...styles.card, ...styles.balanceCard }}>
          <span style={styles.cardLabel}>TOTAL LIQUIDITY</span>
          <h2 style={{ ...styles.cardValue, textShadow: '0 0 10px rgba(255,255,255,0.1)' }}>
            ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h2>
          <span style={styles.cardIndicator}>Net Available Funds</span>
        </div>

        <div className="glass-panel" style={styles.card}>
          <span style={styles.cardLabel}>MONTHLY INCOME</span>
          <h2 style={{ ...styles.cardValue, color: 'var(--success)' }}>
            +${totalIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h2>
          <span style={styles.cardIndicator}>All Inflows</span>
        </div>

        <div className="glass-panel" style={styles.card}>
          <span style={styles.cardLabel}>MONTHLY OUTFLOWS</span>
          <h2 style={{ ...styles.cardValue, color: 'var(--danger)' }}>
            -${totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h2>
          <span style={styles.cardIndicator}>All Spending Logs</span>
        </div>
      </div>

      {/* 3. AI Smart Tip Box */}
      <div 
        className="glass-panel" 
        style={{
          ...styles.tipBox,
          animation: 'tipGlowBorder 4s infinite'
        }}
        onClick={() => setActiveTab('detailed-report')}
      >
        <div style={styles.tipHeader}>
          <div style={styles.tipTitleGroup}>
            <Icons.Sparkles size={16} style={{ color: 'var(--accent)', marginRight: 6 }} />
            <span style={styles.tipTitle}>💡 AI PERSONAL WEALTH TIP</span>
          </div>
          {apiKey && (
            <button 
              onClick={handleRefreshTip} 
              style={styles.refreshBtn}
              disabled={isTipLoading}
              title="Request new tip"
            >
              <Icons.RefreshCw size={14} className={isTipLoading ? 'spin-icon' : ''} />
            </button>
          )}
        </div>
        <p style={styles.tipText}>
          {isTipLoading ? 'Analyzing transaction patterns...' : aiTip}
        </p>
        <div style={styles.tipLink}>
          <span>View Detailed Audit Report</span>
          <Icons.ArrowRight size={14} style={{ marginLeft: 4 }} />
        </div>
      </div>

      {/* 4. Recent Activities */}
      <div style={styles.activityContainer}>
        <div style={styles.activityHeader}>
          <h3 style={styles.activityTitle}>Recent Transactions</h3>
          <button 
            style={styles.viewAllBtn}
            onClick={() => setActiveTab('dashboard')}
          >
            Ledger View
          </button>
        </div>

        <div style={styles.activityList}>
          {transactions.slice(0, 5).map((tx) => (
            <div key={tx.id} className="glass-panel" style={styles.txRow}>
              <div style={styles.txLeft}>
                <CategoryIcon catName={tx.category} />
                <div style={styles.txInfo}>
                  <span style={styles.txDesc}>{tx.description}</span>
                  <div style={styles.txMeta}>
                    <span style={styles.txDate}>{tx.date}</span>
                    <span style={styles.txTag}>{tx.category}</span>
                  </div>
                </div>
              </div>
              <div style={styles.txRight}>
                <span style={{
                  ...styles.txAmount,
                  color: tx.type === 'income' ? 'var(--success)' : 'var(--text-primary)'
                }}>
                  {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
                <button 
                  className="icon-btn" 
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this transaction?')) {
                      deleteTransaction(tx.id);
                    }
                  }}
                  style={styles.deleteBtn}
                >
                  <Icons.Trash2 size={14} style={{ color: 'var(--danger)' }} />
                </button>
              </div>
            </div>
          ))}

          {transactions.length === 0 && (
            <div style={styles.emptyState}>
              <Icons.Inbox size={36} style={{ color: 'var(--text-secondary)', opacity: 0.5, marginBottom: 8 }} />
              <p>No transactions logged. Use the + button below to add one!</p>
            </div>
          )}
        </div>
      </div>

      {/* 5. Floating Action Button */}
      <button 
        className="fab" 
        onClick={() => setIsModalOpen(true)}
        title="Add Transaction"
      >
        <Icons.Plus size={28} />
      </button>

      {/* 6. Add Transaction Modal */}
      <div className={`modal-overlay ${isModalOpen ? 'open' : ''}`} onClick={() => setIsModalOpen(false)}>
        <div className="glass-panel modal-content" onClick={(e) => e.stopPropagation()} style={styles.modal}>
          <div className="modal-header">
            <h3 style={styles.modalTitle}>Add Transaction</h3>
            <button className="icon-btn" onClick={() => setIsModalOpen(false)}>
              <Icons.X size={18} />
            </button>
          </div>

          <form onSubmit={handleAdd}>
            {/* Type Selector (Income/Expense) */}
            <div className="type-selector">
              <button 
                type="button" 
                className={`type-btn ${txType === 'income' ? 'active income' : ''}`}
                onClick={() => handleTypeChange('income')}
              >
                Income
              </button>
              <button 
                type="button" 
                className={`type-btn ${txType === 'expense' ? 'active expense' : ''}`}
                onClick={() => handleTypeChange('expense')}
              >
                Expense
              </button>
            </div>

            {/* Quick Suggestions Box */}
            <div className="presets-box">
              <span className="presets-label">Quick Suggestions</span>
              <div className="presets-grid">
                {PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    className="preset-chip"
                    onClick={() => {
                      setTxType(preset.type);
                      setCategory(preset.category);
                      setDescription(preset.description);
                    }}
                  >
                    <span>{preset.icon}</span>
                    <span>{preset.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Description</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="e.g. Groceries, Freelance work..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Amount ($)</label>
                <input 
                  type="number" 
                  step="0.01"
                  min="0.01"
                  className="form-control" 
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label>Date</label>
                <input 
                  type="date" 
                  className="form-control"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Category</label>
              <select 
                className="form-control"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {Object.keys(CATEGORY_META)
                  .filter(cat => CATEGORY_META[cat].type === txType)
                  .map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))
                }
              </select>
            </div>

            <div style={styles.modalActions}>
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-accent"
              >
                Save Log
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

const styles = {
  grid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '15px',
    marginBottom: '20px',
  },
  card: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    background: 'var(--gradient-card)',
  },
  balanceCard: {
    background: 'linear-gradient(135deg, rgba(var(--primary-rgb), 0.15) 0%, rgba(var(--accent-rgb), 0.05) 100%)',
    border: '1px solid rgba(var(--primary-rgb), 0.35)',
  },
  cardLabel: {
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    letterSpacing: '0.05em',
  },
  cardValue: {
    fontSize: '1.75rem',
    fontWeight: '800',
    fontFamily: 'Outfit, sans-serif',
    letterSpacing: '-0.02em',
  },
  cardIndicator: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
  },
  tipBox: {
    padding: '18px 20px',
    borderRadius: '16px',
    marginBottom: '25px',
    border: '1px solid transparent',
    cursor: 'pointer',
    background: 'linear-gradient(90deg, rgba(var(--primary-rgb), 0.08) 0%, rgba(var(--accent-rgb), 0.02) 100%)',
    transition: 'transform 0.2s ease, border-color 0.2s ease',
  },
  tipHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
  },
  tipTitleGroup: {
    display: 'flex',
    alignItems: 'center',
  },
  tipTitle: {
    fontSize: '0.8rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
    letterSpacing: '0.05em',
  },
  refreshBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    transition: 'background-color 0.2s',
  },
  tipText: {
    fontSize: '0.9rem',
    lineHeight: '1.45',
    color: 'var(--text-primary)',
    fontWeight: '500',
    marginBottom: '10px',
  },
  tipLink: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'var(--primary)',
    display: 'flex',
    alignItems: 'center',
  },
  activityContainer: {
    marginTop: '10px',
  },
  activityHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '15px',
  },
  activityTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
  },
  viewAllBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--primary)',
    fontWeight: '600',
    fontSize: '0.85rem',
    cursor: 'pointer',
  },
  activityList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  txRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    background: 'rgba(255, 255, 255, 0.02)',
  },
  txLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  iconWrapper: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  txInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  },
  txDesc: {
    fontSize: '0.9rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  txMeta: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  txDate: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
  },
  txTag: {
    fontSize: '0.7rem',
    padding: '1px 6px',
    borderRadius: '4px',
    background: 'rgba(255, 255, 255, 0.05)',
    color: 'var(--text-secondary)',
  },
  txRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  txAmount: {
    fontSize: '0.95rem',
    fontWeight: '700',
    fontFamily: 'Outfit, sans-serif',
  },
  deleteBtn: {
    padding: 0,
    width: '28px',
    height: '28px',
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    opacity: 0.65,
    transition: 'opacity 0.2s, transform 0.2s',
  },
  modal: {
    width: '90%',
    maxWidth: '440px',
  },
  modalTitle: {
    fontSize: '1.2rem',
    fontWeight: '700',
  },
  modalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '20px',
  },
  emptyState: {
    padding: '30px 20px',
    textAlign: 'center',
    color: 'var(--text-secondary)',
    fontSize: '0.85rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  }
};

// Add standard media query styles inside the style element for tablet/desktop
if (typeof document !== 'undefined') {
  const mediaStyle = document.createElement('style');
  mediaStyle.innerHTML = `
    @media (min-width: 768px) {
      .app-content > div > div:first-of-type {
        grid-template-columns: repeat(3, 1fr) !important;
      }
    }
    .txRow:hover .deleteBtn {
      opacity: 1 !important;
      transform: scale(1.1);
    }
    .spin-icon {
      animation: spin 1s linear infinite;
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    
    .presets-box {
      margin-bottom: 16px;
    }
    .presets-label {
      display: block;
      font-size: 0.72rem;
      font-weight: 700;
      color: var(--text-secondary);
      margin-bottom: 8px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
    }
    .presets-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
    .preset-chip {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 20px;
      padding: 6px 12px;
      font-size: 0.8rem;
      color: var(--text-primary);
      cursor: pointer;
      transition: all 0.2s ease;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .preset-chip:hover {
      background: rgba(var(--primary-rgb), 0.15);
      border-color: rgba(var(--primary-rgb), 0.4);
      transform: translateY(-1px);
    }
    .preset-chip:active {
      transform: translateY(0);
    }
  `;
  document.head.appendChild(mediaStyle);
}
