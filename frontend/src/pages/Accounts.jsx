import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, X, Wallet, CheckCircle, AlertCircle } from 'lucide-react';

export default function Accounts() {
  const { accounts, currency, createAccount } = useAuth();
  
  const [modalOpen, setModalOpen] = useState(false);
  const [newAccType, setNewAccType] = useState('Everyday Checking');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Aggregate balance
  const totalBalance = accounts.reduce((acc, curr) => acc + parseFloat(curr.balance), 0);

  const formatVal = (num) => {
    const symbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    const rate = currency === 'EUR' ? 0.92 : currency === 'GBP' ? 0.78 : 1.0;
    const value = num * rate;
    return `${symbol}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleOpenAccount = async (e) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await createAccount(newAccType);
      setFeedback({
        type: 'success',
        text: `Account created successfully! Account Number: ${res.account_number}`
      });
      setTimeout(() => {
        setModalOpen(false);
        setFeedback(null);
      }, 2000);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Failed to open account.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-section">
          <p style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--accent-blue)', fontWeight: '600', letterSpacing: '1px' }}>Accounts</p>
          <h1>Your balances</h1>
          <p>Everyday, savings, and investment cash — all mock data.</p>
        </div>
        <button className="btn btn-pill btn-pill-blue" onClick={() => setModalOpen(true)}>
          <Plus size={16} /> Open Account
        </button>
      </div>

      {/* Net Liquid Card */}
      <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <p className="balance-label" style={{ fontSize: '10px' }}>Net Liquid (Demo)</p>
          <p className="balance-amount" style={{ fontSize: '32px', margin: 0 }}>{formatVal(totalBalance)}</p>
        </div>
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '300px',
          height: '100%',
          background: 'radial-gradient(circle, rgba(16, 185, 129, 0.08) 0%, transparent 80%)',
          pointerEvents: 'none'
        }} />
      </div>

      {/* Accounts Grid */}
      <div className="account-cards-grid">
        {accounts.map((acc, index) => {
          const checkingType = acc.account_type.toLowerCase().includes('checking');
          const savingsType = acc.account_type.toLowerCase().includes('savings');
          const cardClass = checkingType ? 'checking' : savingsType ? 'savings' : 'brokerage';
          
          return (
            <div key={acc.id} className={`account-card glass-panel ${cardClass}`} style={{ height: '180px', padding: '24px' }}>
              <div className="account-card-header">
                <div>
                  <p className="account-card-name">{acc.account_type}</p>
                  <p className="account-card-number">Account: {acc.account_number}</p>
                </div>
                <span className={`account-card-badge ${index === 0 ? 'primary' : ''}`}>
                  {index === 0 ? 'Primary' : 'Active'}
                </span>
              </div>
              <div>
                <p className="account-card-balance" style={{ fontSize: '28px' }}>{formatVal(parseFloat(acc.balance))}</p>
              </div>
            </div>
          );
        })}

        {accounts.length === 0 && (
          <div style={{
            gridColumn: '1 / -1',
            textAlign: 'center',
            padding: '48px',
            color: 'var(--text-secondary)'
          }} className="glass-panel">
            <Wallet size={40} style={{ color: 'var(--accent-blue)', marginBottom: '16px' }} />
            <h4 style={{ color: '#fff', marginBottom: '8px' }}>No Active Bank Accounts</h4>
            <p style={{ fontSize: '13px', marginBottom: '16px' }}>Open a new checking, savings, or brokerage account to begin banking with NovaBank.</p>
            <button className="btn btn-primary" onClick={() => setModalOpen(true)}>Open New Account</button>
          </div>
        )}
      </div>

      {/* Open Account Modal */}
      {modalOpen && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel">
            <div className="modal-header">
              <h3 className="modal-title">Open New Account</h3>
              <button className="modal-close-btn" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {feedback && (
              <div className={feedback.type === 'error' ? 'auth-error-banner' : 'auth-success-banner'} style={{ marginBottom: '16px' }}>
                {feedback.type === 'error' ? <AlertCircle size={14} style={{ marginRight: '6px' }} /> : <CheckCircle size={14} style={{ marginRight: '6px' }} />}
                {feedback.text}
              </div>
            )}

            <form onSubmit={handleOpenAccount}>
              <div className="form-group" style={{ marginBottom: '20px' }}>
                <label className="form-label" htmlFor="account-type-select">Account Type</label>
                <select 
                  id="account-type-select"
                  value={newAccType}
                  onChange={(e) => setNewAccType(e.target.value)}
                  style={{ width: '100%' }}
                  disabled={loading || (feedback && feedback.type === 'success')}
                >
                  <option value="Everyday Checking">Everyday Checking (Standard)</option>
                  <option value="High-Yield Savings">High-Yield Savings (Interest)</option>
                  <option value="Investment Cash">Investment Cash (Brokerage)</option>
                </select>
              </div>

              <div className="modal-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setModalOpen(false)}
                  disabled={loading}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={loading || (feedback && feedback.type === 'success')}
                >
                  {loading ? 'Creating...' : 'Confirm & Open'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
