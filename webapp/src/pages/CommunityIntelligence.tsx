import React, { useState } from 'react';
import {
  AlertOctagon,
  Globe,
  Info,
  TrendingUp
} from 'lucide-react';
import type { CommunityHealthScore, ToxicEventAlert } from '../types/community';

const HEALTH_DATA: CommunityHealthScore = {
  overallScore: 86,
  status: 'Thriving',
  toxicityRate: 2.8,
  harassmentRate: 1.1,
  hateSpeechRate: 0.2,
  spamRate: 3.4,
  activeDiscussionsCount: 1420,
  flaggedThreadsCount: 14
};

const ACTIVE_ALERTS: ToxicEventAlert[] = [
  {
    id: 'evt-1',
    title: 'Potential Brigading Influx Detected',
    type: 'brigading',
    severity: 'High',
    targetCommunity: 'r/climate-action',
    detectedAt: '18 minutes ago',
    description: 'Abnormal 380% surge in newly created accounts posting coordinated dismissive comments.',
    indicators: ['New account creation spike', 'Synchronized messaging', 'Cross-platform referral cluster'],
    recommendedAction: 'Engage Rate-Limiting Shield & Require Account Age > 7 Days',
    isMitigated: false
  },
  {
    id: 'evt-2',
    title: 'Viral Toxic Escalation in Discussion Thread',
    type: 'viral_toxic_thread',
    severity: 'Medium',
    targetCommunity: '#tech-architecture-general',
    detectedAt: '42 minutes ago',
    description: 'Thread health deteriorated from 🟢 Healthy to 🔴 Toxic following contentious compiler debate.',
    indicators: ['Personal attack frequency > 6/min', 'Escalating sarcasm', 'Thread heat score 89/100'],
    recommendedAction: 'Activate AI Mediation Assistant & De-escalate',
    isMitigated: true
  }
];

export default function CommunityIntelligence() {
  const [alerts, setAlerts] = useState<ToxicEventAlert[]>(ACTIVE_ALERTS);

  const toggleMitigate = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isMitigated: !a.isMitigated } : a))
    );
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 700 }}>Community Intelligence</h1>
            <span className="badge-preview">Preview & Early Warning</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
            Macro-level health scoring, coordinated attack detection, and community toxicity pulse.
          </p>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'rgba(146, 41, 232, 0.15)', border: '1px solid rgba(146, 41, 232, 0.35)',
          padding: '6px 14px', borderRadius: 'var(--radius-full)', color: 'var(--accent-primary)', fontSize: '0.85rem', fontWeight: 600
        }}>
          <Globe size={16} /> 1,420 Active Discussions Monitored
        </div>
      </div>

      {/* Predictive Analytics Disclosure Banner */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '12px', padding: '14px 18px',
        borderRadius: 'var(--radius-md)', background: 'rgba(245, 158, 11, 0.08)',
        border: '1px solid rgba(245, 158, 11, 0.25)', color: 'var(--text-muted)', fontSize: '0.85rem'
      }}>
        <Info size={18} color="#F59E0B" style={{ flexShrink: 0 }} />
        <span>
          <strong style={{ color: 'var(--text-main)' }}>Demonstration Interface Notice:</strong> Community metrics and forecasts below represent simulated telemetry. Predictive trend forecasting models are scheduled for full deployment in future phases.
        </span>
      </div>

      {/* ── SECTION 1: COMMUNITY HEALTH SCORE ── */}
      <div className="card" style={{ padding: '28px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '32px', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <div style={{
            width: '90px', height: '90px', borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(146, 41, 232, 0.15) 100%)',
            border: '2px solid rgba(16, 185, 129, 0.4)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
          }}>
            <div style={{ fontSize: '1.9rem', fontWeight: 800, color: 'var(--accent-success)', lineHeight: 1 }}>
              {HEALTH_DATA.overallScore}
            </div>
            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>out of 100</div>
          </div>
          <div>
            <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
              Overall Health: {HEALTH_DATA.status}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Community toxicity remains well below the 5% escalation threshold.
            </p>
          </div>
        </div>

        {/* Breakdown Rates */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Toxicity Rate</span>
              <span style={{ fontWeight: 600, color: '#6EE7B7' }}>{HEALTH_DATA.toxicityRate}%</span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${HEALTH_DATA.toxicityRate * 10}%`, background: 'var(--accent-success)' }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Harassment Rate</span>
              <span style={{ fontWeight: 600, color: '#6EE7B7' }}>{HEALTH_DATA.harassmentRate}%</span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${HEALTH_DATA.harassmentRate * 10}%`, background: 'var(--accent-success)' }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Hate Speech</span>
              <span style={{ fontWeight: 600, color: '#6EE7B7' }}>{HEALTH_DATA.hateSpeechRate}%</span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${HEALTH_DATA.hateSpeechRate * 10}%`, background: 'var(--accent-success)' }} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-muted)' }}>Spam & Bot Influx</span>
              <span style={{ fontWeight: 600, color: '#FCD34D' }}>{HEALTH_DATA.spamRate}%</span>
            </div>
            <div style={{ height: '6px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '3px', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${HEALTH_DATA.spamRate * 10}%`, background: '#F59E0B' }} />
            </div>
          </div>
        </div>
      </div>

      {/* ── SECTION 2: EARLY WARNING TOXIC EVENT ALERTS ── */}
      <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertOctagon size={20} color="var(--accent-warning)" /> Coordinated Campaign & Abuse Alerts
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Detects brigading, dogpiling, and coordinated toxic raids across discussions
            </p>
          </div>
          <span className="badge-preview">Real-time Monitor</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {alerts.map((alert) => (
            <div
              key={alert.id}
              style={{
                padding: '18px',
                borderRadius: 'var(--radius-md)',
                background: alert.isMitigated
                  ? 'rgba(16, 185, 129, 0.05)'
                  : 'linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(20, 10, 35, 0.8) 100%)',
                border: `1px solid ${alert.isMitigated ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.35)'}`,
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: '4px',
                      background: alert.isMitigated ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                      color: alert.isMitigated ? '#6EE7B7' : '#FCA5A5'
                    }}
                  >
                    {alert.severity} Risk
                  </span>
                  <span style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-main)' }}>
                    {alert.title}
                  </span>
                </div>

                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Target: <strong>{alert.targetCommunity}</strong> · {alert.detectedAt}
                </span>
              </div>

              <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.5 }}>
                {alert.description}
              </p>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Signatures:</span>
                {alert.indicators.map((ind, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: '0.75rem',
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      background: 'rgba(255, 255, 255, 0.05)',
                      border: '1px solid var(--border-standard)',
                      color: 'var(--text-muted)'
                    }}
                  >
                    {ind}
                  </span>
                ))}
              </div>

              <div style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                borderTop: '1px solid var(--border-standard)', paddingTop: '10px', flexWrap: 'wrap', gap: '8px'
              }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--accent-secondary)' }}>
                  Recommended Action: <strong>{alert.recommendedAction}</strong>
                </span>

                <button
                  onClick={() => toggleMitigate(alert.id)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 'var(--radius-full)',
                    background: alert.isMitigated ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    border: `1px solid ${alert.isMitigated ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`,
                    color: alert.isMitigated ? '#6EE7B7' : '#FCA5A5',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  {alert.isMitigated ? '✓ Mitigated' : 'Apply Rate-Limiting Mitigation'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── SECTION 3: TOXICITY TREND FORECASTING (PLANNED PREVIEW) ── */}
      <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={20} color="var(--accent-primary)" /> Toxicity Pulse & Trend Forecasting
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Predictive models map potential toxicity spikes across scheduled community events
            </p>
          </div>
          <span style={{
            fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px',
            borderRadius: 'var(--radius-full)', background: 'rgba(245, 158, 11, 0.15)', color: '#FCD34D',
            border: '1px solid rgba(245, 158, 11, 0.3)'
          }}>
            Planned Capability (Phase 3)
          </span>
        </div>

        <div style={{
          padding: '24px',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(0, 0, 0, 0.3)',
          border: '1px solid var(--border-standard)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '20px'
        }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Upcoming High-Risk Window</div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-main)' }}>Friday 18:00 - 22:00 UTC</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--accent-secondary)' }}>Weekend tournament activity</div>
          </div>

          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>High-Risk Discussion Topic</div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--text-main)' }}>Political & Crypto Threads</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Historical 4.2x escalation multiplier</div>
          </div>

          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Auto-Defense Readiness</div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent-success)' }}>Active (Shield Armed)</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Smart throttling standing by</div>
          </div>
        </div>
      </div>
    </div>
  );
}
