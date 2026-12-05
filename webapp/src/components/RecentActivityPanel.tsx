import React from 'react';
import { Clock, Search, FileText, ShieldCheck, AlertTriangle, Trash2, ArrowRight } from 'lucide-react';
import type { AnalysisRecord } from '../types/history';
import { Link } from 'react-router-dom';

interface RecentActivityPanelProps {
  records: AnalysisRecord[];
  onDeleteRecord?: (id: string) => void;
  onClearAll?: () => void;
}

export default function RecentActivityPanel({ records, onDeleteRecord, onClearAll }: RecentActivityPanelProps) {
  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      // Format cleanly without impure render calls
      return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    } catch {
      return 'Recently';
    }
  };

  const getSeverityBadge = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return { bg: 'rgba(239, 68, 68, 0.2)', color: '#FCA5A5' };
      case 'Severe':
        return { bg: 'rgba(249, 115, 22, 0.2)', color: '#FDBA74' };
      case 'High':
        return { bg: 'rgba(245, 158, 11, 0.2)', color: '#FCD34D' };
      case 'Medium':
        return { bg: 'rgba(234, 179, 8, 0.2)', color: '#FEF08A' };
      default:
        return { bg: 'rgba(16, 185, 129, 0.2)', color: '#6EE7B7' };
    }
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Clock size={18} color="var(--accent-secondary)" />
          <h2 style={{ fontSize: '1.15rem', fontWeight: 600 }}>Recent Activity</h2>
          {records.length > 0 && (
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>({records.length})</span>
          )}
        </div>
        {records.length > 0 && onClearAll && (
          <button
            onClick={onClearAll}
            style={{ color: 'var(--text-muted)', fontSize: '0.78rem', cursor: 'pointer' }}
            title="Clear scan history"
          >
            Clear
          </button>
        )}
      </div>

      {/* Content */}
      {records.length === 0 ? (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            color: 'var(--text-muted)',
            padding: '36px 16px'
          }}
        >
          <div style={{ position: 'relative', marginBottom: '16px' }}>
            <FileText size={48} color="var(--border-standard)" />
            <Search
              size={22}
              color="var(--accent-primary)"
              style={{
                position: 'absolute',
                bottom: '-4px',
                right: '-4px',
                background: 'var(--bg-card)',
                borderRadius: '50%',
                padding: '2px'
              }}
            />
          </div>
          <h3 style={{ fontSize: '1.05rem', color: 'var(--text-main)', marginBottom: '6px' }}>
            No recent activity yet
          </h3>
          <p style={{ fontSize: '0.82rem', maxWidth: '240px', lineHeight: 1.5, marginBottom: '16px' }}>
            Scanned messages, forum comments, and threats will be cataloged here.
          </p>
          <Link
            to="/scanner"
            style={{
              fontSize: '0.82rem',
              color: 'var(--accent-primary)',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px'
            }}
          >
            Run first scan <ArrowRight size={14} />
          </Link>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', maxHeight: '420px', paddingRight: '4px' }}>
          {records.slice(0, 8).map((record) => {
            const badge = getSeverityBadge(record.result.severity);
            return (
              <div
                key={record.id}
                style={{
                  background: 'rgba(10, 4, 21, 0.4)',
                  border: '1px solid var(--border-standard)',
                  borderRadius: 'var(--radius-md)',
                  padding: '12px',
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start',
                  position: 'relative'
                }}
              >
                <div style={{ marginTop: '2px' }}>
                  {record.result.safe ? (
                    <ShieldCheck size={18} color="var(--accent-success)" />
                  ) : (
                    <AlertTriangle size={18} color="var(--accent-warning)" />
                  )}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px', gap: '8px' }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-main)' }}>
                      {record.result.categoryLabel}
                    </span>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        padding: '1px 6px',
                        borderRadius: 'var(--radius-full)',
                        background: badge.bg,
                        color: badge.color
                      }}
                    >
                      {record.result.severity}
                    </span>
                  </div>

                  <p
                    style={{
                      fontSize: '0.8rem',
                      color: 'var(--text-muted)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      marginBottom: '6px'
                    }}
                    title={record.result.text}
                  >
                    "{record.result.text}"
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    <span>{formatTime(record.createdAt)}</span>
                    <span>Risk: {record.result.overallScore}%</span>
                  </div>
                </div>

                {onDeleteRecord && (
                  <button
                    onClick={() => onDeleteRecord(record.id)}
                    style={{
                      color: 'var(--text-muted)',
                      opacity: 0.5,
                      cursor: 'pointer',
                      padding: '2px',
                      transition: 'opacity 0.2s'
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
                    onMouseLeave={(e) => (e.currentTarget.style.opacity = '0.5')}
                    title="Remove record"
                  >
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
