import React, { useState, useEffect } from 'react';
import { Moon, User, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';

interface TopHeaderProps {
  onToggleSidebar?: () => void;
}

type EngineStatus = 'checking' | 'online' | 'offline';

export default function TopHeader({ onToggleSidebar }: TopHeaderProps) {
  const [themeNotif, setThemeNotif] = useState(false);
  const [engineStatus, setEngineStatus] = useState<EngineStatus>('checking');

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    fetch('http://localhost:4000/api/health', { signal: controller.signal })
      .then((res) => {
        if (!cancelled) setEngineStatus(res.ok ? 'online' : 'offline');
      })
      .catch(() => {
        if (!cancelled) setEngineStatus('offline');
      })
      .finally(() => clearTimeout(timer));
    return () => {
      cancelled = true;
      clearTimeout(timer);
      controller.abort();
    };
  }, []);

  const handleThemeClick = () => {
    setThemeNotif(true);
    setTimeout(() => setThemeNotif(false), 2000);
  };

  return (
    <div
      style={{
        height: '64px',
        borderBottom: '1px solid var(--border-elevated)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 24px',
        background: 'linear-gradient(180deg, rgba(12, 6, 24, 0.85) 0%, rgba(10, 4, 21, 0.95) 100%)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        position: 'sticky',
        top: 0,
        zIndex: 20
      }}
    >
      {/* Left: Mobile hamburger & breadcrumb/app title */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
            className="mobile-header-hamburger"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-main)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '6px',
              borderRadius: '8px',
              cursor: 'pointer'
            }}
            aria-label="Toggle Navigation Sidebar"
          >
            <Menu size={22} />
          </button>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          <span style={{ color: 'var(--text-main)', fontWeight: 600 }}>CyberGuard AI</span>
          <span>/</span>
          <span>Phase 1 Web Application</span>
        </div>
      </div>

      {/* Right: Status Pills & User Profile */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
        {themeNotif && (
          <span style={{ fontSize: '0.78rem', color: 'var(--accent-secondary)' }}>
            Deep Plum Dark Theme (Active)
          </span>
        )}

        {/* Engine Status Pill — reflects detection backend, independent of live data sources */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background:
              engineStatus === 'online'
                ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.12) 0%, rgba(16, 140, 100, 0.08) 100%)'
                : 'linear-gradient(135deg, rgba(236, 53, 164, 0.12) 0%, rgba(146, 41, 232, 0.08) 100%)',
            border: `1px solid ${
              engineStatus === 'online' ? 'rgba(16, 185, 129, 0.35)' : 'rgba(236, 53, 164, 0.35)'
            }`,
            padding: '4px 12px',
            borderRadius: 'var(--radius-full)',
            boxShadow:
              engineStatus === 'online'
                ? '0 2px 8px rgba(16, 185, 129, 0.15)'
                : '0 2px 8px rgba(236, 53, 164, 0.15)'
          }}
          title={
            engineStatus === 'online'
              ? 'Detection backend connected (localhost:4000). Live data sources like Bluesky are independent of this status.'
              : engineStatus === 'checking'
                ? 'Checking detection backend status…'
                : 'Detection backend offline — running local heuristic engine. Live data sources like Bluesky may still return real posts.'
          }
        >
          <div
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background:
                engineStatus === 'online' ? 'var(--accent-success)' : 'var(--accent-secondary)',
              boxShadow:
                engineStatus === 'online'
                  ? '0 0 8px rgba(16, 185, 129, 0.6)'
                  : '0 0 8px rgba(236, 53, 164, 0.6)'
            }}
          />
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: engineStatus === 'online' ? '#6EE7B7' : 'var(--accent-secondary)',
              letterSpacing: '0.5px'
            }}
          >
            {engineStatus === 'online' ? 'BACKEND ONLINE' : engineStatus === 'checking' ? 'CHECKING…' : 'LOCAL DEMO ENGINE'}
          </span>
        </div>

        {/* Ambient Dark Theme toggle button */}
        <button
          onClick={handleThemeClick}
          style={{
            color: 'var(--text-muted)',
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid var(--border-standard)',
            padding: '8px',
            borderRadius: '8px',
            transition: 'all 0.2s',
            cursor: 'pointer'
          }}
          title="Theme: Premium Deep Plum (CyberGuard Signature Palette)"
        >
          <Moon size={18} />
        </button>

        {/* User profile avatar link */}
        <Link
          to="/settings"
          style={{
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(146, 41, 232, 0.2) 0%, rgba(236, 53, 164, 0.15) 100%)',
            border: '1px solid var(--border-elevated)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
          title="User Profile & Settings"
        >
          <User size={18} color="var(--text-main)" />
        </Link>
      </div>
    </div>
  );
}
