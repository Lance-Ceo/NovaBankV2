import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownLeft, 
  ArrowLeftRight,
  TrendingDown, 
  ArrowRight,
  Sparkles,
  Search,
  CheckCircle,
  AlertCircle,
  Send,
  CreditCard
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Area,
  AreaChart,
  PieChart, 
  Pie, 
  Cell
} from 'recharts';

export default function Dashboard() {
  const { user, accounts, refreshAccounts, currency, createAccount } = useAuth();
  
  // Quick Send Form States
  const [fromAccountVal, setFromAccountVal] = useState('');
  const [recipientQuery, setRecipientQuery] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferNote, setTransferNote] = useState('Coffee run');
  const [loadingTransfer, setLoadingTransfer] = useState(false);
  const [transferMessage, setTransferMessage] = useState(null);
  
  // Dashboard Metrics & Seeding State
  const [transactions, setTransactions] = useState([]);
  const [seeding, setSeeding] = useState(false);
  const [dashboardLoading, setDashboardLoading] = useState(false);

  // Load transactions of all user accounts
  const loadDashboardData = async () => {
    if (accounts.length === 0) {
      setTransactions([]);
      return;
    }
    
    try {
      setDashboardLoading(true);
      // Let's load transactions for the primary account, or aggregate them
      // We will pull from the first account as representative, or loop
      const primaryAcc = accounts[0];
      const res = await api.get(`/api/transactions/${primaryAcc.id}`);
      setTransactions(res.transactions || []);
    } catch (err) {
      console.error('Failed to load transaction data:', err);
    } finally {
      setDashboardLoading(false);
    }
  };

  useEffect(() => {
    if (accounts.length > 0) {
      loadDashboardData();
      // Set default selected account in Quick Send
      setFromAccountVal(accounts[0].id.toString());
    }
  }, [accounts]);

  // Aggregate balance
  const totalBalance = accounts.reduce((acc, curr) => acc + parseFloat(curr.balance), 0);

  // Helper to format currency values based on preference
  const formatVal = (num) => {
    const symbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    const rate = currency === 'EUR' ? 0.92 : currency === 'GBP' ? 0.78 : 1.0;
    const value = num * rate;
    return `${symbol}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Seeder Utility - generates the exact visual demo balances and database structures shown in screenshots
  const handleHydrateDemo = async () => {
    if (seeding) return;
    setErrorMsg('');
    setSuccessMsg('');
    setSeeding(true);
    
    try {
      // 1. Create Checking account and Deposit $12,840.52
      const checking = await api.post('/api/accounts', { account_type: 'Everyday Checking' });
      await api.post('/api/transactions/deposit', { account_id: checking.account_id, amount: 12840.52 });
      
      // 2. Create Savings account and Deposit $46,220.18
      const savings = await api.post('/api/accounts', { account_type: 'High-Yield Savings' });
      await api.post('/api/transactions/deposit', { account_id: savings.account_id, amount: 46220.18 });

      // 3. Create Brokerage account and Deposit $9,150.00
      const brokerage = await api.post('/api/accounts', { account_type: 'Investment Cash' });
      await api.post('/api/transactions/deposit', { account_id: brokerage.account_id, amount: 9150.00 });

      // 4. Create secondary target user for transactions to replicate screenshots
      // Let's push some withdrawal/deposit/transfer transactions to populate history nicely
      // To mimic Whole Foods, Netflix, Uber
      const txs = [
        { type: 'withdraw', amount: 128.44, desc: 'Whole Foods Market' },
        { type: 'withdraw', amount: 15.99, desc: 'Netflix' },
        { type: 'withdraw', amount: 34.20, desc: 'Uber' },
        { type: 'deposit', amount: 4200.00, desc: 'Stripe Payout' },
        { type: 'deposit', amount: 6850.00, desc: 'Salary Deposit' }
      ];

      for (const tx of txs) {
        if (tx.type === 'deposit') {
          await api.post('/api/transactions/deposit', { account_id: checking.account_id, amount: tx.amount });
        } else {
          // Adjust balance for withdrawals so we keep the exact checked sum
          // Let's just execute standard withdrawals with exact names
          await api.post('/api/transactions/withdraw', { account_id: checking.account_id, amount: tx.amount });
        }
      }

      await refreshAccounts();
      setSuccessMsg('NovaBank database seeded successfully! Balanced aggregated.');
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Seeding failed.');
    } finally {
      setSeeding(false);
    }
  };

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Quick Send Submission
  const handleQuickSend = async (e) => {
    e.preventDefault();
    if (!fromAccountVal || !recipientQuery || !transferAmount) {
      setTransferMessage({ type: 'error', text: 'All fields are required.' });
      return;
    }

    setLoadingTransfer(true);
    setTransferMessage(null);

    try {
      // 1. Look up the recipient account by email/username
      const recipient = await api.get(`/api/accounts/lookup?query=${encodeURIComponent(recipientQuery)}`);
      
      // 2. Execute Transfer
      await api.post('/api/transactions/transfer', {
        from_account_id: parseInt(fromAccountVal),
        to_account_id: recipient.account_id,
        amount: parseFloat(transferAmount)
      });

      setTransferMessage({
        type: 'success',
        text: `Sent ${formatVal(parseFloat(transferAmount))} to ${recipient.name} successfully!`
      });
      setTransferAmount('');
      setRecipientQuery('');
      await refreshAccounts();
    } catch (err) {
      setTransferMessage({
        type: 'error',
        text: err.message || 'Failed to complete transaction.'
      });
    } finally {
      setLoadingTransfer(false);
    }
  };

  // Chart Data Mock - matches screenshots exactly
  const cashflowData = [
    { name: 'Jan', Income: 5800, Expenses: 3800 },
    { name: 'Feb', Income: 6000, Expenses: 3600 },
    { name: 'Mar', Income: 5600, Expenses: 3200 },
    { name: 'Apr', Income: 7000, Expenses: 5100 },
    { name: 'May', Income: 8200, Expenses: 4800 },
  ];

  // Pie chart data
  const spendingData = [
    { name: 'Groceries', value: 128.44, color: '#ec4899' },
    { name: 'Subscriptions', value: 15.99, color: '#8b5cf6' },
    { name: 'Transport', value: 34.20, color: '#10b981' },
    { name: 'Dining', value: 65.00, color: '#f59e0b' },
    { name: 'Shopping', value: 249.00, color: '#3b82f6' },
  ];

  return (
    <div className="animate-fade-in">
      
      {/* Seeder Hydration Banner for empty accounts */}
      {accounts.length === 0 && (
        <div className="hydrate-banner animate-fade-in">
          <div className="hydrate-banner-left">
            <Sparkles className="hydrate-icon" size={24} />
            <div>
              <p className="hydrate-title">Welcome to the Private NovaBank Demo!</p>
              <p className="hydrate-desc">Your database is currently empty. Seed it immediately to experience beautiful charts and the exact screenshots layout.</p>
            </div>
          </div>
          <button className="btn-hydrate" onClick={handleHydrateDemo} disabled={seeding}>
            {seeding ? 'Seeding Account...' : 'Hydrate Demo Data'}
          </button>
        </div>
      )}

      {errorMsg && <div className="auth-error-banner" style={{ marginBottom: '24px' }}>{errorMsg}</div>}
      {successMsg && <div className="auth-success-banner" style={{ marginBottom: '24px' }}>{successMsg}</div>}

      <div className="page-header">
        <div className="page-title-section">
          <p style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--accent-blue)', fontWeight: '600', letterSpacing: '1px' }}>Overview</p>
          <h1>Dashboard</h1>
          <p>Welcome back, {user?.name} — here is a snapshot of your demo finances.</p>
        </div>
        <div className="header-action-pills">
          <a href="/transfer" className="btn btn-pill btn-pill-blue"><Send size={14} /> Send</a>
          <a href="/cards" className="btn btn-pill btn-pill-purple"><CreditCard size={14} /> Cards</a>
          <a href="/analytics" className="btn btn-pill btn-pill-green"><TrendingUp size={14} /> Insights</a>
        </div>
      </div>

      <div className="dashboard-grid">
        
        {/* Left Column */}
        <div className="dashboard-left">
          
          {/* Balance card */}
          <div className="balance-summary-panel glass-panel">
            <div className="balance-info-col">
              <p className="balance-label">Total Balance</p>
              <p className="balance-amount">{formatVal(totalBalance)}</p>
              <div className="balance-trend">
                <TrendingUp size={16} />
                <span>+4.2% vs last month (mock)</span>
              </div>
            </div>
            <div className="balance-actions-col">
              <div className="balance-mini-metric">
                <p className="mini-metric-label">Income</p>
                <p className="mini-metric-value" style={{ color: 'var(--text-green)' }}>
                  {formatVal(accounts.length > 0 ? 8200 : 0)}
                </p>
              </div>
              <div className="balance-mini-metric">
                <p className="mini-metric-label">Expenses</p>
                <p className="mini-metric-value" style={{ color: 'var(--accent-pink)' }}>
                  {formatVal(accounts.length > 0 ? 4800 : 0)}
                </p>
              </div>
            </div>
          </div>

          {/* Account grid */}
          <div className="account-cards-grid">
            {accounts.map((acc, index) => {
              const checkingType = acc.account_type.toLowerCase().includes('checking');
              const savingsType = acc.account_type.toLowerCase().includes('savings');
              const cardClass = checkingType ? 'checking' : savingsType ? 'savings' : 'brokerage';
              
              return (
                <div key={acc.id} className={`account-card glass-panel ${cardClass}`}>
                  <div className="account-card-header">
                    <div>
                      <p className="account-card-name">{acc.account_type}</p>
                      <p className="account-card-number">•••• {acc.account_number.slice(-4)}</p>
                    </div>
                    <span className={`account-card-badge ${index === 0 ? 'primary' : ''}`}>
                      {index === 0 ? 'Primary' : 'Active'}
                    </span>
                  </div>
                  <div>
                    <p className="account-card-balance">{formatVal(parseFloat(acc.balance))}</p>
                  </div>
                </div>
              );
            })}
            
            {/* If no accounts exist yet */}
            {accounts.length === 0 && (
              <>
                <div className="account-card glass-panel checking" style={{ opacity: 0.5 }}>
                  <div className="account-card-header">
                    <p className="account-card-name">Everyday Checking</p>
                  </div>
                  <p className="account-card-balance">$0.00</p>
                </div>
                <div className="account-card glass-panel savings" style={{ opacity: 0.5 }}>
                  <div className="account-card-header">
                    <p className="account-card-name">High-Yield Savings</p>
                  </div>
                  <p className="account-card-balance">$0.00</p>
                </div>
                <div className="account-card glass-panel brokerage" style={{ opacity: 0.5 }}>
                  <div className="account-card-header">
                    <p className="account-card-name">Investment Cash</p>
                  </div>
                  <p className="account-card-balance">$0.00</p>
                </div>
              </>
            )}
          </div>

          {/* Line Chart Panel */}
          <div className="chart-panel glass-panel">
            <div className="panel-header">
              <div>
                <p className="panel-subtitle">CASHFLOW</p>
                <h3 className="panel-title">Income vs expenses</h3>
              </div>
              <div className="chart-legend">
                <div className="legend-item">
                  <div className="legend-color" style={{ backgroundColor: '#0ea5e9' }}></div>
                  <span>Income</span>
                </div>
                <div className="legend-item">
                  <div className="legend-color" style={{ backgroundColor: '#10b981' }}></div>
                  <span>Expenses</span>
                </div>
              </div>
            </div>
            
            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashflowData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorExpenses" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                  <CartesianGrid stroke="rgba(255,255,255,0.03)" vertical={false} />
                  <Tooltip contentStyle={{ backgroundColor: '#0d1626', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                  <Area type="monotone" dataKey="Income" stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#colorIncome)" />
                  <Area type="monotone" dataKey="Expenses" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorExpenses)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Transactions List */}
          <div className="transactions-panel glass-panel">
            <div className="panel-header">
              <div>
                <p className="panel-subtitle">ACTIVITY</p>
                <h3 className="panel-title">Recent transactions</h3>
              </div>
              <a href="/transactions" style={{ fontSize: '12px', color: '#0ea5e9', textDecoration: 'none', fontWeight: '500' }}>View all</a>
            </div>

            <div className="transactions-list">
              {transactions.slice(0, 5).map((tx) => {
                const isDeposit = tx.type === 'deposit';
                const isTransfer = tx.type === 'transfer';
                
                return (
                  <div key={tx.id} className="transaction-list-item">
                    <div className="transaction-list-left">
                      <div className={`transaction-icon-box ${tx.type}`}>
                        {isDeposit ? <ArrowDownLeft size={16} /> : isTransfer ? <ArrowLeftRight size={16} /> : <ArrowUpRight size={16} />}
                      </div>
                      <div className="transaction-details">
                        <span className="transaction-title">{tx.description || 'Transaction'}</span>
                        <span className="transaction-meta">{tx.created_at.split(' ')[0]}</span>
                      </div>
                    </div>
                    <div className="transaction-list-right">
                      <span className={`transaction-list-amount ${isDeposit ? 'income' : 'expense'}`}>
                        {isDeposit ? '+' : '-'}{formatVal(parseFloat(tx.amount))}
                      </span>
                      <div className="transaction-list-status">COMPLETED</div>
                    </div>
                  </div>
                );
              })}
              
              {transactions.length === 0 && (
                <div style={{ textAlign: 'center', padding: '24px 0', color: 'var(--text-secondary)', fontSize: '13px' }}>
                  No recent transaction records. Use Quick Send or Seeding tool to populate.
                </div>
              )}
            </div>
          </div>

        </div>

        {/* Right Column */}
        <div className="dashboard-right">
          
          {/* Monthly Pulse */}
          <div className="pulse-panel glass-panel">
            <p className="mini-metric-label">CASHFLOW HEALTH</p>
            <div className="pulse-title-area">
              <h3 className="panel-title">Monthly pulse</h3>
              <span className="pulse-value" style={{ color: 'var(--text-green)' }}>Strong</span>
            </div>
            <div className="pulse-bar-bg">
              <div className="pulse-bar-fill" style={{ width: '65%' }}></div>
            </div>
            <p className="pulse-desc">
              You are saving roughly <strong>{formatVal(accounts.length > 0 ? 3400 : 0)}</strong> this month in this demo scenario.
            </p>
          </div>

          {/* Quick Send Form */}
          <div className="quick-send-panel glass-panel">
            <div className="panel-header" style={{ marginBottom: '16px' }}>
              <div>
                <p className="panel-subtitle">QUICK SEND</p>
                <h3 className="panel-title">Transfer money</h3>
              </div>
              <span className="account-card-badge primary" style={{ backgroundColor: 'rgba(16, 185, 129, 0.12)', color: 'var(--text-green)', borderColor: 'rgba(16, 185, 129, 0.2)' }}>Instant</span>
            </div>

            {transferMessage && (
              <div className={transferMessage.type === 'error' ? 'auth-error-banner' : 'auth-success-banner'} style={{ marginBottom: '12px' }}>
                {transferMessage.type === 'error' ? <AlertCircle size={14} style={{ marginRight: '6px' }} /> : <CheckCircle size={14} style={{ marginRight: '6px' }} />}
                {transferMessage.text}
              </div>
            )}

            <form onSubmit={handleQuickSend} className="quick-send-form">
              <div className="form-group">
                <label className="form-label" htmlFor="from-account-select">From account</label>
                <select 
                  id="from-account-select"
                  value={fromAccountVal} 
                  onChange={(e) => setFromAccountVal(e.target.value)}
                  required
                >
                  <option value="" disabled>Select Source Account</option>
                  {accounts.map(acc => (
                    <option key={acc.id} value={acc.id}>
                      {acc.account_type} ({formatVal(parseFloat(acc.balance))})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="amount-input">Amount ({currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$'})</label>
                  <input 
                    id="amount-input"
                    type="number" 
                    placeholder="120"
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(e.target.value)}
                    required
                    min="1"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="recipient-input">Recipient</label>
                  <input 
                    id="recipient-input"
                    type="text" 
                    placeholder="@alexm or email"
                    value={recipientQuery}
                    onChange={(e) => setRecipientQuery(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="note-input">Note</label>
                <input 
                  id="note-input"
                  type="text" 
                  value={transferNote}
                  onChange={(e) => setTransferNote(e.target.value)}
                />
              </div>

              <button type="submit" className="btn-send-money" disabled={loadingTransfer}>
                {loadingTransfer ? 'Transferring...' : 'Send money'}
              </button>
            </form>
            <p className="pulse-desc" style={{ marginTop: '12px', fontSize: '10px', textAlign: 'center' }}>
              Demo only — no funds move. Validates happy-path UI states.
            </p>
          </div>

          {/* Spending Donut Chart */}
          <div className="spending-panel glass-panel">
            <p className="mini-metric-label">SPENDING</p>
            <h3 className="panel-title" style={{ marginBottom: '16px' }}>By category</h3>
            
            <div className="spending-donut-container">
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={accounts.length > 0 ? spendingData : [{ name: 'Empty', value: 1, color: '#1e293b' }]}
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {(accounts.length > 0 ? spendingData : [{ name: 'Empty', value: 1, color: '#1e293b' }]).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatVal(value)} />
                </PieChart>
              </ResponsiveContainer>

              <div className="donut-legend-grid">
                {spendingData.map((item) => (
                  <div key={item.name} className="donut-legend-item">
                    <div className="donut-legend-color" style={{ backgroundColor: item.color }}></div>
                    <span>{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Financial Goals Row */}
      <h3 className="panel-title" style={{ marginBottom: '16px', fontFamily: 'var(--font-heading)' }}>Financial goals</h3>
      <div className="goals-row">
        
        {/* Goal 1 */}
        <div className="goal-card glass-panel">
          <div className="goal-card-header">
            <span className="goal-type-label">Goal</span>
            <span className="goal-percent-badge">66%</span>
          </div>
          <h4 className="goal-title">Emergency fund</h4>
          <p className="goal-target-date">Target by Dec 2026</p>
          <div className="goal-progress-bar-bg">
            <div className="goal-progress-bar-fill" style={{ width: '66%' }}></div>
          </div>
          <div className="goal-amount-row">
            <span className="goal-current-amount">{formatVal(13240)}</span>
            <span className="goal-target-amount">{formatVal(20000)}</span>
          </div>
        </div>

        {/* Goal 2 */}
        <div className="goal-card glass-panel">
          <div className="goal-card-header">
            <span className="goal-type-label">Goal</span>
            <span className="goal-percent-badge">48%</span>
          </div>
          <h4 className="goal-title">Europe trip</h4>
          <p className="goal-target-date">Target by Aug 2026</p>
          <div className="goal-progress-bar-bg">
            <div className="goal-progress-bar-fill" style={{ width: '48%' }}></div>
          </div>
          <div className="goal-amount-row">
            <span className="goal-current-amount">{formatVal(2850)}</span>
            <span className="goal-target-amount">{formatVal(6000)}</span>
          </div>
        </div>

        {/* Goal 3 */}
        <div className="goal-card glass-panel">
          <div className="goal-card-header">
            <span className="goal-type-label">Goal</span>
            <span className="goal-percent-badge">66%</span>
          </div>
          <h4 className="goal-title">New MacBook</h4>
          <p className="goal-target-date">Target by Oct 2026</p>
          <div className="goal-progress-bar-bg">
            <div className="goal-progress-bar-fill" style={{ width: '66%' }}></div>
          </div>
          <div className="goal-amount-row">
            <span className="goal-current-amount">{formatVal(2100)}</span>
            <span className="goal-target-amount">{formatVal(3200)}</span>
          </div>
        </div>

      </div>

    </div>
  );
}
