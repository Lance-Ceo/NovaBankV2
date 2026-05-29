import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Search, Receipt, ArrowDownLeft, ArrowUpRight, ArrowLeftRight } from 'lucide-react';

export default function Transactions() {
  const { accounts, currency } = useAuth();
  
  const [selectedAccId, setSelectedAccId] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState('All');

  // Load transactions for selected account
  const fetchTransactions = async (accId) => {
    if (!accId) return;
    setLoading(true);
    try {
      const res = await api.get(`/api/transactions/${accId}`);
      setTransactions(res.transactions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (accounts.length > 0) {
      const defaultAcc = accounts[0].id.toString();
      setSelectedAccId(defaultAcc);
      fetchTransactions(defaultAcc);
    }
  }, [accounts]);

  const handleAccountChange = (e) => {
    const accId = e.target.value;
    setSelectedAccId(accId);
    fetchTransactions(accId);
  };

  // Helper to determine category dynamically from description
  const getCategory = (desc) => {
    const d = desc.toLowerCase();
    if (d.includes('stripe') || d.includes('salary') || d.includes('payroll') || d.includes('freelance') || d.includes('deposit')) return 'Income';
    if (d.includes('whole foods') || d.includes('grocery') || d.includes('supermarket')) return 'Groceries';
    if (d.includes('netflix') || d.includes('spotify') || d.includes('hulu') || d.includes('sub')) return 'Subscriptions';
    if (d.includes('uber') || d.includes('taxi') || d.includes('lyft') || d.includes('transport') || d.includes('gas')) return 'Transport';
    if (d.includes('starbucks') || d.includes('restaurant') || d.includes('coffee') || d.includes('food')) return 'Dining';
    if (d.includes('apple') || d.includes('macbook') || d.includes('shopping') || d.includes('store')) return 'Shopping';
    if (d.includes('rent') || d.includes('mortgage') || d.includes('payment')) return 'Housing';
    return 'General';
  };

  // Filter logic
  const filteredTransactions = transactions.filter((tx) => {
    const description = tx.description || '';
    const category = getCategory(description);
    
    // Search filter
    const matchesSearch = description.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Category filter
    const matchesCategory = selectedCategory === 'All' || category === selectedCategory;
    
    // Type filter
    let matchesType = true;
    if (selectedType !== 'All') {
      if (selectedType === 'Deposit') matchesType = tx.type === 'deposit';
      if (selectedType === 'Withdrawal') matchesType = tx.type === 'withdraw';
      if (selectedType === 'Transfer') matchesType = tx.type === 'transfer';
    }

    return matchesSearch && matchesCategory && matchesType;
  });

  const formatVal = (num) => {
    const symbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    const rate = currency === 'EUR' ? 0.92 : currency === 'GBP' ? 0.78 : 1.0;
    const value = num * rate;
    return `${symbol}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-section">
          <p style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--accent-blue)', fontWeight: '600', letterSpacing: '1px' }}>History</p>
          <h1>Transactions</h1>
          <p>Filter mock movements — no backend delays.</p>
        </div>
        
        {/* Account Select Dropdown */}
        <div className="filter-group">
          <label className="form-label" htmlFor="account-select" style={{ marginBottom: 0, marginRight: '8px' }}>Scope Account:</label>
          <select 
            id="account-select"
            value={selectedAccId} 
            onChange={handleAccountChange}
            className="filter-select"
          >
            {accounts.map(acc => (
              <option key={acc.id} value={acc.id}>
                {acc.account_type} (•••• {acc.account_number.slice(-4)})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="glass-panel" style={{ padding: '16px', marginBottom: '20px' }}>
        <div className="transactions-filter-bar" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr', gap: '16px', width: '100%', marginBottom: 0 }}>
          <div className="form-group" style={{ gap: 0 }}>
            <label className="form-label" htmlFor="search-input" style={{ fontSize: '9px', marginBottom: '4px' }}>Search Transactions</label>
            <div style={{ position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
              <input 
                id="search-input"
                type="text" 
                placeholder="Merchant, title, category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ paddingLeft: '38px', width: '100%', height: '38px' }}
              />
            </div>
          </div>

          <div className="form-group" style={{ gap: 0 }}>
            <label className="form-label" htmlFor="category-select" style={{ fontSize: '9px', marginBottom: '4px' }}>Category</label>
            <select 
              id="category-select"
              value={selectedCategory} 
              onChange={(e) => setSelectedCategory(e.target.value)}
              style={{ height: '38px' }}
            >
              <option value="All">All categories</option>
              <option value="Income">Income</option>
              <option value="Groceries">Groceries</option>
              <option value="Subscriptions">Subscriptions</option>
              <option value="Transport">Transport</option>
              <option value="Dining">Dining</option>
              <option value="Shopping">Shopping</option>
              <option value="Housing">Housing</option>
            </select>
          </div>

          <div className="form-group" style={{ gap: 0 }}>
            <label className="form-label" htmlFor="type-select" style={{ fontSize: '9px', marginBottom: '4px' }}>Type</label>
            <select 
              id="type-select"
              value={selectedType} 
              onChange={(e) => setSelectedType(e.target.value)}
              style={{ height: '38px' }}
            >
              <option value="All">All types</option>
              <option value="Deposit">Deposits</option>
              <option value="Withdrawal">Withdrawals</option>
              <option value="Transfer">Transfers</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="glass-panel" style={{ padding: '8px', overflow: 'hidden' }}>
        <div className="table-responsive">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Details</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((tx) => {
                const isDeposit = tx.type === 'deposit';
                const isTransfer = tx.type === 'transfer';
                
                return (
                  <tr key={tx.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div className={`transaction-icon-box ${tx.type}`} style={{ width: '32px', height: '32px' }}>
                          {isDeposit ? <ArrowDownLeft size={14} /> : isTransfer ? <ArrowLeftRight size={14} /> : <ArrowUpRight size={14} />}
                        </div>
                        <div>
                          <p style={{ fontWeight: 600, color: '#fff', fontSize: '13px' }}>{tx.description || 'Transaction'}</p>
                          <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Ref: #{tx.id}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span style={{ 
                        background: 'rgba(255,255,255,0.03)', 
                        border: '1px solid var(--border-glass)', 
                        padding: '4px 10px', 
                        borderRadius: '12px',
                        fontSize: '11px',
                        fontWeight: '500'
                      }}>
                        {getCategory(tx.description || '')}
                      </span>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>
                      {tx.created_at}
                    </td>
                    <td>
                      <span className={`transaction-list-amount ${isDeposit ? 'income' : 'expense'}`} style={{ fontSize: '14px' }}>
                        {isDeposit ? '+' : '-'}{formatVal(parseFloat(tx.amount))}
                      </span>
                    </td>
                    <td>
                      <span className="status-badge completed">COMPLETED</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          
          {loading && (
            <div style={{ textAlign: 'center', padding: '36px', color: 'var(--text-secondary)' }}>
              Loading transactions...
            </div>
          )}

          {!loading && filteredTransactions.length === 0 && (
            <div style={{ textAlign: 'center', padding: '48px', color: 'var(--text-secondary)' }}>
              <Receipt size={36} style={{ color: 'var(--accent-blue)', marginBottom: '12px', opacity: 0.6 }} />
              <p style={{ fontWeight: 500, color: '#fff', marginBottom: '4px' }}>No Transactions Found</p>
              <p style={{ fontSize: '12px' }}>Try selecting a different account or loosening your filter criteria.</p>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
