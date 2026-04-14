import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Bell, Map, Navigation, Clock, LayoutDashboard, Home } from 'lucide-react';
import { useCrowd } from '../context/CrowdContext';
import { Alert } from '../types';

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function AlertItem({ alert }: { alert: Alert }) {
  return (
    <div className={`alert-toast ${alert.severity}`}>
      <span style={{ fontSize: 18 }}>{alert.severity === 'high' ? '🔴' : alert.severity === 'medium' ? '🟡' : '🟢'}</span>
      <div>
        <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{alert.zoneName}</div>
        <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4 }}>{alert.message}</div>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{formatTime(alert.timestamp)}</div>
      </div>
    </div>
  );
}

export function Navbar() {
  const { connected, alerts } = useCrowd();
  const [showNotif, setShowNotif] = useState(false);
  const unread = Math.min(alerts.length, 9);

  const navItems = [
    { to: '/',           label: 'Home',       icon: Home },
    { to: '/map',        label: 'Live Map',   icon: Map },
    { to: '/navigate',   label: 'Navigate',   icon: Navigation },
    { to: '/queues',     label: 'Queues',     icon: Clock },
    { to: '/dashboard',  label: 'Admin',      icon: LayoutDashboard },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="navbar-logo">
          <div className="navbar-logo-icon">🏟️</div>
          <span className="navbar-logo-text">CrowdCompanion</span>
        </NavLink>

        <div className="navbar-nav">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <Icon size={15} />
              {label}
            </NavLink>
          ))}
        </div>

        <div className="navbar-right">
          {/* Live indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: connected ? 'var(--density-low)' : 'var(--density-high)' }}>
            <span className={`pulse-dot${connected ? ' live' : ''}`} style={{ background: connected ? undefined : 'var(--density-high)' }} />
            {connected ? 'Live' : 'Offline'}
          </div>

          {/* Notifications */}
          <div className="notif-wrapper">
            <button className="notif-btn" onClick={() => setShowNotif(s => !s)} id="notif-toggle">
              <Bell size={18} />
              {unread > 0 && <span className="notif-badge">{unread}</span>}
            </button>

            {showNotif && (
              <div className="notif-panel">
                <div className="notif-panel-header">
                  <span className="notif-panel-title">🔔 Alerts</span>
                  <button className="btn-icon" style={{ width: 28, height: 28, fontSize: 12 }} onClick={() => setShowNotif(false)}>✕</button>
                </div>
                {alerts.length === 0
                  ? <div className="notif-empty">No active alerts</div>
                  : alerts.slice(0, 10).map(a => <AlertItem key={a.id} alert={a} />)
                }
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
