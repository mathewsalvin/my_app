import React, { useState, useContext, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { Fingerprint, Lock, Mail, Terminal, ArrowRight, ShieldCheck, User, DollarSign, Activity, Cpu } from 'lucide-react';

export default function Login() {
  const { loginUser, registerUser } = useContext(AppContext);
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [salary, setSalary] = useState('5000');
  const [email, setEmail] = useState('alvin.mathews@nvidia.com');
  const [password, setPassword] = useState('password');
  const [isScanning, setIsScanning] = useState(false);
  const [scanStatus, setScanStatus] = useState('');
  const [error, setError] = useState('');
  const [loginType, setLoginType] = useState('biometric');

  // OAuth Mock Modal states
  const [showOAuthModal, setShowOAuthModal] = useState(false);
  const [oauthProvider, setOauthProvider] = useState(''); // 'Google' | 'Apple'
  const [oauthEmail, setOauthEmail] = useState('');
  const [oauthPassword, setOauthPassword] = useState('');

  // Step 2 suggested budgets onboarding state
  const [signUpStep, setSignUpStep] = useState(1);
  const [rent, setRent] = useState(1500);
  const [groceries, setGroceries] = useState(400);
  const [utilities, setUtilities] = useState(200);
  const [dining, setDining] = useState(200);
  const [transport, setTransport] = useState(150);

  const handleNextStep = (e) => {
    e.preventDefault();
    setError('');
    if (!name || !email || !password || !salary) {
      setError('Please fill in all fields.');
      return;
    }
    setRent(Math.round(salary * 0.3));
    setGroceries(Math.round(salary * 0.1));
    setUtilities(Math.round(salary * 0.05));
    setDining(Math.round(salary * 0.05));
    setTransport(Math.round(salary * 0.05));
    setSignUpStep(2);
  };

  const handleFinalizeRegister = (e) => {
    e.preventDefault();
    setError('');
    const success = registerUser(name, email, salary, password, {
      rent,
      groceries,
      utilities,
      dining,
      transport
    });
    if (!success) {
      setError('An account with this email address already exists.');
      setSignUpStep(1);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (isRegistering) {
      if (signUpStep === 1) {
        handleNextStep(e);
      } else {
        handleFinalizeRegister(e);
      }
    } else {
      if (!email || !password) {
        setError('Please fill in all fields.');
        return;
      }
      const success = loginUser(email, password);
      if (!success) {
        setError('Invalid email address or password.');
      }
    }
  };

  const handleBiometric = () => {
    setIsScanning(true);
    setLoginType('biometric');
    setError('');
    setScanStatus('Initializing scan HUD...');
    
    setTimeout(() => {
      setScanStatus('Reading holographic patterns...');
    }, 600);

    setTimeout(() => {
      setScanStatus('Quantum verification complete.');
    }, 1200);

    setTimeout(() => {
      const success = loginUser();
      setIsScanning(false);
      if (!success) {
        setError('Failed to authenticate biometric profile.');
      }
    }, 1800);
  };

  const triggerOAuth = (provider) => {
    setOauthProvider(provider);
    setOauthEmail('');
    setOauthPassword('');
    setShowOAuthModal(true);
  };

  const submitOAuth = () => {
    if (!oauthEmail || !oauthPassword) {
      setError('Please enter both email and password.');
      setShowOAuthModal(false);
      return;
    }

    const emailLower = oauthEmail.toLowerCase().trim();
    const isGoogle = oauthProvider === 'Google' && (emailLower.endsWith('@gmail.com') || emailLower.endsWith('@google.com'));
    const isApple = oauthProvider === 'Apple' && (emailLower.endsWith('@icloud.com') || emailLower.endsWith('@apple.com') || emailLower.endsWith('@me.com'));

    if (!isGoogle && !isApple) {
      setError(`Invalid email. Please enter a valid ${oauthProvider === 'Google' ? 'Gmail' : 'Apple ID'} address.`);
      setShowOAuthModal(false);
      return;
    }

    // Launch scan sequence with the custom oauth credentials
    setShowOAuthModal(false);
    setIsScanning(true);
    setLoginType(oauthProvider.toLowerCase());
    setError('');
    setScanStatus(`Initializing ${oauthProvider} Auth HUD...`);

    setTimeout(() => {
      setScanStatus('Exchanging secure quantum tokens...');
    }, 600);

    setTimeout(() => {
      setScanStatus('Signature verified.');
    }, 1200);

    setTimeout(() => {
      const success = loginUser(oauthEmail, oauthPassword);
      setIsScanning(false);
      if (!success) {
        setError(`Failed to authenticate ${oauthProvider} profile. Please check credentials.`);
      }
    }, 1800);
  };

  // Inject responsive grid stylesheet and keyframes on mount
  useEffect(() => {
    const style = document.createElement('style');
    style.id = 'login-custom-styles';
    style.innerHTML = `
      @keyframes orbitBg1 {
        0% { transform: translate(0, 0) scale(1); }
        33% { transform: translate(80px, -100px) scale(1.3); }
        66% { transform: translate(-50px, 60px) scale(0.85); }
        100% { transform: translate(0, 0) scale(1); }
      }
      @keyframes orbitBg2 {
        0% { transform: translate(0, 0) scale(1); }
        33% { transform: translate(-100px, 80px) scale(0.8); }
        66% { transform: translate(60px, -70px) scale(1.2); }
        100% { transform: translate(0, 0) scale(1); }
      }
      @keyframes orbitBg3 {
        0% { transform: translate(0, 0) scale(1.1); }
        50% { transform: translate(70px, 70px) scale(0.9); }
        100% { transform: translate(0, 0) scale(1.1); }
      }
      @keyframes rotateCW {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
      @keyframes rotateCCW {
        from { transform: rotate(0deg); }
        to { transform: rotate(-360deg); }
      }
      @keyframes drawPath {
        from { stroke-dasharray: 1000; stroke-dashoffset: 1000; }
        to { stroke-dasharray: 1000; stroke-dashoffset: 0; }
      }
      @keyframes laserScan {
        0% { top: 0%; opacity: 0; }
        10% { opacity: 1; }
        90% { opacity: 1; }
        100% { top: 100%; opacity: 0; }
      }

      .login-grid-wrapper {
        display: grid;
        grid-template-columns: 1fr;
        width: 100%;
        max-width: 960px;
        gap: 30px;
        z-index: 10;
        margin: auto;
        align-items: stretch;
      }

      @media (min-width: 768px) {
        .login-grid-wrapper {
          grid-template-columns: 1.1fr 1fr;
        }
        .desktop-showcase {
          display: flex !important;
        }
      }

      .desktop-showcase {
        display: none;
        flex-direction: column;
        justify-content: space-between;
        padding: 40px;
        background: linear-gradient(135deg, rgba(20, 20, 36, 0.45) 0%, rgba(11, 11, 18, 0.3) 100%);
        border: 1px solid rgba(0, 240, 255, 0.15);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4);
        position: relative;
        overflow: hidden;
        border-radius: 24px;
      }

      .showcase-glow-text {
        text-shadow: 0 0 15px rgba(0, 240, 255, 0.7);
        color: var(--primary);
        font-weight: 800;
      }

      .green-neon {
        color: var(--success) !important;
        text-shadow: 0 0 10px rgba(57, 255, 20, 0.4);
      }

      .accent-neon {
        color: var(--accent) !important;
        text-shadow: 0 0 10px rgba(255, 0, 127, 0.4);
      }

      .form-control-glow {
        border: 1px solid var(--glass-border) !important;
        background: rgba(255, 255, 255, 0.02) !important;
        transition: all 0.3s ease !important;
      }

      .form-control-glow:focus {
        border-color: var(--primary) !important;
        box-shadow: 0 0 15px rgba(0, 240, 255, 0.25) !important;
        background: rgba(255, 255, 255, 0.05) !important;
      }

      .social-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 12px;
        margin-top: 15px;
      }

      .social-btn {
        display: flex !important;
        align-items: center !important;
        justify-content: center !important;
        padding: 10px !important;
        background: rgba(255, 255, 255, 0.02) !important;
        border: 1px solid var(--glass-border) !important;
        border-radius: 12px !important;
        color: var(--text-secondary) !important;
        font-weight: 600 !important;
        font-size: 0.85rem !important;
        cursor: pointer !important;
        transition: all 0.3s ease !important;
      }

      .social-btn:hover {
        border-color: var(--primary) !important;
        color: var(--text-primary) !important;
        box-shadow: 0 0 10px rgba(0, 240, 255, 0.2) !important;
        background: rgba(255, 255, 255, 0.05) !important;
      }

      .oauth-modal-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: rgba(3, 3, 5, 0.85);
        backdrop-filter: blur(12px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        animation: fadeIn 0.3s ease;
      }
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      .oauth-modal {
        background: linear-gradient(135deg, rgba(20, 20, 36, 0.9) 0%, rgba(11, 11, 18, 0.95) 100%);
        border: 1px solid var(--glass-border);
        box-shadow: 0 0 30px rgba(0, 240, 255, 0.2);
        border-radius: 24px;
        padding: 35px 30px;
        width: 100%;
        max-width: 420px;
        z-index: 1001;
        animation: scaleUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      @keyframes scaleUp {
        from { transform: scale(0.9); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.getElementById('login-custom-styles')?.remove();
    };
  }, []);

  return (
    <div style={styles.container}>
      {/* Animated background blobs for maximum visual aesthetics */}
      <div style={{ ...styles.blob, ...styles.blob1, animation: 'orbitBg1 25s infinite ease-in-out' }} />
      <div style={{ ...styles.blob, ...styles.blob2, animation: 'orbitBg2 30s infinite ease-in-out' }} />
      <div style={{ ...styles.blob, ...styles.blob3, animation: 'orbitBg3 28s infinite ease-in-out' }} />

      <div className="login-grid-wrapper">
        {/* Left Column: Cyber Showcase HUD */}
        <div className="desktop-showcase">
          <div style={styles.showcaseHeader}>
            <div style={styles.showcaseBadge}>
              <Cpu size={14} style={{ marginRight: 6, color: 'var(--primary)' }} />
              <span>NVIDIA NIM ACCELERATED</span>
            </div>
            <div style={styles.pulseIndicator}>
              <div style={styles.pulseRing} />
              <div style={styles.pulseDot} />
            </div>
          </div>

          <div style={styles.showcaseMiddle}>
            <h2 style={styles.showcaseTitle}>
              Quantum <span className="showcase-glow-text">Finance</span> Ledger
            </h2>
            <p style={styles.showcaseDesc}>
              Welcome to the digital grid. Access your localized, highly encrypted asset environment driven by state-of-the-art inference speed.
            </p>

            {/* Micro Dashboard Graphics HUD */}
            <div style={styles.hudGraphic}>
              <div style={styles.hudRow}>
                <div style={styles.hudLabel}><Activity size={14} style={{ marginRight: 6 }} /> Active Model</div>
                <div style={styles.hudVal}>Llama-3.3-70b</div>
              </div>
              <div style={styles.hudRow}>
                <div style={styles.hudLabel}>Response Speed</div>
                <div style={styles.hudVal} className="green-neon">381ms</div>
              </div>
              <div style={styles.hudRow}>
                <div style={styles.hudLabel}>Storage Encryption</div>
                <div style={styles.hudVal}>AES-256 Client-Side</div>
              </div>

              <div style={styles.graphContainer}>
                {/* Simulated grid lines */}
                <div style={{ ...styles.gridLine, top: '25%' }} />
                <div style={{ ...styles.gridLine, top: '50%' }} />
                <div style={{ ...styles.gridLine, top: '75%' }} />
                
                <svg viewBox="0 0 300 90" style={styles.svgPath}>
                  <path
                    d="M0,75 Q30,40 60,65 T120,30 T180,45 T240,15 T300,10"
                    fill="none"
                    stroke="url(#svgGlow)"
                    strokeWidth="3"
                    style={{ strokeDasharray: 1000, strokeDashoffset: 0, animation: 'drawPath 3s ease-out' }}
                  />
                  <defs>
                    <linearGradient id="svgGlow" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="var(--primary)" />
                      <stop offset="100%" stopColor="var(--accent)" />
                    </linearGradient>
                  </defs>
                  <circle cx="240" cy="15" r="4" fill="var(--accent)" />
                  <circle cx="300" cy="10" r="4" fill="var(--primary)" />
                </svg>
                <div style={styles.graphLabels}>
                  <span>SAVINGS VELOCITY: STRONG</span>
                  <span className="accent-neon">FLOW RATIO: +14.8%</span>
                </div>
              </div>
            </div>
          </div>

          <div style={styles.showcaseFooter}>
            <span>LOCAL SECURED INSTANCE</span>
            <span>SYSTEM v4.2.0</span>
          </div>
        </div>

        {/* Right Column: Active Interactive Login Card */}
        <div className="glass-panel" style={styles.card}>
          <div style={styles.header}>
            <div className="header-logo" style={styles.logo}>
              <Terminal size={24} />
            </div>
            <h1 style={styles.title}>ANTIGRAVITY</h1>
            <p style={styles.subtitle}>AI Personal Wealth Concierge</p>
          </div>

          {error && <div style={styles.error}>{error}</div>}

          {!isScanning ? (
            <form onSubmit={handleSubmit} style={styles.form}>
              {isRegistering && signUpStep === 2 ? (
                <>
                  <h3 style={styles.stepTitle}>Customize Suggested Expenses</h3>
                  <p style={styles.stepDesc}>
                    Core spending categories are pre-filled below. Slide each to specify your actual budget, or leave at $0.
                  </p>

                  {/* Slider 1: Rent */}
                  <div className="form-group" style={styles.onboardGroup}>
                    <div style={styles.onboardLabelRow}>
                      <span style={styles.label}>Rent / Mortgage</span>
                      <strong style={styles.onboardValue}>${rent.toLocaleString()}</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={Math.round(salary * 0.7)}
                      step="50"
                      value={rent}
                      onChange={(e) => setRent(Number(e.target.value))}
                      style={styles.rangeInput}
                    />
                  </div>

                  {/* Slider 2: Groceries */}
                  <div className="form-group" style={styles.onboardGroup}>
                    <div style={styles.onboardLabelRow}>
                      <span style={styles.label}>Groceries</span>
                      <strong style={styles.onboardValue}>${groceries.toLocaleString()}</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={Math.round(salary * 0.3)}
                      step="25"
                      value={groceries}
                      onChange={(e) => setGroceries(Number(e.target.value))}
                      style={styles.rangeInput}
                    />
                  </div>

                  {/* Slider 3: Utilities */}
                  <div className="form-group" style={styles.onboardGroup}>
                    <div style={styles.onboardLabelRow}>
                      <span style={styles.label}>Utilities & Internet</span>
                      <strong style={styles.onboardValue}>${utilities.toLocaleString()}</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={Math.round(salary * 0.2)}
                      step="10"
                      value={utilities}
                      onChange={(e) => setUtilities(Number(e.target.value))}
                      style={styles.rangeInput}
                    />
                  </div>

                  {/* Slider 4: Dining Out */}
                  <div className="form-group" style={styles.onboardGroup}>
                    <div style={styles.onboardLabelRow}>
                      <span style={styles.label}>Dining Out / Cafe</span>
                      <strong style={styles.onboardValue}>${dining.toLocaleString()}</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={Math.round(salary * 0.2)}
                      step="10"
                      value={dining}
                      onChange={(e) => setDining(Number(e.target.value))}
                      style={styles.rangeInput}
                    />
                  </div>

                  {/* Slider 5: Transport */}
                  <div className="form-group" style={styles.onboardGroup}>
                    <div style={styles.onboardLabelRow}>
                      <span style={styles.label}>Transit & Gas</span>
                      <strong style={styles.onboardValue}>${transport.toLocaleString()}</strong>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max={Math.round(salary * 0.2)}
                      step="10"
                      value={transport}
                      onChange={(e) => setTransport(Number(e.target.value))}
                      style={styles.rangeInput}
                    />
                  </div>

                  {/* Dynamic Net Savings Calculator Card */}
                  <div className="glass-panel" style={styles.summaryBox}>
                    <div style={styles.summaryRow}>
                      <span>Monthly Salary:</span>
                      <span>${Number(salary).toLocaleString()}</span>
                    </div>
                    <div style={styles.summaryRow}>
                      <span>Allocated Outflows:</span>
                      <span>-${(rent + groceries + utilities + dining + transport).toLocaleString()}</span>
                    </div>
                    <div style={{
                      ...styles.summaryRow,
                      borderTop: '1px solid var(--glass-border)',
                      paddingTop: '8px',
                      marginTop: '8px',
                      fontWeight: '700',
                    }}>
                      <span>Estimated Savings:</span>
                      <span style={{
                        color: (salary - (rent + groceries + utilities + dining + transport)) >= 0 ? 'var(--success)' : 'var(--danger)'
                      }}>
                        ${(salary - (rent + groceries + utilities + dining + transport)).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '10px', marginTop: '20px' }}>
                    <button
                      type="button"
                      onClick={() => setSignUpStep(1)}
                      className="btn btn-secondary"
                      style={{ width: '100%', padding: '12px 10px' }}
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="btn btn-accent"
                      style={{ width: '100%', padding: '12px 10px' }}
                    >
                      Register Account
                    </button>
                  </div>
                </>
              ) : (
                <>
                  {isRegistering && (
                    <div className="form-group">
                      <label style={styles.label}>Full Name</label>
                      <div style={styles.inputContainer}>
                        <User size={18} style={styles.inputIcon} />
                        <input
                          type="text"
                          className="form-control form-control-glow"
                          style={styles.input}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name..."
                          required={isRegistering}
                        />
                      </div>
                    </div>
                  )}

                  <div className="form-group">
                    <label style={styles.label}>Email Address</label>
                    <div style={styles.inputContainer}>
                      <Mail size={18} style={styles.inputIcon} />
                      <input
                        type="email"
                        className="form-control form-control-glow"
                        style={styles.input}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Your email..."
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label style={styles.label}>Password</label>
                    <div style={styles.inputContainer}>
                      <Lock size={18} style={styles.inputIcon} />
                      <input
                        type="password"
                        className="form-control form-control-glow"
                        style={styles.input}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Your password..."
                        required
                      />
                    </div>
                  </div>

                  {isRegistering && (
                    <div className="form-group" style={{ marginBottom: '20px' }}>
                      <label style={styles.label}>
                        Monthly Salary / Income: <strong style={{ color: 'var(--primary)', fontSize: '0.95rem' }}>${Number(salary).toLocaleString()}</strong>
                      </label>
                      
                      <div style={styles.sliderContainer}>
                        <input
                          type="range"
                          min="1500"
                          max="25000"
                          step="500"
                          value={salary}
                          onChange={(e) => setSalary(e.target.value)}
                          style={styles.rangeInput}
                        />
                        <div style={styles.sliderLabels}>
                          <span>$1,500</span>
                          <span>$25,000</span>
                        </div>
                      </div>

                      {/* Preset quick selection pills */}
                      <div style={styles.presetContainer}>
                        {['3000', '5000', '8000', '12000', '18000'].map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setSalary(preset)}
                            className="glass-panel"
                            style={{
                              ...styles.presetPill,
                              ...(salary === preset ? styles.activePresetPill : {})
                            }}
                          >
                            ${Number(preset).toLocaleString()}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button type="submit" className="btn btn-accent" style={styles.submitBtn}>
                    {isRegistering ? 'Next: Set Budgets' : 'Sign In'} <ArrowRight size={18} style={{ marginLeft: 6 }} />
                  </button>

                  {isRegistering ? (
                    <>
                      <p style={styles.toggleText} onClick={() => { setIsRegistering(false); setSignUpStep(1); setError(''); }}>
                        Already have an account? <strong>Sign In</strong>
                      </p>

                      <div style={styles.divider}>
                        <span style={styles.dividerText}>OR REGISTER WITH</span>
                      </div>

                      <div className="social-grid">
                        <button
                          type="button"
                          onClick={() => triggerOAuth('Google')}
                          className="social-btn"
                        >
                          <svg viewBox="0 0 24 24" width="18" height="18" style={{ marginRight: 8 }}>
                            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69a5.74 5.74 0 0 1-2.49 3.77v3.13h4.01c2.34-2.16 3.69-5.32 3.69-8.75z"/>
                            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-4.01-3.13c-1.11.75-2.53 1.19-3.92 1.19-3.02 0-5.58-2.04-6.49-4.78H1.39v3.23A11.996 11.996 0 0 0 12 24z"/>
                            <path fill="#FBBC05" d="M5.51 14.37c-.24-.7-.37-1.46-.37-2.24s.13-1.54.37-2.24V6.66H1.39A11.952 11.952 0 0 0 0 12c0 1.92.45 3.74 1.39 5.34l4.12-3.23z"/>
                            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.67 1.39 6.66l4.12 3.23c.91-2.74 3.47-4.78 6.49-4.78z"/>
                          </svg>
                          <span>Google</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerOAuth('Apple')}
                          className="social-btn"
                        >
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" style={{ marginRight: 8 }}>
                            <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C4.1 16.66 3.66 9.87 6.8 9.35c1.47-.2 2.62.62 3.4 1.04.88-.47 2.22-1.39 3.9-.96 1.7.43 2.94 1.57 3.44 3.06-3.42 1.83-2.87 6.36.3 7.79-.68 1.58-1.57 3.12-2.75 4.2h-.04zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.55-3.74 4.25z"/>
                          </svg>
                          <span>Apple ID</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p style={styles.toggleText} onClick={() => { setIsRegistering(true); setSignUpStep(1); setError(''); }}>
                        Don't have an account? <strong>Sign Up</strong>
                      </p>

                      <div style={styles.divider}>
                        <span style={styles.dividerText}>SECURE BIOMETRIC GATEWAY</span>
                      </div>

                      <div style={styles.biometricContainer}>
                        <button
                          type="button"
                          onClick={handleBiometric}
                          className="glass-panel"
                          style={styles.biometricBtn}
                        >
                          <Fingerprint size={28} style={styles.fingerIcon} />
                          <span style={styles.biometricLabel}>Holographic Touch ID</span>
                        </button>
                      </div>

                      <div style={styles.divider}>
                        <span style={styles.dividerText}>OR SIGN IN WITH</span>
                      </div>

                      <div className="social-grid">
                        <button
                          type="button"
                          onClick={() => triggerOAuth('Google')}
                          className="social-btn"
                        >
                          <svg viewBox="0 0 24 24" width="18" height="18" style={{ marginRight: 8 }}>
                            <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69a5.74 5.74 0 0 1-2.49 3.77v3.13h4.01c2.34-2.16 3.69-5.32 3.69-8.75z"/>
                            <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-4.01-3.13c-1.11.75-2.53 1.19-3.92 1.19-3.02 0-5.58-2.04-6.49-4.78H1.39v3.23A11.996 11.996 0 0 0 12 24z"/>
                            <path fill="#FBBC05" d="M5.51 14.37c-.24-.7-.37-1.46-.37-2.24s.13-1.54.37-2.24V6.66H1.39A11.952 11.952 0 0 0 0 12c0 1.92.45 3.74 1.39 5.34l4.12-3.23z"/>
                            <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.67 1.39 6.66l4.12 3.23c.91-2.74 3.47-4.78 6.49-4.78z"/>
                          </svg>
                          <span>Google</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => triggerOAuth('Apple')}
                          className="social-btn"
                        >
                          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" style={{ marginRight: 8 }}>
                            <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C4.1 16.66 3.66 9.87 6.8 9.35c1.47-.2 2.62.62 3.4 1.04.88-.47 2.22-1.39 3.9-.96 1.7.43 2.94 1.57 3.44 3.06-3.42 1.83-2.87 6.36.3 7.79-.68 1.58-1.57 3.12-2.75 4.2h-.04zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.55-3.74 4.25z"/>
                          </svg>
                          <span>Apple ID</span>
                        </button>
                      </div>
                      
                      <p style={styles.demoTip}>
                        Demo Mode: Use biometric/social bypass or credentials.
                      </p>
                    </>
                  )}
                </>
              )}
            </form>
          ) : (
            <div style={styles.scannerContainer}>
              {/* Concentric Rotating Scanner Ring */}
              <div style={styles.scannerHUD}>
                <div style={{ ...styles.outerRing, animation: 'rotateCW 12s linear infinite' }} />
                <div style={{ ...styles.innerRing, animation: 'rotateCCW 8s linear infinite' }} />
                <div style={styles.scannerFrame}>
                  <div style={{ ...styles.fingerprintPulse, animation: 'pulseGlow 1.5s infinite' }}>
                    {loginType === 'biometric' ? (
                      <Fingerprint size={52} style={styles.scanningIcon} />
                    ) : loginType === 'google' ? (
                      <svg viewBox="0 0 24 24" width="48" height="48" style={{ filter: 'drop-shadow(0 0 8px rgba(0, 240, 255, 0.4))' }}>
                        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v3.92h6.69a5.74 5.74 0 0 1-2.49 3.77v3.13h4.01c2.34-2.16 3.69-5.32 3.69-8.75z"/>
                        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-4.01-3.13c-1.11.75-2.53 1.19-3.92 1.19-3.02 0-5.58-2.04-6.49-4.78H1.39v3.23A11.996 11.996 0 0 0 12 24z"/>
                        <path fill="#FBBC05" d="M5.51 14.37c-.24-.7-.37-1.46-.37-2.24s.13-1.54.37-2.24V6.66H1.39A11.952 11.952 0 0 0 0 12c0 1.92.45 3.74 1.39 5.34l4.12-3.23z"/>
                        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.67 1.39 6.66l4.12 3.23c.91-2.74 3.47-4.78 6.49-4.78z"/>
                      </svg>
                    ) : (
                      <svg viewBox="0 0 24 24" width="48" height="48" fill="var(--text-primary)" style={{ filter: 'drop-shadow(0 0 8px rgba(255, 0, 127, 0.4))' }}>
                        <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C4.1 16.66 3.66 9.87 6.8 9.35c1.47-.2 2.62.62 3.4 1.04.88-.47 2.22-1.39 3.9-.96 1.7.43 2.94 1.57 3.44 3.06-3.42 1.83-2.87 6.36.3 7.79-.68 1.58-1.57 3.12-2.75 4.2h-.04zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.55-3.74 4.25z"/>
                      </svg>
                    )}
                  </div>
                  <div style={{ ...styles.scanLine, animation: 'laserScan 1.8s ease-in-out infinite' }} />
                </div>
              </div>
              <p style={styles.scanStatus}>{scanStatus}</p>

              {/* Holographic Stats HUD */}
              <div style={styles.scanSpecs}>
                <div style={styles.specRow}>
                  <span>ENCRYPTION</span>
                  <span style={{ color: 'var(--primary)' }}>SHA-512 SECURE</span>
                </div>
                <div style={styles.specRow}>
                  <span>GRID SYNC</span>
                  <span>99.98% RESOLVED</span>
                </div>
              </div>

              <div style={styles.shieldCheckContainer}>
                <ShieldCheck size={18} style={{ marginRight: 6, color: 'var(--success)' }} />
                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Secured by Knox Quantum Grid</span>
              </div>
            </div>
          )}
        </div>
      </div>
      {showOAuthModal && (
        <div className="oauth-modal-overlay">
          <div className="oauth-modal">
            <h3 style={{ ...styles.stepTitle, marginBottom: '10px' }}>
              Sign in with {oauthProvider}
            </h3>
            <p style={{ ...styles.stepDesc, marginBottom: '20px' }}>
              Enter your {oauthProvider} credentials to authorize Antigravity.
            </p>

            <div className="form-group" style={{ marginBottom: '15px' }}>
              <label style={styles.label}>Email Address / Apple ID</label>
              <input
                type="email"
                className="form-control form-control-glow"
                value={oauthEmail}
                onChange={(e) => setOauthEmail(e.target.value)}
                placeholder={oauthProvider === 'Google' ? 'example@gmail.com' : 'example@icloud.com'}
                style={{ width: '100%', padding: '10px 14px' }}
                required
              />
            </div>

            <div className="form-group" style={{ marginBottom: '25px' }}>
              <label style={styles.label}>Password</label>
              <input
                type="password"
                className="form-control form-control-glow"
                value={oauthPassword}
                onChange={(e) => setOauthPassword(e.target.value)}
                placeholder="Enter password..."
                style={{ width: '100%', padding: '10px 14px' }}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '12px' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowOAuthModal(false)}
                style={{ padding: '10px' }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-accent"
                onClick={submitOAuth}
                style={{ padding: '10px' }}
              >
                Authorize & Scan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    width: '100vw',
    padding: '20px',
    position: 'relative',
    overflow: 'hidden',
  },
  blob: {
    position: 'absolute',
    borderRadius: '50%',
    filter: 'blur(100px)',
    opacity: 0.12,
    zIndex: 0,
  },
  blob1: {
    width: '400px',
    height: '400px',
    background: 'var(--primary)',
    top: '-5%',
    left: '10%',
  },
  blob2: {
    width: '500px',
    height: '500px',
    background: 'var(--accent)',
    bottom: '-10%',
    right: '5%',
  },
  blob3: {
    width: '350px',
    height: '350px',
    background: 'var(--success)',
    top: '40%',
    left: '50%',
  },
  card: {
    width: '100%',
    padding: '40px 30px',
    boxShadow: '0 20px 50px rgba(0, 0, 0, 0.5)',
    textAlign: 'center',
    borderRadius: '24px',
  },
  header: {
    marginBottom: '30px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  logo: {
    width: '50px',
    height: '50px',
    borderRadius: '12px',
    marginBottom: '15px',
    background: 'var(--gradient-accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: '1.8rem',
    fontWeight: '800',
    letterSpacing: '0.1rem',
    background: 'var(--gradient-accent)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  subtitle: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    marginTop: '4px',
    fontWeight: '500',
  },
  error: {
    background: 'rgba(239, 68, 68, 0.15)',
    border: '1px solid rgba(239, 68, 68, 0.3)',
    color: '#f87171',
    padding: '10px 15px',
    borderRadius: '8px',
    fontSize: '0.85rem',
    marginBottom: '20px',
    textAlign: 'left',
  },
  form: {
    textAlign: 'left',
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    fontWeight: '500',
    marginBottom: '6px',
  },
  inputContainer: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  inputIcon: {
    position: 'absolute',
    left: '14px',
    color: 'var(--text-secondary)',
    opacity: 0.7,
  },
  input: {
    paddingLeft: '44px',
    width: '100%',
  },
  submitBtn: {
    width: '100%',
    marginTop: '15px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '12px',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    margin: '25px 0',
  },
  dividerText: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    fontWeight: '600',
    letterSpacing: '0.05em',
    padding: '0 10px',
    margin: '0 auto',
    opacity: 0.6,
  },
  biometricContainer: {
    display: 'flex',
    justifyContent: 'center',
  },
  biometricBtn: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px',
    padding: '16px',
    background: 'rgba(255, 255, 255, 0.02)',
    cursor: 'pointer',
    width: '100%',
    border: '1px solid var(--glass-border)',
    borderRadius: '16px',
    transition: 'all 0.3s ease',
  },
  fingerIcon: {
    color: 'var(--primary)',
    filter: 'drop-shadow(0 0 8px rgba(var(--primary-rgb), 0.5))',
  },
  biometricLabel: {
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    letterSpacing: '0.05em',
  },
  demoTip: {
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    textAlign: 'center',
    marginTop: '20px',
    opacity: 0.7,
  },
  toggleText: {
    fontSize: '0.85rem',
    color: 'var(--text-secondary)',
    textAlign: 'center',
    marginTop: '18px',
    cursor: 'pointer',
    opacity: 0.8,
  },
  scannerContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '10px 0',
  },
  scannerHUD: {
    position: 'relative',
    width: '170px',
    height: '170px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  outerRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    border: '2px dashed rgba(var(--primary-rgb), 0.25)',
  },
  innerRing: {
    position: 'absolute',
    width: '80%',
    height: '80%',
    borderRadius: '50%',
    border: '1.5px dashed rgba(var(--accent-rgb), 0.3)',
  },
  scannerFrame: {
    position: 'relative',
    width: '110px',
    height: '110px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid var(--glass-border)',
    borderRadius: '50%',
    overflow: 'hidden',
  },
  fingerprintPulse: {
    padding: '16px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanningIcon: {
    color: 'var(--primary)',
    filter: 'drop-shadow(0 0 10px rgba(var(--primary-rgb), 0.6))',
  },
  scanLine: {
    position: 'absolute',
    width: '100%',
    height: '4px',
    background: 'var(--success)',
    boxShadow: '0 0 12px var(--success)',
    left: 0,
    top: 0,
  },
  scanStatus: {
    fontSize: '0.95rem',
    fontWeight: '600',
    color: 'var(--text-primary)',
    marginTop: '10px',
    height: '24px',
    letterSpacing: '0.05em',
  },
  scanSpecs: {
    width: '100%',
    background: 'rgba(0, 0, 0, 0.2)',
    border: '1px solid var(--glass-border)',
    borderRadius: '12px',
    padding: '12px 16px',
    marginTop: '10px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  specRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    fontWeight: '600',
    color: 'var(--text-secondary)',
  },
  shieldCheckContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: '25px',
  },
  sliderContainer: {
    marginTop: '10px',
    marginBottom: '10px',
  },
  rangeInput: {
    width: '100%',
    height: '6px',
    borderRadius: '3px',
    background: 'rgba(255, 255, 255, 0.08)',
    outline: 'none',
    cursor: 'pointer',
    accentColor: 'var(--primary)',
  },
  sliderLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.75rem',
    color: 'var(--text-secondary)',
    marginTop: '4px',
  },
  presetContainer: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
    marginTop: '12px',
  },
  presetPill: {
    padding: '6px 12px',
    fontSize: '0.75rem',
    borderRadius: '16px',
    border: '1px solid var(--glass-border)',
    background: 'rgba(255, 255, 255, 0.02)',
    color: 'var(--text-secondary)',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  activePresetPill: {
    background: 'var(--gradient-accent)',
    color: '#fff',
    borderColor: 'var(--accent)',
    boxShadow: '0 0 12px rgba(255, 0, 127, 0.4)',
  },
  stepTitle: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginBottom: '6px',
    textAlign: 'center',
  },
  stepDesc: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.4',
    marginBottom: '15px',
    textAlign: 'center',
  },
  onboardGroup: {
    marginBottom: '14px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  onboardLabelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  onboardValue: {
    fontSize: '0.85rem',
    color: 'var(--primary)',
    fontWeight: '700',
  },
  summaryBox: {
    padding: '12px 16px',
    background: 'rgba(255, 255, 255, 0.01)',
    marginTop: '15px',
    borderRadius: '12px',
    border: '1px solid var(--glass-border)',
  },
  summaryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    marginBottom: '4px',
  },

  // Left column visual HUD panel styles
  showcaseHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  showcaseBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '6px 12px',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid var(--glass-border)',
    borderRadius: '12px',
    fontSize: '0.7rem',
    fontWeight: '600',
    color: 'var(--text-secondary)',
    letterSpacing: '0.05em',
  },
  pulseIndicator: {
    position: 'relative',
    width: '10px',
    height: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseDot: {
    width: '6px',
    height: '6px',
    background: 'var(--primary)',
    borderRadius: '50%',
    boxShadow: '0 0 8px var(--primary)',
  },
  pulseRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    borderRadius: '50%',
    border: '2px solid var(--primary)',
    animation: 'pulseGlow 2s infinite ease-out',
  },
  showcaseMiddle: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    margin: '30px 0',
  },
  showcaseTitle: {
    fontSize: '2.2rem',
    fontWeight: '800',
    lineHeight: '1.2',
    textAlign: 'left',
    color: 'var(--text-primary)',
  },
  showcaseDesc: {
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
    lineHeight: '1.5',
    textAlign: 'left',
  },
  hudGraphic: {
    background: 'rgba(0, 0, 0, 0.2)',
    border: '1px solid var(--glass-border)',
    borderRadius: '16px',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '10px',
  },
  hudRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8rem',
    fontWeight: '600',
    color: 'var(--text-secondary)',
  },
  hudLabel: {
    display: 'flex',
    alignItems: 'center',
  },
  hudVal: {
    color: 'var(--text-primary)',
  },
  graphContainer: {
    position: 'relative',
    height: '110px',
    border: '1px solid rgba(255, 255, 255, 0.03)',
    borderRadius: '12px',
    background: 'rgba(255, 255, 255, 0.01)',
    overflow: 'hidden',
    marginTop: '10px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    padding: '10px',
  },
  gridLine: {
    position: 'absolute',
    left: 0,
    width: '100%',
    height: '1px',
    background: 'rgba(255, 255, 255, 0.03)',
  },
  svgPath: {
    width: '100%',
    height: '100%',
    position: 'absolute',
    top: 0,
    left: 0,
    zIndex: 2,
  },
  graphLabels: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.65rem',
    fontWeight: '700',
    color: 'var(--text-secondary)',
    zIndex: 3,
    marginTop: 'auto',
  },
  showcaseFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.65rem',
    fontWeight: '700',
    color: 'var(--text-secondary)',
    opacity: 0.5,
    letterSpacing: '0.05em',
  }
};
