import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { User, Mail, Phone, MapPin, KeyRound, CheckCircle, AlertCircle, Save } from 'lucide-react';

export default function Profile() {
  const { user, refreshProfile } = useAuth();
  
  // Profile Update Form States
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState(null);

  // Password Rotation Form States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [passLoading, setPassLoading] = useState(false);
  const [passFeedback, setPassFeedback] = useState(null);

  // Load initial user details
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setAddress(user.address || '');
    }
  }, [user]);

  // Handle Profile Update
  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileLoading(true);
    setProfileFeedback(null);
    
    try {
      await api.put('/api/users/profile', { name, email, phone, address });
      setProfileFeedback({ type: 'success', text: 'Encrypted profile details updated successfully!' });
      await refreshProfile();
    } catch (err) {
      setProfileFeedback({ type: 'error', text: err.message || 'Failed to update profile.' });
    } finally {
      setProfileLoading(false);
    }
  };

  // Handle Password Rotation
  const handleUpdatePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setPassFeedback({ type: 'error', text: 'New passwords do not match.' });
      return;
    }
    if (newPassword.length < 8) {
      setPassFeedback({ type: 'error', text: 'New password must be at least 8 characters.' });
      return;
    }

    setPassLoading(true);
    setPassFeedback(null);

    try {
      await api.put('/api/users/change-password', { current_password: currentPassword, new_password: newPassword });
      setPassFeedback({ type: 'success', text: 'Password rotated successfully!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPassFeedback({ type: 'error', text: err.message || 'Password update failed. Double-check your current password.' });
    } finally {
      setPassLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-section">
          <p style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--accent-blue)', fontWeight: '600', letterSpacing: '1px' }}>Security</p>
          <h1>Profile</h1>
          <p>Update your credentials and manage encrypted database data.</p>
        </div>
      </div>

      <div className="profile-grid">
        
        {/* Profile Details Panel */}
        <div className="profile-card glass-panel">
          <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <User size={18} style={{ color: '#0ea5e9' }} /> Personal Details
          </h3>

          {profileFeedback && (
            <div className={profileFeedback.type === 'error' ? 'auth-error-banner' : 'auth-success-banner'} style={{ marginBottom: '16px' }}>
              {profileFeedback.type === 'error' ? <AlertCircle size={14} style={{ marginRight: '6px' }} /> : <CheckCircle size={14} style={{ marginRight: '6px' }} />}
              {profileFeedback.text}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="quick-send-form">
            <div className="form-group">
              <label className="form-label" htmlFor="name-input">Full Name</label>
              <div style={{ position: 'relative' }}>
                <User size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
                <input
                  id="name-input"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ paddingLeft: '38px', width: '100%' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="email-input">Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
                <input
                  id="email-input"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ paddingLeft: '38px', width: '100%' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="phone-input">Phone Number</label>
              <div style={{ position: 'relative' }}>
                <Phone size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
                <input
                  id="phone-input"
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  style={{ paddingLeft: '38px', width: '100%' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="address-input">Street Address</label>
              <div style={{ position: 'relative' }}>
                <MapPin size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
                <input
                  id="address-input"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  style={{ paddingLeft: '38px', width: '100%' }}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={profileLoading}>
                <Save size={16} /> {profileLoading ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>

        {/* Password Update Panel */}
        <div className="profile-card glass-panel">
          <h3 className="panel-title" style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' }}>
            <KeyRound size={18} style={{ color: '#8b5cf6' }} /> Rotate Password
          </h3>

          {passFeedback && (
            <div className={passFeedback.type === 'error' ? 'auth-error-banner' : 'auth-success-banner'} style={{ marginBottom: '16px' }}>
              {passFeedback.type === 'error' ? <AlertCircle size={14} style={{ marginRight: '6px' }} /> : <CheckCircle size={14} style={{ marginRight: '6px' }} />}
              {passFeedback.text}
            </div>
          )}

          <form onSubmit={handleUpdatePassword} className="quick-send-form">
            <div className="form-group">
              <label className="form-label" htmlFor="current-password-input">Current Password</label>
              <div style={{ position: 'relative' }}>
                <KeyRound size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
                <input
                  id="current-password-input"
                  type="password"
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  style={{ paddingLeft: '38px', width: '100%' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="new-password-input">New Password (8+ chars)</label>
              <div style={{ position: 'relative' }}>
                <KeyRound size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
                <input
                  id="new-password-input"
                  type="password"
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  style={{ paddingLeft: '38px', width: '100%' }}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="confirm-password-input">Confirm New Password</label>
              <div style={{ position: 'relative' }}>
                <KeyRound size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: '#64748b' }} />
                <input
                  id="confirm-password-input"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  style={{ paddingLeft: '38px', width: '100%' }}
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" style={{ background: 'var(--accent-purple-gradient)', boxShadow: '0 0 20px rgba(139, 92, 246, 0.15)' }} disabled={passLoading}>
                <KeyRound size={16} /> {passLoading ? 'Rotating...' : 'Rotate Password'}
              </button>
            </div>
          </form>
        </div>

      </div>
    </div>
  );
}
