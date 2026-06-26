import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

// Dynamic list of categories with design settings
export const CATEGORY_META = {
  // Income categories
  'Salary': { color: 'var(--success)', type: 'income', icon: 'Briefcase' },
  'Freelance': { color: 'var(--success)', type: 'income', icon: 'Code' },
  'Investments': { color: 'var(--success)', type: 'income', icon: 'TrendingUp' },
  'Other Income': { color: 'var(--success)', type: 'income', icon: 'DollarSign' },
  
  // Expense categories
  'Rent / Mortgage': { color: '#f87171', type: 'expense', icon: 'Home' },
  'Groceries': { color: '#fb923c', type: 'expense', icon: 'ShoppingBag' },
  'Dining Out': { color: '#facc15', type: 'expense', icon: 'Coffee' },
  'Utilities': { color: '#60a5fa', type: 'expense', icon: 'Zap' },
  'Transport': { color: '#a78bfa', type: 'expense', icon: 'Car' },
  'Entertainment': { color: '#ec4899', type: 'expense', icon: 'Film' },
  'Shopping': { color: '#2dd4bf', type: 'expense', icon: 'Gift' },
  'Health': { color: '#fb7185', type: 'expense', icon: 'Heart' },
  'Other Expense': { color: '#94a3b8', type: 'expense', icon: 'MoreHorizontal' }
};

export const AppProvider = ({ children }) => {
  const DEFAULT_API_KEY = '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';

  // 1. Core Config & Security States
  const [apiKey, _setApiKey] = useState(() => {
    return localStorage.getItem('nvidia_api_key') || 
           import.meta.env.VITE_NVIDIA_API_KEY || 
           DEFAULT_API_KEY;
  });

  const setApiKey = (newKey) => {
    const keyToSet = newKey?.trim() || import.meta.env.VITE_NVIDIA_API_KEY || DEFAULT_API_KEY;
    _setApiKey(keyToSet);
  };

  const [currentTheme, setCurrentTheme] = useState(() => {
    return localStorage.getItem('app_theme') || 'default';
  });

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('app_is_logged_in') === 'true';
  });

  const [currentUserEmail, setCurrentUserEmail] = useState(() => {
    return localStorage.getItem('app_current_user_email') || 'alvin.mathews@nvidia.com';
  });

  // Helper to load current user data from centralized users database
  const getActiveUserData = (key, defaultVal) => {
    try {
      const email = localStorage.getItem('app_current_user_email') || 'alvin.mathews@nvidia.com';
      const usersStr = localStorage.getItem('app_users');
      if (usersStr) {
        const users = JSON.parse(usersStr);
        if (users[email] && users[email][key] !== undefined) {
          return users[email][key];
        }
      }
    } catch (e) {
      console.error('Error fetching active user data', e);
    }
    return defaultVal;
  };

  // 2. Financial Ledger States (loaded dynamically per active email)
  const [user, setUser] = useState(() => {
    return getActiveUserData('user', { name: 'Alvin Mathews', email: 'alvin.mathews@nvidia.com', salary: 4500 });
  });

  const [transactions, setTransactions] = useState(() => {
    return getActiveUserData('transactions', []);
  });

  const [incomeGoal, setIncomeGoal] = useState(() => {
    return getActiveUserData('incomeGoal', { target: '', date: '', plan: '' });
  });

  // 3. AI & Chat States (loaded dynamically per active email)
  const [aiTip, setAiTip] = useState(() => {
    return getActiveUserData('aiTip', 'Loading custom financial tips... Set your NVIDIA API key in Settings to unlock real-time intelligence.');
  });

  const [chatHistory, setChatHistory] = useState(() => {
    return getActiveUserData('chatHistory', [
      { sender: 'assistant', text: 'Hello! I am your Antigravity Personal Finance Assistant. Once you enter your NVIDIA API key, I can analyze your spending logs, help track your budget goals, or plan pathways to boost your income. How can I help you today?' }
    ]);
  });

  // 4. UI Navigation Drawer State
  const [activeTab, setActiveTab] = useState('home');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Apply visual theme to root DOM on mount & updates
  useEffect(() => {
    const themes = ['theme-amethyst', 'theme-sunset', 'theme-emerald', 'theme-glass'];
    themes.forEach(t => document.documentElement.classList.remove(t));
    if (currentTheme !== 'default') {
      document.documentElement.classList.add(`theme-${currentTheme}`);
    }
    localStorage.setItem('app_theme', currentTheme);
  }, [currentTheme]);

  // Persist settings
  useEffect(() => {
    localStorage.setItem('nvidia_api_key', apiKey);
  }, [apiKey]);

  useEffect(() => {
    localStorage.setItem('app_is_logged_in', isLoggedIn);
  }, [isLoggedIn]);

  // Unified auto-save effect to persist current user data back to the registry
  useEffect(() => {
    if (user && user.email) {
      const email = user.email.toLowerCase().trim();
      const usersStr = localStorage.getItem('app_users');
      if (usersStr) {
        const users = JSON.parse(usersStr);
        if (users[email]) {
          users[email].user = user;
          users[email].transactions = transactions;
          users[email].incomeGoal = incomeGoal;
          users[email].chatHistory = chatHistory;
          users[email].aiTip = aiTip;
          localStorage.setItem('app_users', JSON.stringify(users));
        }
      }
    }
  }, [transactions, incomeGoal, chatHistory, aiTip, user]);

  // --- ACTIONS ---
  const addTransaction = (t) => {
    const newTx = {
      id: 't_' + Date.now(),
      date: t.date || new Date().toISOString().split('T')[0],
      description: t.description || 'Untitled Transaction',
      category: t.category || 'Other Expense',
      amount: parseFloat(t.amount) || 0,
      type: t.type || 'expense'
    };
    setTransactions(prev => [newTx, ...prev]);
  };

  const deleteTransaction = (id) => {
    setTransactions(prev => prev.filter(tx => tx.id !== id));
  };

  const addChatMessage = (sender, text) => {
    setChatHistory(prev => [...prev, { sender, text }]);
  };

  const updateGoal = (target, date, plan = '') => {
    setIncomeGoal(prev => ({
      ...prev,
      target: parseFloat(target) || '',
      date: date || '',
      plan: plan || prev.plan
    }));
  };

  const updateGoalPlan = (plan) => {
    setIncomeGoal(prev => ({ ...prev, plan }));
  };

  const loginUser = (email, password) => {
    const usersStr = localStorage.getItem('app_users');
    if (!usersStr) return false;
    const users = JSON.parse(usersStr);

    let targetEmail = email?.toLowerCase().trim();
    
    // Biometric/Touch ID bypass triggers when email is omitted
    if (!targetEmail) {
      targetEmail = localStorage.getItem('app_current_user_email') || 'alvin.mathews@nvidia.com';
    }

    let userAccount = users[targetEmail];
    
    // Auto-register Gmail or Apple ID if the account does not exist
    if (!userAccount && targetEmail && (
      targetEmail.endsWith('@gmail.com') ||
      targetEmail.endsWith('@icloud.com') ||
      targetEmail.endsWith('@apple.com') ||
      targetEmail.endsWith('@me.com')
    )) {
      const namePrefix = targetEmail.split('@')[0];
      const nameParts = namePrefix.split(/[\._-]/);
      const displayName = nameParts.map(p => p.charAt(0).toUpperCase() + p.slice(1)).join(' ');
      
      const successReg = registerUser(
        displayName,
        targetEmail,
        5000,
        password || 'password',
        {
          rent: 1500,
          groceries: 400,
          utilities: 200,
          dining: 200,
          transport: 150
        }
      );
      if (successReg) {
        const updatedUsers = JSON.parse(localStorage.getItem('app_users'));
        userAccount = updatedUsers[targetEmail];
      }
    }

    if (!userAccount) return false;

    // Check credentials (only if typed manually)
    if (email && password && userAccount.password !== password) {
      return false;
    }

    localStorage.setItem('app_current_user_email', targetEmail);
    setCurrentUserEmail(targetEmail);

    setUser(userAccount.user);
    setTransactions(userAccount.transactions || []);
    setIncomeGoal(userAccount.incomeGoal || { target: '', date: '', plan: '' });
    setChatHistory(userAccount.chatHistory || []);
    setAiTip(userAccount.aiTip || '');

    setIsLoggedIn(true);
    return true;
  };

  const registerUser = (name, email, salaryVal, password, expenseBudgets) => {
    const usersStr = localStorage.getItem('app_users') || '{}';
    const users = JSON.parse(usersStr);

    const targetEmail = email.toLowerCase().trim();
    if (users[targetEmail]) {
      // User with this email already registered
      return false;
    }

    const salary = parseFloat(salaryVal) || 3000;
    
    const getDateOffset = (daysAgo) => {
      const d = new Date();
      d.setDate(d.getDate() - daysAgo);
      return d.toISOString().split('T')[0];
    };

    const customTx = [];
    let idCounter = 1;
    const addTx = (desc, category, amount, type, dateOffset) => {
      customTx.push({
        id: `ct_${Date.now()}_${idCounter++}`,
        date: getDateOffset(dateOffset),
        description: desc,
        category: category,
        amount: parseFloat(amount),
        type: type
      });
    };

    // 1. Core Salary Inflow
    addTx('Monthly Salary Inflow', 'Salary', salary, 'income', 22);

    // 2. User-configured Suggested Expenses
    if (expenseBudgets) {
      if (expenseBudgets.rent > 0) {
        addTx('Monthly Rent Payment', 'Rent / Mortgage', expenseBudgets.rent, 'expense', 21);
      }
      if (expenseBudgets.groceries > 0) {
        addTx('Local Supermarket', 'Groceries', expenseBudgets.groceries, 'expense', 19);
      }
      if (expenseBudgets.utilities > 0) {
        addTx('Utilities & Bills', 'Utilities', expenseBudgets.utilities, 'expense', 16);
      }
      if (expenseBudgets.dining > 0) {
        addTx('Sushi & Dining Dinner', 'Dining Out', expenseBudgets.dining, 'expense', 15);
      }
      if (expenseBudgets.transport > 0) {
        addTx('Gas Station & Transit Card', 'Transport', expenseBudgets.transport, 'expense', 11);
      }
    }

    customTx.sort((a, b) => b.date.localeCompare(a.date));

    const newUserProfile = { name, email: targetEmail, salary };
    const targetGoalVal = Math.round(salary * 1.3);
    const targetDate = new Date();
    targetDate.setMonth(targetDate.getMonth() + 3);
    const goalDateStr = targetDate.toISOString().split('T')[0];
    const initialGoal = { target: targetGoalVal, date: goalDateStr, plan: '' };
    const initialHistory = [
      { sender: 'assistant', text: `Hello ${name.split(' ')[0]}! I am your Antigravity Personal Finance Assistant. I've initialized your monthly salary profile ($${salary.toLocaleString()}) and custom transaction log. Once you enter your NVIDIA API key, I can generate your personalized budgets or plan pathways to boost your income. How can I help you today?` }
    ];
    const initialTip = 'Loading custom financial tips... Set your NVIDIA API key in Settings to unlock real-time intelligence.';

    // Save user to registry database
    users[targetEmail] = {
      password: password || 'password',
      user: newUserProfile,
      transactions: customTx,
      incomeGoal: initialGoal,
      chatHistory: initialHistory,
      aiTip: initialTip
    };
    localStorage.setItem('app_users', JSON.stringify(users));

    // Load active states
    localStorage.setItem('app_current_user_email', targetEmail);
    setCurrentUserEmail(targetEmail);
    setUser(newUserProfile);
    setTransactions(customTx);
    setIncomeGoal(initialGoal);
    setChatHistory(initialHistory);
    setAiTip(initialTip);
    setIsLoggedIn(true);

    return true;
  };

  // Mounting effect to seed database on first launch
  useEffect(() => {
    const existing = localStorage.getItem('app_users');
    if (!existing) {
      // Seed Alvin Mathews with 0 predefined expenses
      registerUser(
        'Alvin Mathews',
        'alvin.mathews@nvidia.com',
        4500,
        'password',
        {}
      );
      // Seed Riya Sharma with 0 predefined expenses
      registerUser(
        'Riya Sharma',
        'riya.sharma@nvidia.com',
        6500,
        'password',
        {}
      );
      // Log in Alvin Mathews by default
      loginUser('alvin.mathews@nvidia.com', 'password');
    }
  }, []);

  const clearAllData = () => {
    localStorage.removeItem('app_users');
    localStorage.removeItem('app_current_user_email');
    
    // Seed Alvin & Riya back in with no predefined expenses
    registerUser(
      'Alvin Mathews',
      'alvin.mathews@nvidia.com',
      4500,
      'password',
      {}
    );
    registerUser(
      'Riya Sharma',
      'riya.sharma@nvidia.com',
      6500,
      'password',
      {}
    );
    loginUser('alvin.mathews@nvidia.com', 'password');

    setCurrentTheme('default');
    localStorage.removeItem('nvidia_api_key');
    setApiKey(DEFAULT_API_KEY);
  };

  // Invalidate cache and auto-migrate to version 4 to force-reload clean data
  useEffect(() => {
    const DB_VERSION = 'v4';
    const currentVersion = localStorage.getItem('app_db_version');
    if (currentVersion !== DB_VERSION) {
      localStorage.setItem('app_db_version', DB_VERSION);
      clearAllData();
    }
  }, []);

  const logoutUser = () => {
    setIsLoggedIn(false);
  };

  return (
    <AppContext.Provider value={{
      apiKey,
      setApiKey,
      currentTheme,
      setCurrentTheme,
      transactions,
      addTransaction,
      deleteTransaction,
      incomeGoal,
      updateGoal,
      updateGoalPlan,
      chatHistory,
      addChatMessage,
      setChatHistory,
      aiTip,
      setAiTip,
      activeTab,
      setActiveTab,
      isDrawerOpen,
      setIsDrawerOpen,
      isLoggedIn,
      loginUser,
      logoutUser,
      registerUser,
      clearAllData,
      user
    }}>
      {children}
    </AppContext.Provider>
  );
};
