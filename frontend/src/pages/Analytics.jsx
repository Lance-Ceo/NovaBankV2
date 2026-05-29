import React from 'react';
import { useAuth } from '../context/AuthContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, ArrowUpRight, ArrowDownLeft, Award, Sparkles, CheckCircle } from 'lucide-react';

export default function Analytics() {
  const auth = useAuth();
  const activeCurrency = auth?.currency || 'USD';

  // Aggregate balance
  const activeAccounts = auth?.accounts || [];
  const totalBalance = activeAccounts.reduce((acc, curr) => acc + parseFloat(curr.balance), 0);

  const formatVal = (num) => {
    const symbol = activeCurrency === 'EUR' ? '€' : activeCurrency === 'GBP' ? '£' : '$';
    const rate = activeCurrency === 'EUR' ? 0.92 : activeCurrency === 'GBP' ? 0.78 : 1.0;
    const value = num * rate;
    return `${symbol}${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const chartData = [
    { name: 'Dec', Balance: totalBalance * 0.8 },
    { name: 'Jan', Balance: totalBalance * 0.85 },
    { name: 'Feb', Balance: totalBalance * 0.9 },
    { name: 'Mar', Balance: totalBalance * 0.92 },
    { name: 'Apr', Balance: totalBalance * 0.96 },
    { name: 'May', Balance: totalBalance },
  ];

  const categoryBudgets = [
    { name: 'Groceries', spent: 128.44, budget: 500, color: '#ec4899' },
    { name: 'Shopping', spent: 249.00, budget: 800, color: '#3b82f6' },
    { name: 'Subscriptions', spent: 15.99, budget: 100, color: '#8b5cf6' },
    { name: 'Dining', spent: 65.00, budget: 300, color: '#f59e0b' },
    { name: 'Transport', spent: 34.20, budget: 200, color: '#10b981' },
  ];

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div className="page-title-section">
          <p style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--accent-blue)', fontWeight: '600', letterSpacing: '1px' }}>Insights</p>
          <h1>Financial Analytics</h1>
          <p>Deeper trends, margins, and budget health calculations.</p>
        </div>
      </div>

      {/* Grid of Micro-Metrics */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>SAVINGS RATE</span>
            <TrendingUp size={16} style={{ color: 'var(--text-green)' }} />
          </div>
          <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#fff' }}>+12.4%</h3>
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>Above benchmark standard (+8%)</p>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>CASH SURPLUS</span>
            <ArrowDownLeft size={16} style={{ color: 'var(--accent-blue)' }} />
          </div>
          <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#fff' }}>{formatVal(activeAccounts.length > 0 ? 3400 : 0)}</h3>
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>Net inflow vs outflow this month</p>
        </div>

        <div className="glass-panel" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>CREDIT score</span>
            <Award size={16} style={{ color: 'var(--accent-purple)' }} />
          </div>
          <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#fff' }}>785</h3>
          <p style={{ fontSize: '11px', color: 'var(--text-secondary)', marginTop: '4px' }}>Excellent mock status rating</p>
        </div>
      </div>

      <div className="transfer-page-grid" style={{ marginBottom: '24px' }}>
        
        {/* Balance Growth Trend Line Chart */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 className="panel-title" style={{ marginBottom: '20px' }}>Asset Growth Trend</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <CartesianGrid stroke="rgba(255,255,255,0.03)" vertical={false} />
                <Tooltip formatter={(value) => formatVal(value)} contentStyle={{ backgroundColor: '#0d1626', borderColor: 'rgba(255,255,255,0.1)', color: '#fff' }} />
                <Area type="monotone" dataKey="Balance" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorBalance)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Budget Tracker progress bar list */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <h3 className="panel-title" style={{ marginBottom: '20px' }}>Budget Allocations</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {categoryBudgets.map((cat) => {
              const ratio = Math.min((cat.spent / cat.budget) * 100, 100);
              return (
                <div key={cat.name}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600, marginBottom: '6px' }}>
                    <span style={{ color: '#fff' }}>{cat.name}</span>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {formatVal(cat.spent)} / {formatVal(cat.budget)}
                    </span>
                  </div>
                  <div className="pulse-bar-bg" style={{ height: '6px', marginBottom: 0 }}>
                    <div className="pulse-bar-fill" style={{ width: `${ratio}%`, backgroundColor: cat.color, backgroundImage: 'none' }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
