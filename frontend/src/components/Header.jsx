import React from 'react';
import { Search, Bell, Sun, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, currency, setCurrency } = useAuth();
  
  // Extract initials for the avatar if name exists
  const getInitials = (name) => {
    if (!name) return 'U';
    return name
      .split(' ')
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  return (
    <header className="header">
      <div className="search-bar-container">
        <Search size={18} className="search-icon" />
        <input 
          type="text" 
          placeholder="Search payees, transactions, or help.." 
          className="search-input"
          disabled
        />
      </div>

      <div className="header-actions">
        {/* Currency Switcher */}
        <select 
          value={currency} 
          onChange={(e) => setCurrency(e.target.value)} 
          className="currency-select"
          title="Display Currency"
        >
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
          <option value="GBP">GBP</option>
        </select>

        {/* Notifications */}
        <button className="action-icon-btn" title="Notifications" style={{ position: 'relative' }}>
          <Bell size={18} />
          <span style={{
            position: 'absolute',
            top: '4px',
            right: '4px',
            width: '6px',
            height: '6px',
            background: '#ef4444',
            borderRadius: '50%'
          }} />
        </button>

        {/* Dark/Light mode selector */}
        <button className="action-icon-btn" title="Toggle Theme">
          <Sun size={18} />
        </button>

        {/* Profile badge */}
        {user && (
          <a href="/profile" className="user-profile-badge">
            <div className="avatar">
              {getInitials(user.name)}
            </div>
            <div className="user-info">
              <span className="user-name">{user.name}</span>
              <span className="user-role" style={{ textTransform: 'capitalize' }}>
                {user.role || 'Standard'}
              </span>
            </div>
          </a>
        )}
      </div>
    </header>
  );
}
