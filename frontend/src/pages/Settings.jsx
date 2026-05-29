import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Settings as SettingsIcon, Bell, Eye, DollarSign, CheckCircle } from 'lucide-react';

export default function Settings() {
  const { currency, setCurrency } = useAuth();
  
  const [emailAlerts, setEmailAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(false);
  const [themeMode, setThemeMode] = useState('dark');
  
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    
    setTimeout(() => {
      setSaving(false);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2500);
    }, 1000);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-section">
          <p style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--accent-blue)', fontWeight: '600', letterSpacing: '1px' }}>Preferences</p>
          <h1>Settings</h1>
          <p>Configure your default environment and display parameters.</p>
        </div>
      </div>

      {success && (
        <div className="auth-success-banner" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle size={16} /> Preferences saved successfully!
        </div>
      )}

      <div className="glass-panel" style={{ padding: '28px', maxWidth: '600px' }}>
        <form onSubmit={handleSave} className="quick-send-form" style={{ gap: '24px' }}>
          {/* Currency Configuration */}
          <div className="form-group">
            <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <DollarSign size={18} style={{ color: '#0ea5e9' }} /> Visual Currency
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
              Adjust the default currency used to convert and render all balances and transaction history ledger values.
            </p>
            <select 
              id="currency-select"
              value={currency} 
              onChange={(e) => setCurrency(e.target.value)}
              style={{ width: '100%', height: '40px' }}
            >
              <option value="USD">United States Dollar (USD - $)</option>
              <option value="EUR">Euro (EUR - €)</option>
              <option value="GBP">British Pound Sterling (GBP - £)</option>
            </select>
          </div>

          <hr style={{ border: 0, borderTop: '1px solid var(--border-glass)' }} />

          {/* Theme Preferences */}
          <div className="form-group">
            <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
              <Eye size={18} style={{ color: '#8b5cf6' }} /> Interface Theme
            </h3>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
              Switch the theme mode for NovaBank. Glassmorphic dark mode is highly recommended.
            </p>
            <select 
              id="theme-select"
              value={themeMode} 
              onChange={(e) => setThemeMode(e.target.value)}
              style={{ width: '100%', height: '40px' }}
            >
              <option value="dark">Deep Space Dark Mode (Recommended)</option>
              <option value="light">Classic Light Mode (Coming soon)</option>
            </select>
          </div>

          <hr style={{ border: 0, borderTop: '1px solid var(--border-glass)' }} />

          {/* Alert Options */}
          <div className="form-group">
            <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
              <Bell size={18} style={{ color: '#10b981' }} /> Notifications
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input 
                  id="email-alerts-checkbox"
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <label htmlFor="email-alerts-checkbox" style={{ fontSize: '13px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  Enable email statements and wire debit alerts
                </label>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input 
                  id="sms-alerts-checkbox"
                  type="checkbox"
                  checked={smsAlerts}
                  onChange={(e) => setSmsAlerts(e.target.checked)}
                  style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                />
                <label htmlFor="sms-alerts-checkbox" style={{ fontSize: '13px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                  Enable real-time SMS wire verification alerts
                </label>
              </div>
            </div>
          </div>

          <div className="form-actions" style={{ marginTop: '12px' }}>
            <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }} disabled={saving}>
              <SettingsIcon size={16} /> {saving ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </div>

    </div>
  );
}
