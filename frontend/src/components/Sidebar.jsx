import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Wallet, 
  ReceiptText, 
  Send, 
  CreditCard, 
  BarChart3, 
  Settings, 
  User, 
  LogOut, 
  ChevronLeft, 
  ChevronRight 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ collapsed, setCollapsed }) {
  const { logout } = useAuth();
  
  const menuItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Accounts', path: '/accounts', icon: Wallet },
    { name: 'Transactions', path: '/transactions', icon: ReceiptText },
    { name: 'Transfer', path: '/transfer', icon: Send },
    { name: 'Cards', path: '/cards', icon: CreditCard },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Settings', path: '/settings', icon: Settings },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        {!collapsed && (
          <a href="/" className="logo-container">
            <div className="logo-icon">N</div>
            <div>
              <span>NovaBank</span>
              <span className="logo-text-sub">Private demo</span>
            </div>
          </a>
        )}
        {collapsed && (
          <a href="/" className="logo-icon" style={{ margin: '0 auto' }}>N</a>
        )}
        <button 
          className="collapse-btn" 
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? "Expand menu" : "Collapse menu"}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <ul className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.name}>
              <NavLink 
                to={item.path} 
                className={({ isActive }) => `menu-item-link ${isActive ? 'active' : ''}`}
                end={item.path === '/'}
              >
                <Icon size={20} className="menu-icon" />
                <span className="menu-text">{item.name}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>

      <div className="sidebar-footer">
        <button className="logout-btn" onClick={logout} title="Log out of session">
          <LogOut size={18} />
          {!collapsed && <span style={{ marginLeft: '10px', fontSize: '14px', fontWeight: '500' }}>Log Out</span>}
        </button>
      </div>
    </div>
  );
}
