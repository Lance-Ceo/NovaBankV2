import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { CreditCard, Eye, EyeOff, Shield, ShieldAlert, Sparkles } from 'lucide-react';

export default function Cards() {
  const { user, accounts, currency } = useAuth();
  
  // State to toggle revealing card numbers
  const [revealStates, setRevealStates] = useState({});

  const toggleReveal = (id) => {
    setRevealStates(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const formatCardNumber = (number, reveal) => {
    // Generate a pseudo credit card number from account number
    // Account number is usually 10 digits, we pad it to 16
    const base = `48210901${number}`.padEnd(16, '0');
    const formatted = base.match(/.{1,4}/g).join(' ');
    
    if (reveal) return formatted;
    return `•••• •••• •••• ${formatted.slice(-4)}`;
  };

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
          <p style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--accent-blue)', fontWeight: '600', letterSpacing: '1px' }}>Cards</p>
          <h1>Virtual Cards</h1>
          <p>Instantly spawned, secure, and holographic virtual bank cards.</p>
        </div>
      </div>

      <div className="cards-page-grid">
        {accounts.map((acc) => {
          const checkingType = acc.account_type.toLowerCase().includes('checking');
          const savingsType = acc.account_type.toLowerCase().includes('savings');
          const cardClass = checkingType ? 'checking-card' : savingsType ? 'savings-card' : 'brokerage-card';
          const revealed = revealStates[acc.id];
          
          return (
            <div key={acc.id} className="glass-panel" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* Sleek Credit Card Display */}
              <div className={`credit-card-3d ${cardClass}`}>
                <div className="credit-card-top">
                  <div>
                    <span className="card-brand">NovaBank</span>
                    <span className="logo-text-sub" style={{ fontSize: '7px' }}>Debit</span>
                  </div>
                  <span className="card-type">{acc.account_type}</span>
                </div>
                
                <div className="credit-card-chip"></div>
                
                <div className="credit-card-mid">
                  <p className="card-number">{formatCardNumber(acc.account_number, revealed)}</p>
                </div>
                
                <div className="credit-card-bottom">
                  <div className="card-holder">
                    <span className="card-holder-label">Card Holder</span>
                    <span className="card-holder-name">{user?.name}</span>
                  </div>
                  <div className="card-expiry">
                    <span className="card-holder-label">Expires</span>
                    <span className="card-holder-name" style={{ fontSize: '11px' }}>05/29</span>
                  </div>
                </div>
              </div>

              {/* Card Controls */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '12px 16px', borderRadius: '12px', border: '1px solid var(--border-glass)' }}>
                <div>
                  <p style={{ fontSize: '12px', fontWeight: 600, color: '#fff' }}>Limit Balance</p>
                  <p style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Spend limit maps to cash: {formatVal(parseFloat(acc.balance))}</p>
                </div>
                <button 
                  className="action-icon-btn" 
                  onClick={() => toggleReveal(acc.id)}
                  title={revealed ? "Hide details" : "Reveal details"}
                >
                  {revealed ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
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
            <CreditCard size={40} style={{ color: 'var(--accent-blue)', marginBottom: '16px' }} />
            <h4 style={{ color: '#fff', marginBottom: '8px' }}>No Spawned Virtual Cards</h4>
            <p style={{ fontSize: '13px' }}>Your virtual debit cards spawn automatically when you open a checking or savings account.</p>
          </div>
        )}
      </div>

      {/* Security notice */}
      <div className="glass-panel" style={{ padding: '20px', marginTop: '24px', display: 'flex', gap: '16px', alignItems: 'center' }}>
        <Shield size={28} style={{ color: 'var(--text-green)' }} />
        <div>
          <p style={{ fontSize: '14px', fontWeight: 600, color: '#fff' }}>NovaBank Advanced AES-256 Shield</p>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
            All virtual account details, primary keys, and credentials are encrypted inside your PHP database backend utilizing industrial-grade cryptographic hashes and initialization vectors.
          </p>
        </div>
      </div>

    </div>
  );
}
