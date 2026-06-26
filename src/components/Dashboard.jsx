import React, { useContext, useState } from 'react';
import { AppContext, CATEGORY_META } from '../context/AppContext';
import { Search, Filter, ArrowUpDown, Trash2, Calendar, Coffee, Landmark } from 'lucide-react';

export default function Dashboard() {
  const { transactions, deleteTransaction } = useContext(AppContext);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');

  // 1. Calculate General Aggregates
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);

  // 2. Prepare Data for Donut Chart (Category Breakdown)
  const expenseTransactions = transactions.filter(t => t.type === 'expense');
  const catSummary = expenseTransactions.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + t.amount;
    return acc;
  }, {});

  const donutData = Object.keys(catSummary).map(cat => ({
    label: cat,
    value: catSummary[cat],
    color: CATEGORY_META[cat]?.color || '#888'
  })).sort((a, b) => b.value - a.value);

  // Donut calculations
  const donutTotal = donutData.reduce((acc, d) => acc + d.value, 0);
  let accumulatedPercent = 0;

  // 3. Filter and Sort Ledger Data
  const filteredTx = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'all' ? true : t.type === typeFilter;
    const matchesCat = catFilter === 'all' ? true : t.category === catFilter;
    return matchesSearch && matchesType && matchesCat;
  });

  const sortedTx = [...filteredTx].sort((a, b) => {
    if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
    if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
    if (sortBy === 'amount-desc') return b.amount - a.amount;
    if (sortBy === 'amount-asc') return a.amount - b.amount;
    return 0;
  });

  // Get active categories list for the dropdown filter
  const allUsedCategories = Array.from(new Set(transactions.map(t => t.category)));

  // SVG Bar Chart Constants (comparison bar)
  const barMax = Math.max(totalIncome, totalExpense, 100);
  const incomeHeight = (totalIncome / barMax) * 140;
  const expenseHeight = (totalExpense / barMax) * 140;

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>Financial Analytics</h2>
      <p style={styles.subtitle}>Audit summaries, distributions, and logs ledger</p>

      {/* --- CHARTS GRID --- */}
      <div style={styles.chartsGrid}>
        {/* Chart 1: Income vs Expense SVG Bar */}
        <div className="glass-panel" style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Inflows vs Outflows</h3>
          <div style={styles.barChartContainer}>
            <svg viewBox="0 0 200 200" style={styles.svgBar}>
              {/* Grid Lines */}
              <line x1="20" y1="30" x2="180" y2="30" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              <line x1="20" y1="100" x2="180" y2="100" stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
              <line x1="20" y1="170" x2="180" y2="170" stroke="rgba(255,255,255,0.1)" strokeWidth="1.5" />
              
              {/* Income Bar (Green Gradient) */}
              <defs>
                <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#047857" />
                </linearGradient>
                <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" />
                  <stop offset="100%" stopColor="#b91c1c" />
                </linearGradient>
              </defs>

              {/* Draw Income Bar */}
              {totalIncome > 0 && (
                <rect 
                  x="50" 
                  y={170 - incomeHeight} 
                  width="36" 
                  height={incomeHeight} 
                  rx="6" 
                  fill="url(#incomeGrad)"
                  style={{ transition: 'all 0.5s ease-out' }}
                />
              )}

              {/* Draw Expense Bar */}
              {totalExpense > 0 && (
                <rect 
                  x="114" 
                  y={170 - expenseHeight} 
                  width="36" 
                  height={expenseHeight} 
                  rx="6" 
                  fill="url(#expenseGrad)"
                  style={{ transition: 'all 0.5s ease-out' }}
                />
              )}

              {/* X Axis Labels */}
              <text x="68" y="188" fill="var(--text-secondary)" fontSize="10" textAnchor="middle" fontWeight="600">IN</text>
              <text x="132" y="188" fill="var(--text-secondary)" fontSize="10" textAnchor="middle" fontWeight="600">OUT</text>
            </svg>
            
            <div style={styles.barLegends}>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendDot, backgroundColor: 'var(--success)' }} />
                <span style={styles.legendLabel}>Total Income: <strong>${totalIncome.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong></span>
              </div>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendDot, backgroundColor: 'var(--danger)' }} />
                <span style={styles.legendLabel}>Total Expense: <strong>${totalExpense.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong></span>
              </div>
            </div>
          </div>
        </div>

        {/* Chart 2: Category Donut SVG */}
        <div className="glass-panel" style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Expense Breakdown</h3>
          <div style={styles.donutContainer}>
            {donutTotal > 0 ? (
              <>
                <svg viewBox="0 0 120 120" style={styles.svgDonut}>
                  {donutData.map((d, index) => {
                    const percentage = (d.value / donutTotal) * 100;
                    const strokeDash = 314.159; // Circumference for r=50 (2 * pi * 50 = 314.159)
                    const dashArray = `${(percentage / 100) * strokeDash} ${strokeDash}`;
                    const dashOffset = 314.159 - ((accumulatedPercent / 100) * strokeDash) + 78.539; // offset by 25% (78.539) to start at top
                    accumulatedPercent += percentage;

                    return (
                      <circle
                        key={index}
                        cx="60"
                        cy="60"
                        r="50"
                        fill="transparent"
                        stroke={d.color}
                        strokeWidth="11"
                        strokeDasharray={dashArray}
                        strokeDashoffset={dashOffset}
                        style={{ transformOrigin: 'center', transition: 'stroke-dasharray 0.5s ease' }}
                      />
                    );
                  })}
                  <circle cx="60" cy="60" r="38" fill="var(--bg-secondary)" />
                  <text x="60" y="58" fill="var(--text-secondary)" fontSize="8" textAnchor="middle" fontWeight="500">SPENT</text>
                  <text x="60" y="73" fill="var(--text-primary)" fontSize="11" textAnchor="middle" fontWeight="700" fontFamily="Outfit">
                    ${Math.round(donutTotal).toLocaleString()}
                  </text>
                </svg>

                <div style={styles.donutLegendList}>
                  {donutData.slice(0, 4).map((d, idx) => (
                    <div key={idx} style={styles.donutLegendRow}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ ...styles.miniDot, backgroundColor: d.color }} />
                        <span style={styles.donutLegendText}>{d.label}</span>
                      </div>
                      <span style={styles.donutLegendVal}>{Math.round((d.value / donutTotal) * 100)}%</span>
                    </div>
                  ))}
                  {donutData.length > 4 && (
                    <div style={styles.donutLegendRow}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', paddingLeft: '12px' }}>
                        + {donutData.length - 4} more categories
                      </span>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div style={styles.emptyDonut}>
                <p>No expenses logged</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* --- TRANSACTION LEDGER --- */}
      <div className="glass-panel" style={styles.ledgerCard}>
        <div style={styles.ledgerHeader}>
          <h3 style={styles.ledgerTitle}>Transaction Ledger</h3>
        </div>

        {/* Ledger filters controls */}
        <div style={styles.controlsBar}>
          <div style={styles.searchWrapper}>
            <Search size={16} style={styles.searchIcon} />
            <input 
              type="text" 
              placeholder="Search description, category..." 
              value={searchTerm} 
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          <div style={styles.filtersGroup}>
            <div style={styles.filterItem}>
              <Filter size={14} style={{ marginRight: 4, opacity: 0.6 }} />
              <select 
                value={typeFilter} 
                onChange={(e) => setTypeFilter(e.target.value)}
                style={styles.selectInput}
              >
                <option value="all">All Types</option>
                <option value="income">Inflows (+)</option>
                <option value="expense">Outflows (-)</option>
              </select>
            </div>

            <div style={styles.filterItem}>
              <select 
                value={catFilter} 
                onChange={(e) => setCatFilter(e.target.value)}
                style={styles.selectInput}
              >
                <option value="all">All Categories</option>
                {allUsedCategories.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div style={styles.filterItem}>
              <ArrowUpDown size={14} style={{ marginRight: 4, opacity: 0.6 }} />
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                style={styles.selectInput}
              >
                <option value="date-desc">Newest First</option>
                <option value="date-asc">Oldest First</option>
                <option value="amount-desc">Highest Amount</option>
                <option value="amount-asc">Lowest Amount</option>
              </select>
            </div>
          </div>
        </div>

        {/* Ledger Table (Responsive Layout) */}
        <div style={styles.tableWrapper}>
          <table style={styles.table}>
            <thead>
              <tr style={styles.thRow}>
                <th style={{ ...styles.th, width: '15%' }}>Date</th>
                <th style={{ ...styles.th, width: '35%' }}>Description</th>
                <th style={{ ...styles.th, width: '25%' }}>Category</th>
                <th style={{ ...styles.th, width: '15%', textAlign: 'right' }}>Amount</th>
                <th style={{ ...styles.th, width: '10%', textAlign: 'center' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {sortedTx.map((tx) => {
                const color = CATEGORY_META[tx.category]?.color || '#ccc';
                return (
                  <tr key={tx.id} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={styles.mobileLabel}>Date</div>
                      <span style={styles.txDateText}>{tx.date}</span>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.mobileLabel}>Description</div>
                      <strong style={styles.txDescText}>{tx.description}</strong>
                    </td>
                    <td style={styles.td}>
                      <div style={styles.mobileLabel}>Category</div>
                      <span style={{
                        ...styles.catBadge,
                        color,
                        borderColor: `${color}44`,
                        background: `${color}11`
                      }}>
                        {tx.category}
                      </span>
                    </td>
                    <td style={{ ...styles.td, textAlign: 'right' }}>
                      <div style={styles.mobileLabel}>Amount</div>
                      <span style={{
                        ...styles.txAmountVal,
                        color: tx.type === 'income' ? 'var(--success)' : 'var(--text-primary)'
                      }}>
                        {tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td style={{ ...styles.td, textAlign: 'center' }}>
                      <button 
                        className="icon-btn" 
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this transaction?')) {
                            deleteTransaction(tx.id);
                          }
                        }}
                        style={styles.deleteActionBtn}
                      >
                        <Trash2 size={16} style={{ color: 'var(--danger)' }} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {sortedTx.length === 0 && (
            <div style={styles.emptyTableState}>
              <p>No transactions match your search/filter parameters.</p>
            </div>
          )}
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
  chartsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '20px',
    marginBottom: '10px',
  },
  chartCard: {
    padding: '24px',
    background: 'var(--gradient-card)',
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  chartTitle: {
    fontSize: '1.05rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
    borderBottom: '1px solid var(--glass-border)',
    paddingBottom: '10px',
  },
  barChartContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '25px',
    flexWrap: 'wrap',
  },
  svgBar: {
    width: '160px',
    height: '160px',
  },
  barLegends: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    minWidth: '150px',
  },
  legendItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  legendDot: {
    width: '10px',
    height: '10px',
    borderRadius: '3px',
    flexShrink: 0,
  },
  legendLabel: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
  },
  donutContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '25px',
    flexWrap: 'wrap',
  },
  svgDonut: {
    width: '130px',
    height: '130px',
  },
  donutLegendList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    minWidth: '160px',
  },
  donutLegendRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.825rem',
  },
  miniDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  donutLegendText: {
    color: 'var(--text-secondary)',
  },
  donutLegendVal: {
    fontWeight: '700',
    color: 'var(--text-primary)',
  },
  emptyDonut: {
    height: '130px',
    display: 'flex',
    alignItems: 'center',
    color: 'var(--text-secondary)',
    fontSize: '0.85rem',
  },
  ledgerCard: {
    padding: '24px',
    background: 'var(--gradient-card)',
  },
  ledgerHeader: {
    marginBottom: '20px',
  },
  ledgerTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
  },
  controlsBar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '20px',
  },
  searchWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '100%',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    color: 'var(--text-secondary)',
    opacity: 0.6,
  },
  searchInput: {
    width: '100%',
    padding: '10px 10px 10px 38px',
    background: 'rgba(255, 255, 255, 0.04)',
    border: '1px solid var(--glass-border)',
    borderRadius: '10px',
    fontSize: '0.875rem',
    color: 'var(--text-primary)',
    outline: 'none',
  },
  filtersGroup: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: '8px',
  },
  filterItem: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.04)',
    border: '1px solid var(--glass-border)',
    borderRadius: '10px',
    padding: '4px 10px',
  },
  selectInput: {
    background: 'transparent',
    border: 'none',
    width: '100%',
    fontSize: '0.825rem',
    color: 'var(--text-primary)',
    outline: 'none',
    cursor: 'pointer',
    padding: '6px 0',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
  },
  thRow: {
    borderBottom: '1px solid var(--glass-border)',
  },
  th: {
    padding: '12px 16px',
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
  tr: {
    borderBottom: '1px solid rgba(255,255,255,0.03)',
    transition: 'background-color 0.2s',
  },
  td: {
    padding: '14px 16px',
    fontSize: '0.875rem',
  },
  txDateText: {
    color: 'var(--text-secondary)',
  },
  txDescText: {
    color: 'var(--text-primary)',
  },
  catBadge: {
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: '600',
    border: '1px solid',
  },
  txAmountVal: {
    fontWeight: '700',
    fontFamily: 'Outfit, sans-serif',
  },
  deleteActionBtn: {
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
  },
  emptyTableState: {
    padding: '40px',
    textAlign: 'center',
    color: 'var(--text-secondary)',
    fontSize: '0.85rem',
  },
  mobileLabel: {
    display: 'none',
  }
};

// Add CSS stylesheet overrides for responsive grid layout
if (typeof document !== 'undefined') {
  const overrides = document.createElement('style');
  overrides.innerHTML = `
    @media (min-width: 768px) {
      .app-content > div > div:first-of-type {
        grid-template-columns: repeat(2, 1fr) !important;
      }
      .controlsBar {
        flex-direction: row !important;
        align-items: center;
      }
      .searchWrapper {
        width: 35% !important;
      }
      .filtersGroup {
        width: 65% !important;
        grid-template-columns: repeat(3, 1fr) !important;
      }
    }

    /* Mobile Table adaptation */
    @media (max-width: 767px) {
      table, thead, tbody, th, td, tr { 
        display: block; 
      }
      thead tr { 
        position: absolute;
        top: -9999px;
        left: -9999px;
      }
      tr { 
        border: 1px solid var(--glass-border); 
        border-radius: 12px;
        margin-bottom: 12px;
        padding: 10px;
        background: rgba(255, 255, 255, 0.01);
      }
      td { 
        border: none;
        position: relative;
        padding: 6px 10px 6px 40% !important; 
        text-align: left !important;
      }
      td:last-child {
        text-align: right !important;
        padding: 10px 10px 0 10px !important;
        border-top: 1px solid rgba(255,255,255,0.03);
      }
      .mobileLabel {
        display: block;
        position: absolute;
        left: 10px;
        top: 6px;
        width: 35%; 
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text-secondary);
        text-transform: uppercase;
      }
    }
  `;
  document.head.appendChild(overrides);
}
