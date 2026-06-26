import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { nvidiaService } from '../services/nvidia';
import { ArrowLeft, Target, Calendar, TrendingUp, Sparkles, RefreshCw, CheckCircle2 } from 'lucide-react';

export default function GoalPlan() {
  const { apiKey, transactions, incomeGoal, updateGoalPlan, setActiveTab } = useContext(AppContext);
  const [isLoading, setIsLoading] = useState(false);
  const [completedSteps, setCompletedSteps] = useState(() => {
    const saved = localStorage.getItem('app_completed_steps');
    return saved ? JSON.parse(saved) : {};
  });

  // Calculate stats
  const monthlyIncome = transactions
    .filter(t => t.type === 'income')
    .reduce((acc, t) => acc + t.amount, 0);

  const goalTarget = incomeGoal.target || 0;
  const goalDate = incomeGoal.date ? new Date(incomeGoal.date) : null;
  const today = new Date();
  
  let daysRemaining = 0;
  if (goalDate) {
    const diffTime = goalDate.getTime() - today.getTime();
    daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  }

  const incomeGap = Math.max(0, goalTarget - monthlyIncome);
  const progressPercent = goalTarget > 0 ? Math.min(100, (monthlyIncome / goalTarget) * 100) : 0;

  // Persist checkmarks
  useEffect(() => {
    localStorage.setItem('app_completed_steps', JSON.stringify(completedSteps));
  }, [completedSteps]);

  // Request new AI roadmap plan
  const handleRegenerate = async () => {
    if (!apiKey) {
      alert('Please enter your NVIDIA API key in Settings first!');
      return;
    }
    setIsLoading(true);
    try {
      const plan = await nvidiaService.generateGoalPlan(apiKey, incomeGoal, transactions);
      updateGoalPlan(plan);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleStep = (stepText) => {
    setCompletedSteps(prev => ({
      ...prev,
      [stepText]: !prev[stepText]
    }));
  };

  // Helper to parse plan markdown and inject interactive checkmarks
  const parsePlanMarkdown = (text) => {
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

      // Checklists (bullet points converted to interactive items)
      if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
        const content = trimmed.replace(/^[\*\-]\s*/, '');
        const cleanContent = content.replace(/\*\*/g, ''); // strip inline strongs for index mapping
        const isChecked = !!completedSteps[cleanContent];
        
        return (
          <div 
            key={idx} 
            className="glass-panel" 
            style={{
              ...styles.checkRow,
              borderColor: isChecked ? 'rgba(var(--success), 0.3)' : 'var(--glass-border)',
              background: isChecked ? 'rgba(16, 185, 129, 0.03)' : 'rgba(255,255,255,0.01)'
            }}
            onClick={() => toggleStep(cleanContent)}
          >
            <div style={{
              ...styles.checkbox,
              backgroundColor: isChecked ? 'var(--success)' : 'transparent',
              borderColor: isChecked ? 'var(--success)' : 'var(--text-secondary)'
            }}>
              {isChecked && <span style={styles.checkMark}>✓</span>}
            </div>
            <span style={{ 
              ...styles.checkText,
              textDecoration: isChecked ? 'line-through' : 'none',
              color: isChecked ? 'var(--text-secondary)' : 'var(--text-primary)'
            }}>
              {renderInlineMarkdown(content)}
            </span>
          </div>
        );
      }

      // Empty spacing
      if (trimmed === '') {
        return <div key={idx} style={{ height: '10px' }} />;
      }

      // Standard paragraphs
      return (
        <p key={idx} style={styles.mdP}>
          {renderInlineMarkdown(trimmed)}
        </p>
      );
    });
  };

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
      {/* Back button */}
      <div style={styles.header}>
        <button className="icon-btn" onClick={() => setActiveTab('settings')} style={styles.backBtn}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h2 style={styles.title}>Goal Roadmap</h2>
          <p style={styles.subtitle}>AI-Powered Strategic Income Accelerator</p>
        </div>
      </div>

      <div className="responsive-grid">
        {/* Left Side: Summary and Goal Progress */}
        <div style={styles.leftCol}>
          <div className="glass-panel" style={styles.goalCard}>
            <div style={styles.goalTitleGroup}>
              <Target size={24} style={{ color: 'var(--accent)' }} />
              <div>
                <h3 style={styles.goalCardTitle}>Target Income</h3>
                <p style={styles.goalCardSubtitle}>Monthly goal tracker</p>
              </div>
            </div>

            <div style={styles.goalMetrics}>
              <div style={styles.metricItem}>
                <span style={styles.metricVal}>${goalTarget.toLocaleString()}</span>
                <span style={styles.metricLbl}>Target Inflow</span>
              </div>
              <div style={styles.metricItem}>
                <span style={styles.metricVal}>${monthlyIncome.toLocaleString()}</span>
                <span style={styles.metricLbl}>Current Inflow</span>
              </div>
            </div>

            {/* Income progress bar */}
            <div style={styles.progressContainer}>
              <div style={styles.progressLabelRow}>
                <span>Goal progress</span>
                <span>{progressPercent.toFixed(1)}%</span>
              </div>
              <div style={styles.progressBarBg}>
                <div 
                  style={{
                    ...styles.progressBarFill,
                    width: `${progressPercent}%`,
                    background: 'var(--gradient-accent)',
                    boxShadow: '0 0 10px rgba(var(--accent-rgb), 0.3)'
                  }}
                />
              </div>
            </div>

            <div style={styles.timelineBox}>
              <div style={styles.timelineRow}>
                <Calendar size={16} style={{ color: 'var(--text-secondary)' }} />
                <span>Target Date: <strong>{incomeGoal.date || 'N/A'}</strong></span>
              </div>
              <div style={styles.timelineRow}>
                <TrendingUp size={16} style={{ color: 'var(--success)' }} />
                <span>
                  {daysRemaining > 0 
                    ? `Time Left: ${daysRemaining} days` 
                    : daysRemaining === 0 ? 'Goal target date is today!' : 'Goal target date has passed'}
                </span>
              </div>
            </div>
            
            {incomeGap > 0 ? (
              <div style={styles.gapBox}>
                <span>Income gap to fill: <strong>${incomeGap.toLocaleString()} / month</strong></span>
              </div>
            ) : (
              <div style={styles.successBox}>
                <CheckCircle2 size={16} style={{ marginRight: 6 }} />
                <span>Goal achieved! You are exceeding your target income.</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Side: NVIDIA Strategic Plan */}
        <div className="glass-panel" style={styles.planCard}>
          <div style={styles.planHeader}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Sparkles size={18} style={{ color: 'var(--accent)' }} />
              <h3 style={styles.planTitle}>Strategic Action Steps</h3>
            </div>
            {apiKey && !isLoading && (
              <button onClick={handleRegenerate} style={styles.refreshBtn} title="Regenerate Plan">
                <RefreshCw size={14} />
              </button>
            )}
          </div>

          <div style={styles.planContent}>
            {isLoading ? (
              <div style={styles.loadingContainer}>
                <RefreshCw size={36} className="spin-icon" style={{ color: 'var(--primary)', marginBottom: '16px' }} />
                <p style={{ color: 'var(--text-secondary)' }}>Generating strategic accelerator roadmap...</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', opacity: 0.7, marginTop: '4px' }}>
                  Structuring milestones and career growth paths
                </p>
              </div>
            ) : (
              <div style={styles.planBody}>
                {incomeGoal.plan ? (
                  <>
                    <p style={styles.planTip}>
                      💡 Tapping an action item marks it as complete. Keep tracking your milestones!
                    </p>
                    {parsePlanMarkdown(incomeGoal.plan)}
                  </>
                ) : (
                  <div style={{ textAlign: 'center', padding: '40px 10px', color: 'var(--text-secondary)' }}>
                    No goal plan generated yet. Fill in target values and save on the Settings tab, and NVIDIA will generate a custom roadmap.
                  </div>
                )}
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
  leftCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  goalCard: {
    padding: '24px',
    background: 'var(--gradient-card)',
  },
  goalTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '24px',
  },
  goalCardTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
  },
  goalCardSubtitle: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
  },
  goalMetrics: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '15px',
    marginBottom: '20px',
  },
  metricItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    padding: '12px',
    borderRadius: '10px',
    background: 'rgba(0, 0, 0, 0.15)',
    border: '1px solid var(--glass-border)',
  },
  metricVal: {
    fontSize: '1.25rem',
    fontWeight: '800',
    fontFamily: 'Outfit, sans-serif',
  },
  metricLbl: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    fontWeight: '500',
  },
  progressContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginBottom: '20px',
  },
  progressLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.85rem',
    fontWeight: '600',
    color: 'var(--text-secondary)',
  },
  progressBarBg: {
    width: '100%',
    height: '10px',
    background: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '5px',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: '5px',
    transition: 'width 0.4s ease-out',
  },
  timelineBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    padding: '12px 0',
    borderTop: '1px solid var(--glass-border)',
    fontSize: '0.85rem',
  },
  timelineRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    color: 'var(--text-primary)',
  },
  gapBox: {
    marginTop: '15px',
    padding: '12px',
    borderRadius: '10px',
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    color: '#f87171',
    fontSize: '0.85rem',
    textAlign: 'center',
  },
  successBox: {
    marginTop: '15px',
    padding: '12px',
    borderRadius: '10px',
    background: 'rgba(16, 185, 129, 0.1)',
    border: '1px solid rgba(16, 185, 129, 0.2)',
    color: '#34d399',
    fontSize: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planCard: {
    padding: '24px',
    background: 'var(--gradient-card)',
    minHeight: '400px',
  },
  planHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    borderBottom: '1px solid var(--glass-border)',
    paddingBottom: '12px',
  },
  planTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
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
  planContent: {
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
  planBody: {
    display: 'flex',
    flexDirection: 'column',
  },
  planTip: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    marginBottom: '15px',
    fontStyle: 'italic',
  },
  checkRow: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '14px 16px',
    marginBottom: '10px',
    borderRadius: '12px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    border: '1px solid var(--glass-border)',
  },
  checkbox: {
    width: '20px',
    height: '20px',
    borderRadius: '6px',
    border: '1.5px solid',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: '2px',
    transition: 'all 0.2s ease',
  },
  checkMark: {
    color: 'white',
    fontSize: '0.75rem',
    fontWeight: '700',
  },
  checkText: {
    fontSize: '0.875rem',
    lineHeight: '1.4',
    userSelect: 'none',
  },
  mdH1: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginTop: '24px',
    marginBottom: '12px',
    borderLeft: '3px solid var(--primary)',
    paddingLeft: '10px',
  },
  mdH2: {
    fontSize: '1.05rem',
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
    fontSize: '0.875rem',
    color: 'var(--text-secondary)',
  }
};
