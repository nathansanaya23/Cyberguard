import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Shield,
  Home,
  Sparkles,
  Wand2,
  Heart,
  Users,
  BarChart3,
  Settings as SettingsIcon,
  User,
  X
} from 'lucide-react';

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <Home size={19} /> },
    { path: '/scanner', label: 'AI Scanner', icon: <Sparkles size={19} /> },
    { path: '/assistant', label: 'Rewrite Assistant', icon: <Wand2 size={19} /> },
    { path: '/wellness', label: 'Wellness', icon: <Heart size={19} /> },
    { path: '/moderator', label: 'Moderator Studio', icon: <Users size={19} /> },
    { path: '/community', label: 'Community Insights', icon: <BarChart3 size={19} /> },
    { path: '/settings', label: 'Settings & Privacy', icon: <SettingsIcon size={19} /> }
  ];

  return (
    <div className="sidebar" style={{ position: 'relative' }}>
      {/* Branding & Mobile Close */}
      <div style={{ padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border-elevated)' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
            padding: '10px', borderRadius: '14px', display: 'flex', color: 'white',
            boxShadow: '0 4px 16px rgba(146, 41, 232, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.2)',
            border: '1px solid rgba(220, 180, 255, 0.3)'
          }}>
            <Shield size={24} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.15rem', color: 'var(--text-main)', letterSpacing: '-0.02em', fontWeight: 700 }}>
              CyberGuard AI
            </h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '1px' }}>
              Your rules. Your safety.
            </p>
          </div>
        </Link>

        {onClose && (
          <button
            onClick={onClose}
            className="mobile-sidebar-close"
            style={{
              padding: '6px',
              color: 'var(--text-muted)',
              background: 'none',
              border: 'none',
              cursor: 'pointer'
            }}
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div style={{ padding: '16px 14px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            onClick={onClose}
          >
            {item.icon}
            <span style={{ fontWeight: 500, flex: 1 }}>{item.label}</span>
          </NavLink>
        ))}
      </div>

      {/* User Profile Footer */}
      <div style={{ padding: '18px 16px', borderTop: '1px solid var(--border-elevated)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <Link
          to="/settings"
          onClick={onClose}
          style={{ display: 'flex', alignItems: 'center', gap: '12px', flex: 1, textDecoration: 'none' }}
        >
          <div style={{
            width: '38px', height: '38px', borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(146, 41, 232, 0.25), rgba(236, 53, 164, 0.2))',
            border: '1px solid var(--border-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <User size={18} color="var(--text-main)" />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-main)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Sanaya (Demo)
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Student Profile</div>
          </div>
        </Link>

        <Link
          to="/settings"
          onClick={onClose}
          style={{
            color: 'var(--text-muted)',
            padding: '6px',
            borderRadius: '6px',
            transition: 'color 0.2s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          title="Open Settings"
        >
          <SettingsIcon size={18} />
        </Link>
      </div>
    </div>
  );
}
