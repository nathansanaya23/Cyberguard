import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Home, LayoutDashboard, Search, MessageSquare, Heart, ShieldAlert, Users } from 'lucide-react';

export default function Navigation() {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: 'Home', icon: <Home size={18} /> },
    { path: '/dashboard', label: 'My Safety', icon: <LayoutDashboard size={18} /> },
    { path: '/scanner', label: 'Scanner', icon: <Search size={18} /> },
    { path: '/assistant', label: 'Assistant', icon: <MessageSquare size={18} /> },
    { path: '/wellness', label: 'Wellness', icon: <Heart size={18} /> },
    { path: '/moderator', label: 'Moderator', icon: <ShieldAlert size={18} /> },
    { path: '/community', label: 'Community', icon: <Users size={18} /> },
  ];

  return (
    <nav style={{
      position: 'fixed', top: 0, width: '100%', zIndex: 100,
      background: 'rgba(18, 9, 26, 0.8)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(139, 92, 246, 0.1)'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '80px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-pink))',
            borderRadius: '12px', padding: '8px', display: 'flex', color: 'white'
          }}>
            <Shield size={24} />
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 600, fontFamily: 'var(--font-heading)' }}>
            CyberGuard AI
          </span>
        </Link>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px',
                borderRadius: '99px', fontSize: '0.9rem', fontWeight: 500,
                color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                transition: 'all 0.2s'
              }}>
                {item.icon}
                {isActive && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}