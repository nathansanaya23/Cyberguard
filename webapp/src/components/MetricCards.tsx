import React from 'react';
import { Shield, AlertTriangle, XCircle, Heart, Database } from 'lucide-react';
import type { HistoryStats } from '../types/history';

interface MetricCardsProps {
  stats: HistoryStats;
  onLoadSampleData?: () => void;
  onClearHistory?: () => void;
}

export default function MetricCards({ stats, onLoadSampleData, onClearHistory }: MetricCardsProps) {
  const isSample = stats.isSimulated && stats.totalScans > 0;

  const metrics = [
    {
      title: 'Total Scans',
      value: stats.totalScans.toString(),
      caption: isSample ? 'Sample records loaded' : 'Content analyzed locally',
      icon: <Shield size={22} color="var(--accent-primary)" />,
      bg: 'linear-gradient(135deg, rgba(146, 41, 232, 0.15) 0%, rgba(120, 35, 160, 0.1) 100%)',
      border: 'rgba(146, 41, 232, 0.35)'
    },
    {
      title: 'Flagged Content',
      value: stats.flaggedCount.toString(),
      caption: 'Harassment & toxicity detected',
      icon: <AlertTriangle size={22} color="var(--accent-warning)" />,
      bg: 'linear-gradient(135deg, rgba(239, 68, 68, 0.15) 0%, rgba(200, 50, 60, 0.1) 100%)',
      border: 'rgba(239, 68, 68, 0.35)'
    },
    {
      title: 'Shielded / Blocked',
      value: stats.blockedCount.toString(),
      caption: 'High-severity threats neutralized',
      icon: <XCircle size={22} color="var(--accent-info)" />,
      bg: 'linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(40, 100, 200, 0.1) 100%)',
      border: 'rgba(59, 130, 246, 0.35)'
    },
    {
      title: 'Safe Content',
      value: stats.safeCount.toString(),
      caption: 'Constructive interactions permitted',
      icon: <Heart size={22} color="var(--accent-success)" />,
      bg: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(10, 140, 100, 0.1) 100%)',
      border: 'rgba(16, 185, 129, 0.35)'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Sample Data Indicator Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <Database size={14} />
          {stats.totalScans === 0 ? (
            <span>No scan activity recorded yet. Run a scan or load sample data.</span>
          ) : isSample ? (
            <span style={{ color: 'var(--accent-secondary)' }}>
              <strong>Notice:</strong> Currently displaying demonstration sample dataset. Real test scans will append automatically.
            </span>
          ) : (
            <span style={{ color: 'var(--accent-success)' }}>
              Displaying live user test scan records.
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          {stats.totalScans === 0 && onLoadSampleData && (
            <button
              onClick={onLoadSampleData}
              style={{
                fontSize: '0.78rem',
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(146, 41, 232, 0.15)',
                color: 'var(--accent-primary)',
                border: '1px solid var(--border-standard)',
                cursor: 'pointer'
              }}
            >
              + Load Sample Records
            </button>
          )}

          {stats.totalScans > 0 && onClearHistory && (
            <button
              onClick={onClearHistory}
              style={{
                fontSize: '0.75rem',
                padding: '3px 8px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(255, 255, 255, 0.04)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border-standard)',
                cursor: 'pointer'
              }}
            >
              Clear Local Stats
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        {metrics.map((m, i) => (
          <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', position: 'relative', padding: '20px' }}>
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '12px',
                background: m.bg,
                border: `1px solid ${m.border}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '14px',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)'
              }}
            >
              {m.icon}
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '4px' }}>{m.title}</div>
            <div
              style={{
                fontSize: '2.4rem',
                fontWeight: 700,
                marginBottom: '6px',
                lineHeight: 1,
                background: 'linear-gradient(135deg, var(--text-main) 0%, rgba(245, 241, 255, 0.8) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text'
              }}
            >
              {m.value}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{m.caption}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
