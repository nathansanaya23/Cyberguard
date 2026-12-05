import React, { useState, useEffect } from 'react';
import { Sparkles, Sliders, ShieldCheck, ShieldAlert } from 'lucide-react';
import { settingsService } from '../services/SettingsService';
import type { UserSettings } from '../types/settings';

export default function WelcomeSection() {
  const [settings, setSettings] = useState<UserSettings>(settingsService.getSettings());

  useEffect(() => {
    const unsubscribe = settingsService.subscribe((newSettings) => {
      setSettings(newSettings);
    });
    return unsubscribe;
  }, []);

  const handleToggleShield = () => {
    settingsService.saveSettings({ masterSafeBrowsing: !settings.masterSafeBrowsing });
  };

  const handleSensitivityChange = (val: number) => {
    settingsService.saveSettings({ sensitivity: val });
  };

  const getSensitivityLabel = (val: number) => {
    if (val < 33) return 'Low';
    if (val < 66) return 'Medium';
    return 'High';
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '24px' }}>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
          <h1 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', display: 'flex', alignItems: 'center', gap: '12px' }}>
            Good Day, Sanaya <Sparkles size={28} color="var(--accent-primary)" />
          </h1>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(146, 41, 232, 0.15)',
              color: 'var(--accent-primary)',
              border: '1px solid var(--border-standard)'
            }}
          >
            Profile: {settings.childProfile.toUpperCase()}
          </span>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
          Your digital environment is monitored locally. Your internet. Your rules. Your safety.
        </p>
      </div>

      <div className="card" style={{ display: 'flex', gap: '28px', padding: '18px 28px', flexWrap: 'wrap' }}>
        {/* Master Safe Browsing Shield */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: settings.masterSafeBrowsing
                ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(146, 41, 232, 0.1) 100%)'
                : 'rgba(239, 68, 68, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: `1px solid ${settings.masterSafeBrowsing ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
            }}
          >
            {settings.masterSafeBrowsing ? (
              <ShieldCheck size={24} color="var(--accent-success)" />
            ) : (
              <ShieldAlert size={24} color="var(--accent-warning)" />
            )}
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '1rem', marginBottom: '2px' }}>Master Safe Browsing</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '6px' }}>
              {settings.masterSafeBrowsing ? 'Local AI Shield Active' : 'Protection Paused'}
            </div>
            <button
              onClick={handleToggleShield}
              style={{
                width: '44px',
                height: '24px',
                borderRadius: '99px',
                background: settings.masterSafeBrowsing
                  ? 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))'
                  : 'rgba(60, 40, 80, 0.6)',
                position: 'relative',
                transition: 'all 0.3s',
                border: settings.masterSafeBrowsing
                  ? '1px solid rgba(220, 180, 255, 0.4)'
                  : '1px solid var(--border-standard)',
                cursor: 'pointer'
              }}
              title="Toggle Master Shield"
            >
              <div
                style={{
                  width: '18px',
                  height: '18px',
                  background: 'white',
                  borderRadius: '50%',
                  position: 'absolute',
                  top: '2px',
                  left: settings.masterSafeBrowsing ? '23px' : '3px',
                  transition: 'all 0.3s',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                }}
              />
            </button>
          </div>
        </div>

        <div style={{ width: '1px', background: 'var(--border-elevated)' }} className="divider-vertical" />

        {/* AI Sensitivity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div
            style={{
              width: '46px',
              height: '46px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(236, 53, 164, 0.15) 0%, rgba(180, 45, 120, 0.1) 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(236, 53, 164, 0.35)',
              boxShadow: '0 2px 8px rgba(236, 53, 164, 0.2)'
            }}
          >
            <Sliders size={22} color="var(--accent-secondary)" />
          </div>
          <div style={{ width: '150px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Sensitivity</span>
              <span style={{ color: 'var(--accent-secondary)', fontSize: '0.85rem', fontWeight: 600 }}>
                {getSensitivityLabel(settings.sensitivity)} ({settings.sensitivity}%)
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={settings.sensitivity}
              onChange={(e) => handleSensitivityChange(parseInt(e.target.value))}
              style={{
                width: '100%',
                height: '6px',
                borderRadius: '3px',
                background: 'linear-gradient(90deg, rgba(60, 40, 80, 0.8) 0%, rgba(100, 40, 100, 0.8) 100%)',
                outline: 'none',
                cursor: 'pointer'
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
