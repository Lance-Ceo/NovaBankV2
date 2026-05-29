import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { Send, CheckCircle, AlertCircle, ArrowRight, ShieldCheck, X } from 'lucide-react';

export default function Transfer() {
  const { accounts, currency, refreshAccounts } = useAuth();
  
  const [fromAccId, setFromAccId] = useState('');
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [notify, setNotify] = useState(true);
  
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  
  // Review Modal States
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [resolvedRecipient, setResolvedRecipient] = useState(null);

  const formatVal = (num) => {
    const symbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    const rate = currency === 'EUR' ? 0.92 : currency === 'GBP' ? 0.78 : 1.0;
    const value = num * rate;
    return `${symbol}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const handleOpenReview = async (e) => {
    e.preventDefault();
    if (!fromAccId || !recipient || !amount) {
      setFeedback({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }
    
    setLoading(true);
    setFeedback(null);

    try {
      // Lookup the recipient email/name
      const res = await api.get(`/api/accounts/lookup?query=${encodeURIComponent(recipient)}`);
      setResolvedRecipient(res);
      setReviewModalOpen(true);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Recipient not found in our database records. Please double-check the email or username.'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmTransfer = async () => {
    setLoading(true);
    setFeedback(null);
    setReviewModalOpen(false);

    try {
      await api.post('/api/transactions/transfer', {
        from_account_id: parseInt(fromAccId),
        to_account_id: resolvedRecipient.account_id,
        amount: parseFloat(amount)
      });

      setFeedback({
        type: 'success',
        text: `Successfully transferred ${formatVal(parseFloat(amount))} to ${resolvedRecipient.name}! Your account balance has been updated.`
      });

      // Clear inputs
      setRecipient('');
      setAmount('');
      setMessage('');
      await refreshAccounts();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.message || 'Transfer failed.'
      });
    } finally {
      setLoading(false);
    }
  };

  // Set default from account on list load
  React.useEffect(() => {
    if (accounts.length > 0 && !fromAccId) {
      setFromAccId(accounts[0].id.toString());
    }
  }, [accounts]);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-section">
          <p style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--accent-blue)', fontWeight: '600', letterSpacing: '1px' }}>Move Money</p>
          <h1>Transfer</h1>
          <p>Schedule or send instantly — UI-only validation path.</p>
        </div>
      </div>

      {feedback && (
        <div className={feedback.type === 'error' ? 'auth-error-banner' : 'auth-success-banner'} style={{ marginBottom: '24px', padding: '16px' }}>
          {feedback.type === 'error' ? <AlertCircle size={16} style={{ marginRight: '8px' }} /> : <CheckCircle size={16} style={{ marginRight: '8px' }} />}
          {feedback.text}
        </div>
      )}

      <div className="transfer-page-grid">
        
        {/* Left Form Panel */}
        <div className="glass-panel" style={{ padding: '28px' }}>
          <form onSubmit={handleOpenReview} className="quick-send-form" style={{ gap: '20px' }}>
            <div className="form-group">
              <label className="form-label" htmlFor="from-account-select">From account</label>
              <select 
                id="from-account-select"
                value={fromAccId}
                onChange={(e) => setFromAccId(e.target.value)}
                required
              >
                <option value="" disabled>Select Source Account</option>
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {acc.account_type} (•••• {acc.account_number.slice(-4)}) — Balance: {formatVal(parseFloat(acc.balance))}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-row-grid" style={{ gridTemplateColumns: '1.2fr 1fr' }}>
              <div className="form-group">
                <label className="form-label" htmlFor="recipient-input">Recipient email / @tag</label>
                <input 
                  id="recipient-input"
                  type="text"
                  placeholder="e.g. jane@example.com or Jane Doe"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="amount-input">Amount</label>
                <input 
                  id="amount-input"
                  type="number"
                  placeholder="250"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  min="1"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="message-input">Message</label>
              <textarea 
                id="message-input"
                placeholder="Thanks for lunch!"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                style={{ resize: 'none' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input 
                id="notify-checkbox"
                type="checkbox"
                checked={notify}
                onChange={(e) => setNotify(e.target.checked)}
                style={{ width: '16px', height: '16px', cursor: 'pointer' }}
              />
              <label htmlFor="notify-checkbox" style={{ fontSize: '13px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                Notify recipient by email
              </label>
            </div>

            <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
              <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px', fontWeight: '600' }} disabled={loading}>
                {loading ? 'Validating...' : 'Review & send'}
                <ArrowRight size={16} />
              </button>
            </div>
          </form>
        </div>

        {/* Right Tips Panel */}
        <div className="smart-tips-panel glass-panel">
          <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <ShieldCheck size={20} style={{ color: '#0ea5e9' }} /> Smart Tips
          </h3>
          <ul className="tips-list">
            <li className="tip-item">Instant transfers settle immediately in this prototype.</li>
            <li className="tip-item">Large transfers would trigger step-up auth in production.</li>
            <li className="tip-item">Combine with goals to auto-route savings.</li>
            <li className="tip-item">Double check recipient names during review for optimal security.</li>
          </ul>
        </div>

      </div>

      {/* Review Modal */}
      {reviewModalOpen && resolvedRecipient && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ maxWidth: '420px' }}>
            <div className="modal-header">
              <h3 className="modal-title">Review Transfer</h3>
              <button className="modal-close-btn" onClick={() => setReviewModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <div style={{ textAlign: 'center', margin: '16px 0' }}>
              <p style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-secondary)', fontWeight: 600 }}>Total Debited</p>
              <p style={{ fontSize: '32px', fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--text-green)' }}>
                {formatVal(parseFloat(amount))}
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(255,255,255,0.02)', padding: '16px', borderRadius: '12px', border: '1px solid var(--border-glass)', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Recipient Name</span>
                <strong style={{ color: '#fff' }}>{resolvedRecipient.name}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Recipient Account</span>
                <strong style={{ color: '#fff' }}>{resolvedRecipient.account_type} (•••• {resolvedRecipient.account_number.slice(-4)})</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Email Address</span>
                <strong style={{ color: '#fff' }}>{resolvedRecipient.email}</strong>
              </div>
              {message && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '13px', borderTop: '1px solid var(--border-glass)', paddingTop: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>Memo Message</span>
                  <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>"{message}"</p>
                </div>
              )}
            </div>

            <div className="modal-actions">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={() => setReviewModalOpen(false)}
              >
                Cancel
              </button>
              <button 
                type="button" 
                className="btn btn-primary"
                onClick={handleConfirmTransfer}
                disabled={loading}
              >
                {loading ? 'Processing...' : 'Confirm & Send'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
