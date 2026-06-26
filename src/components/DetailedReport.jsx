import React, { useContext, useState, useEffect } from 'react';
import { AppContext, CATEGORY_META } from '../context/AppContext';
import { nvidiaService } from '../services/nvidia';
import { ArrowLeft, Sparkles, AlertCircle, ShieldAlert, CheckCircle, RefreshCw } from 'lucide-react';

export default function DetailedReport() {
  const { apiKey, transactions, setActiveTab } = useContext(AppContext);
  const [report, setReport] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 1. Calculate transaction aggregates
  const expenses = transactions.filter(t => t.type === 'expense');
  const totalExpense = expenses.reduce((acc, t) => acc + t.amount, 0);

  const categoryTotals = expenses.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const sortedCategories = Object.keys(categoryTotals)
    .map(cat => ({
      name: cat,
      amount: categoryTotals[cat],
      percent: totalExpense > 0 ? (categoryTotals[cat] / totalExpense) * 100 : 0,
      meta: CATEGORY_META[cat] || { color: '#ccc', icon: 'HelpCircle' }
    }))
    .sort((a, b) => b.amount - a.amount);

  // 2. Fetch the detailed report on load
  const fetchReport = async () => {
    setIsLoading(true);
    try {
      const generatedReport = await nvidiaService.generateDetailedReport(apiKey, transactions);
      setReport(generatedReport);
    } catch (e) {
      console.error(e);
      setReport('### Error\nFailed to generate report. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [apiKey, transactions]);

  // A basic markdown parser to render NVIDIA's text nicely
  const parseMarkdown = (text) => {
    if (!text) return null;
    
    return text.split('\n').map((line, idx) => {
      const trimmed = line.trim();
      
      // Headers
      if (trimmed.startsWith('###')) {
        return <h4 key={idx} style={styles.mdH3}>{trimmed.replace(/^###\s*/, '')}</h4>;
      }
      if (trimmed.startsWith('##')) {
        return <h3 key={idx} style={styles.mdH2}>{trimmed.replace(/^##\s*/, '')}</h3>;
      }
      if (trimmed.startsWith('#')) {
        return <h2 key={idx} style={styles.mdH1}>{trimmed.replace(/^#\s*/, '')}</h2>;
      }

      // Check lists / Bullets
      if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
        const content = trimmed.replace(/^[\*\-]\s*/, '');
        return (
          <li key={idx} style={styles.mdLi}>
            {renderInlineMarkdown(content)}
          </li>
        );
      }

      // Numbered lists
      if (/^\d+\./.test(trimmed)) {
        const content = trimmed.replace(/^\d+\.\s*/, '');
        const num = trimmed.match(/^\d+/)[0];
        return (
          <div key={idx} style={styles.mdNumItem}>
            <span style={styles.mdNum}>{num}.</span>
            <span>{renderInlineMarkdown(content)}</span>
          </div>
        );
      }

      // Empty line
      if (trimmed === '') {
        return <div key={idx} style={{ height: '10px' }} />;
      }

      // Standard Paragraph
      return (
        <p key={idx} style={styles.mdP}>
          {renderInlineMarkdown(trimmed)}
        </p>
      );
    });
  };

  // Helper for bold and italic text within lines
  const renderInlineMarkdown = (text) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} style={{ color: 'var(--text-primary)', fontWeight: '700' }}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div style={styles.container}>
      {/* Header back nav */}
      <div style={styles.header}>
        <button className="icon-btn" onClick={() => setActiveTab('home')} style={styles.backBtn}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 style={styles.title}>Expense Audit</h2>
          <p style={styles.subtitle}>Detailed analysis of past month spending</p>
        </div>
      </div>

      <div className="responsive-grid">
        {/* Left Side: Category progress breakdown */}
        <div className="glass-panel" style={styles.leftCard}>
          <h3 style={styles.cardHeader}>Category Distribution</h3>
          <div style={styles.totalExpenseBox}>
            <span style={styles.totalLabel}>TOTAL OUTFLOWS</span>
            <span style={styles.totalVal}>${totalExpense.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
          </div>

          <div style={styles.catList}>
            {sortedCategories.map((cat, i) => (
              <div key={i} style={styles.catRow}>
                <div style={styles.catLabelRow}>
                  <span style={styles.catName}>{cat.name}</span>
                  <span style={styles.catVal}>
                    ${cat.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    <span style={styles.catPercent}> ({cat.percent.toFixed(1)}%)</span>
                  </span>
                </div>
                <div style={styles.progressContainer}>
                  <div 
                    style={{
                      ...styles.progressBar,
                      backgroundColor: cat.meta.color,
                      width: `${cat.percent}%`,
                      boxShadow: `0 0 8px ${cat.meta.color}66`
                    }}
                  />
                </div>
              </div>
            ))}

            {sortedCategories.length === 0 && (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-secondary)' }}>
                No expenses logged to display distributions.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: NVIDIA AI Report */}
        <div className="glass-panel" style={styles.rightCard}>
          <div style={styles.aiHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} style={{ color: 'var(--accent)' }} />
              <h3 style={styles.aiTitle}>Antigravity AI Audit</h3>
            </div>
            {apiKey && !isLoading && (
              <button onClick={fetchReport} style={styles.refreshBtn} title="Recalculate report">
                <RefreshCw size={14} />
              </button>
            )}
          </div>

          <div style={styles.reportArea}>
            {isLoading ? (
              <div style={styles.loadingContainer}>
                <RefreshCw size={36} className="spin-icon" style={{ color: 'var(--primary)', marginBottom: '16px' }} />
                <p style={{ color: 'var(--text-secondary)' }}>Compiling monthly transactions...</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', opacity: 0.7, marginTop: '4px' }}>
                  Analyzing spending leaks & computing recommendations
                </p>
              </div>
            ) : (
              <div style={styles.parsedMarkdown}>
                {parseMarkdown(report)}
              </div>
            )}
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
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    marginBottom: '5px',
  },
  backBtn: {
    border: '1px solid var(--glass-border)',
    background: 'rgba(255,255,255,0.02)',
  },
  title: {
    fontSize: '1.4rem',
    fontWeight: '700',
  },
  subtitle: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  leftCard: {
    padding: '24px',
    background: 'var(--gradient-card)',
  },
  rightCard: {
    padding: '24px',
    background: 'var(--gradient-card)',
    minHeight: '400px',
  },
  cardHeader: {
    fontSize: '1.1rem',
    fontWeight: '600',
    marginBottom: '20px',
  },
  totalExpenseBox: {
    padding: '16px',
    borderRadius: '12px',
    background: 'rgba(0, 0, 0, 0.15)',
    border: '1px solid var(--glass-border)',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    marginBottom: '24px',
  },
  totalLabel: {
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'var(--text-secondary)',
  },
  totalVal: {
    fontSize: '1.6rem',
    fontWeight: '800',
    fontFamily: 'Outfit, sans-serif',
    color: 'var(--danger)',
  },
  catList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '18px',
  },
  catRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  catLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
  },
  catName: {
    fontWeight: '600',
    color: 'var(--text-primary)',
  },
  catVal: {
    fontWeight: '700',
    color: 'var(--text-primary)',
  },
  catPercent: {
    fontWeight: '400',
    color: 'var(--text-secondary)',
  },
  progressContainer: {
    width: '100%',
    height: '8px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '4px',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.5s ease-out',
  },
  aiHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    borderBottom: '1px solid var(--glass-border)',
    paddingBottom: '12px',
  },
  aiTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
  },
  refreshBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    transition: 'background-color 0.2s',
  },
  reportArea: {
    fontSize: '0.925rem',
    lineHeight: '1.6',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 0',
  },
  parsedMarkdown: {
    color: 'var(--text-secondary)',
  },
  mdH1: {
    fontSize: '1.25rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginTop: '20px',
    marginBottom: '10px',
    borderLeft: '3px solid var(--primary)',
    paddingLeft: '10px',
  },
  mdH2: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginTop: '18px',
    marginBottom: '8px',
  },
  mdH3: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginTop: '14px',
    marginBottom: '6px',
  },
  mdP: {
    marginBottom: '12px',
    fontSize: '0.9rem',
  },
  mdLi: {
    marginLeft: '20px',
    marginBottom: '6px',
    listStyleType: 'square',
    fontSize: '0.9rem',
  },
  mdNumItem: {
    display: 'flex',
    gap: '8px',
    marginBottom: '8px',
    fontSize: '0.9rem',
  },
  mdNum: {
    fontWeight: '700',
    color: 'var(--primary)',
  }
};
