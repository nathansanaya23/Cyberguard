import React, { useState } from 'react';
import {
  Heart,
  ShieldCheck,
  AlertTriangle,
  Info,
  Calendar,
  Award,
  TrendingDown,
  UserCheck
} from 'lucide-react';
import type { ToxicExposurePoint, WellnessSafetyDigest } from '../types/wellness';
import { settingsService } from '../services/SettingsService';
import type { ChildProfile } from '../types/settings';

const WEEKLY_DATA: ToxicExposurePoint[] = [
  { date: '2026-11-17', dayName: 'Mon', blockedCount: 4, safeCount: 52, exposureIndex: 12 },
  { date: '2026-11-18', dayName: 'Tue', blockedCount: 6, safeCount: 48, exposureIndex: 18 },
  { date: '2026-11-19', dayName: 'Wed', blockedCount: 2, safeCount: 64, exposureIndex: 6 },
  { date: '2026-11-20', dayName: 'Thu', blockedCount: 8, safeCount: 40, exposureIndex: 24 },
  { date: '2026-11-21', dayName: 'Fri', blockedCount: 3, safeCount: 70, exposureIndex: 8 },
  { date: '2026-11-22', dayName: 'Sat', blockedCount: 1, safeCount: 85, exposureIndex: 4 },
  { date: '2026-11-23', dayName: 'Sun', blockedCount: 4, safeCount: 62, exposureIndex: 11 }
];

const DIGEST: WellnessSafetyDigest = {
  period: 'Last 7 Days',
  totalInteractionsMonitored: 449,
  threatsNeutralized: 28,
  harassmentShielded: 19,
  hateSpeechBlocked: 5,
  digitalWellbeingRating: 'Excellent',
  safetyStreakDays: 14,
  activeProtectionProfile: 'Student Safe Guard'
};

export default function Wellness() {
  const [selectedDay, setSelectedDay] = useState<ToxicExposurePoint>(WEEKLY_DATA[WEEKLY_DATA.length - 1]);
  const [settings, setSettings] = useState(settingsService.getSettings());

  const handleProfileChange = (p: ChildProfile) => {
    const updated = settingsService.saveSettings({ childProfile: p });
    setSettings(updated);
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 700 }}>Mental Wellness Dashboard</h1>
            <span className="badge-preview">Preview Interface</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
            Monitor your digital exposure history, review safety digests, and maintain a calm online experience.
          </p>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.35)',
          padding: '6px 14px', borderRadius: 'var(--radius-full)', color: '#6EE7B7', fontSize: '0.85rem', fontWeight: 600
        }}>
          <Award size={16} /> {DIGEST.safetyStreakDays}-Day Protection Streak
        </div>
      </div>

      {/* Mandatory Clinical Disclaimer Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '14px 18px',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(59, 130, 246, 0.08)',
          border: '1px solid rgba(59, 130, 246, 0.25)',
          color: 'var(--text-muted)',
          fontSize: '0.85rem',
          lineHeight: 1.5
        }}
      >
        <Info size={18} color="var(--accent-info)" style={{ flexShrink: 0 }} />
        <span>
          <strong style={{ color: 'var(--text-main)' }}>Non-Clinical Notice:</strong> CyberGuard AI wellness metrics provide informational digital exposure trends based on flagged comment counts. These metrics do not constitute psychological, psychiatric, or clinical advice.
        </span>
      </div>

      {/* ── SAFETY DIGEST CARDS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Wellbeing Rating</span>
            <div style={{ background: 'rgba(16, 185, 129, 0.15)', padding: '6px', borderRadius: '8px' }}>
              <Heart size={18} color="var(--accent-success)" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--accent-success)', marginBottom: '4px' }}>
            {DIGEST.digitalWellbeingRating}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            94% of interactions remained constructive
          </div>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Harassment Shielded</span>
            <div style={{ background: 'rgba(236, 53, 164, 0.15)', padding: '6px', borderRadius: '8px' }}>
              <AlertTriangle size={18} color="var(--accent-secondary)" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
            {DIGEST.harassmentShielded} items
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--accent-secondary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <TrendingDown size={14} /> 24% lower exposure than last week
          </div>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Threats Neutralized</span>
            <div style={{ background: 'rgba(146, 41, 232, 0.15)', padding: '6px', borderRadius: '8px' }}>
              <ShieldCheck size={18} color="var(--accent-primary)" />
            </div>
          </div>
          <div style={{ fontSize: '1.8rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px' }}>
            {DIGEST.threatsNeutralized}
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Blocked before reaching your attention
          </div>
        </div>

        <div className="card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Active Protection Profile</span>
            <div style={{ background: 'rgba(56, 189, 248, 0.15)', padding: '6px', borderRadius: '8px' }}>
              <UserCheck size={18} color="#38BDF8" />
            </div>
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '4px', textTransform: 'capitalize' }}>
            {settings.childProfile} Mode
          </div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Threshold: {settings.sensitivity}% sensitivity
          </div>
        </div>
      </div>

      {/* ── WEEKLY TOXIC EXPOSURE HISTORY (VISUAL CHART) ── */}
      <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Calendar size={18} color="var(--accent-primary)" /> Weekly Exposure History ({DIGEST.period})
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Click any day bar to inspect shielded encounters vs safe interactions
            </p>
          </div>

          <div style={{ display: 'flex', gap: '16px', fontSize: '0.82rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--accent-success)' }} />
              <span style={{ color: 'var(--text-muted)' }}>Safe Interactions</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--accent-secondary)' }} />
              <span style={{ color: 'var(--text-muted)' }}>Shielded / Blurred</span>
            </div>
          </div>
        </div>

        {/* Visual Bar Columns */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gap: '16px',
          alignItems: 'flex-end',
          minHeight: '200px',
          padding: '20px 0 10px',
          borderBottom: '1px solid var(--border-standard)'
        }}>
          {WEEKLY_DATA.map((day) => {
            const isSelected = selectedDay.date === day.date;
            const safeHeight = Math.round((day.safeCount / 90) * 140);
            const blockedHeight = Math.max(12, Math.round((day.blockedCount / 10) * 45));

            return (
              <div
                key={day.date}
                onClick={() => setSelectedDay(day)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '8px',
                  cursor: 'pointer'
                }}
              >
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  width: '100%',
                  maxWidth: '48px',
                  padding: '4px',
                  borderRadius: '8px',
                  background: isSelected ? 'rgba(146, 41, 232, 0.2)' : 'transparent',
                  border: isSelected ? '1px solid var(--border-active)' : '1px solid transparent',
                  transition: 'all 0.2s'
                }}>
                  {/* Blocked portion */}
                  <div
                    style={{
                      width: '100%',
                      height: `${blockedHeight}px`,
                      borderRadius: '4px 4px 0 0',
                      background: 'linear-gradient(180deg, var(--accent-secondary) 0%, rgba(236, 53, 164, 0.6) 100%)',
                      boxShadow: isSelected ? '0 0 12px rgba(236, 53, 164, 0.4)' : 'none'
                    }}
                    title={`${day.blockedCount} blocked threats`}
                  />
                  {/* Safe portion */}
                  <div
                    style={{
                      width: '100%',
                      height: `${safeHeight}px`,
                      borderRadius: '0 0 4px 4px',
                      background: 'linear-gradient(180deg, rgba(16, 185, 129, 0.8) 0%, rgba(16, 185, 129, 0.3) 100%)'
                    }}
                    title={`${day.safeCount} safe interactions`}
                  />
                </div>
                <span style={{ fontSize: '0.8rem', fontWeight: isSelected ? 700 : 500, color: isSelected ? 'var(--text-main)' : 'var(--text-muted)' }}>
                  {day.dayName}
                </span>
              </div>
            );
          })}
        </div>

        {/* Selected Day Breakdown */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px', background: 'rgba(0, 0, 0, 0.25)', borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-standard)', flexWrap: 'wrap', gap: '12px'
        }}>
          <div>
            <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
              Breakdown for {selectedDay.dayName} ({selectedDay.date}):
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Exposure Index: <strong>{selectedDay.exposureIndex}%</strong> (Low Risk)
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px' }}>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Safe Monitored</span>
              <div style={{ fontWeight: 700, color: 'var(--accent-success)' }}>{selectedDay.safeCount} items</div>
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Shielded Content</span>
              <div style={{ fontWeight: 700, color: 'var(--accent-secondary)' }}>{selectedDay.blockedCount} items</div>
            </div>
          </div>
        </div>
      </div>

      {/* ── CHILD / STUDENT PROTECTION MODE SWITCHER ── */}
      <div className="card" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Child & Student Protection Profiles</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              Enforce higher sensitivity thresholds and automatic blur for young learners
            </p>
          </div>
          <span className="badge-preview">Family Safe</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
          {[
            { id: 'standard', title: 'Standard Profile', desc: 'Balanced moderation for adult users. Default thresholds.' },
            { id: 'student', title: 'Student Profile (Active)', desc: 'Heightened filtering for study forums and school research.' },
            { id: 'teen', title: 'Teenager Guard', desc: 'Strict cyberbullying, body shaming, and harassment shielding.' },
            { id: 'child', title: 'Child Safe Mode', desc: 'Maximum filtering: hide all mild profanity, violence, and adult content.' }
          ].map((prof) => (
            <div
              key={prof.id}
              onClick={() => handleProfileChange(prof.id as ChildProfile)}
              style={{
                padding: '16px',
                borderRadius: 'var(--radius-md)',
                border: `1px solid ${settings.childProfile === prof.id ? 'var(--border-active)' : 'var(--border-standard)'}`,
                background: settings.childProfile === prof.id
                  ? 'linear-gradient(135deg, rgba(146, 41, 232, 0.25) 0%, rgba(236, 53, 164, 0.15) 100%)'
                  : 'rgba(0, 0, 0, 0.25)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              <div style={{ fontWeight: 600, fontSize: '0.92rem', color: settings.childProfile === prof.id ? 'var(--text-main)' : 'var(--text-muted)', marginBottom: '4px' }}>
                {prof.title}
              </div>
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>{prof.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
