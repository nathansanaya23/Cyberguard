import { useState, useEffect } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Settings as SettingsIcon,
  ExternalLink,
  Sliders,
  Eye,
  EyeOff,
  AlertTriangle
} from 'lucide-react';
import type { ExtensionSettings, PageStats, ProtectionMode } from '../shared/types';
import { DEFAULT_EXTENSION_SETTINGS, DEFAULT_PAGE_STATS } from '../shared/types';

export default function Popup() {
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_EXTENSION_SETTINGS);
  const [stats, setStats] = useState<PageStats>(DEFAULT_PAGE_STATS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Fetch settings from service worker
    chrome.runtime.sendMessage({ type: 'GET_SETTINGS' }, (response) => {
      if (response && response.settings) {
        setSettings(response.settings);
      }
      setLoading(false);
    });

    // 2. Fetch page stats for active tab
    chrome.runtime.sendMessage({ type: 'GET_PAGE_STATS' }, (response) => {
      if (response && response.stats) {
        setStats(response.stats);
      }
    });
  }, []);

  const updateSettings = (partial: Partial<ExtensionSettings>) => {
    const updated = { ...settings, ...partial };
    setSettings(updated);
    chrome.runtime.sendMessage({
      type: 'SAVE_SETTINGS',
      payload: { settings: updated }
    });
  };

  const handleOpenDashboard = () => {
    chrome.runtime.sendMessage({ type: 'OPEN_DASHBOARD' });
  };

  const handleOpenOptions = () => {
    chrome.runtime.openOptionsPage();
  };

  if (loading) {
    return (
      <div className="popup-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <span style={{ fontSize: '13px', color: '#A78BFA' }}>Loading CyberGuard AI...</span>
      </div>
    );
  }

  const isSupportedPlatform = stats.platform === 'reddit' || stats.platform === 'youtube' || stats.platform === 'bluesky';

  return (
    <div className="popup-container">
      {/* Header */}
      <div className="popup-header">
        <div className="brand-title">
          <Shield size={18} color="#8B5CF6" />
          <span>CyberGuard AI</span>
          <span className="brand-badge">MV3 Shield</span>
        </div>
        <button
          onClick={handleOpenOptions}
          style={{ background: 'none', border: 'none', color: '#9CA3AF', cursor: 'pointer', padding: '4px' }}
          title="Open Extension Options"
        >
          <SettingsIcon size={16} />
        </button>
      </div>

      {/* Master Toggle Card */}
      <div className="master-card">
        <div>
          <div style={{ fontSize: '13px', fontWeight: 600, color: '#FDFBF7' }}>
            {settings.protectionEnabled ? 'Protection Active' : 'Protection Paused'}
          </div>
          <div style={{ fontSize: '11px', color: settings.protectionEnabled ? '#6EE7B7' : '#9CA3AF' }}>
            {settings.protectionEnabled ? 'AI Shield actively guarding page' : 'Content shielding is disabled'}
          </div>
        </div>
        <label className="toggle-switch">
          <input
            type="checkbox"
            checked={settings.protectionEnabled}
            onChange={(e) => updateSettings({ protectionEnabled: e.target.checked })}
          />
          <span className="slider"></span>
        </label>
      </div>

      {/* Platform & Page Detection Banner */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.04)',
        border: '1px solid var(--border-standard)',
        borderRadius: 'var(--radius-sm)',
        padding: '8px 12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontSize: '11px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {isSupportedPlatform ? (
            <ShieldCheck size={14} color="#6EE7B7" />
          ) : (
            <ShieldAlert size={14} color="#F59E0B" />
          )}
          <span style={{ color: '#FDFBF7', textTransform: 'capitalize', fontWeight: 600 }}>
            {stats.platform !== 'unknown' ? `${stats.platform} Protected` : 'General Web Page'}
          </span>
        </div>
        <span style={{
          fontSize: '10px',
          color: isSupportedPlatform ? '#C4B5FD' : '#9CA3AF',
          background: isSupportedPlatform ? 'rgba(139, 92, 246, 0.2)' : 'rgba(255, 255, 255, 0.06)',
          padding: '2px 8px',
          borderRadius: '9999px'
        }}>
          {isSupportedPlatform ? 'Live Adapter Active' : 'Standby Mode'}
        </span>
      </div>

      {/* Real-time Statistics */}
      <div className="stat-grid">
        <div className="stat-box">
          <span className="stat-value">{stats.analyzedCount}</span>
          <span className="stat-label">Total Elements Analyzed</span>
        </div>
        <div className="stat-box">
          <span className="stat-value" style={{ color: stats.flaggedCount > 0 ? '#FDA4AF' : '#6EE7B7' }}>
            {stats.flaggedCount}
          </span>
          <span className="stat-label">Harmful Items Filtered</span>
        </div>
      </div>

      {/* Protection Mode Selector */}
      <div className="control-group">
        <label className="control-label">
          <span>Filtering Mode</span>
          <span style={{ color: '#C4B5FD', textTransform: 'capitalize' }}>{settings.protectionMode}</span>
        </label>
        <div className="mode-selector">
          {(['blur', 'hide', 'warning'] as ProtectionMode[]).map((mode) => (
            <button
              key={mode}
              className={`mode-btn ${settings.protectionMode === mode ? 'active' : ''}`}
              onClick={() => updateSettings({ protectionMode: mode })}
            >
              {mode === 'blur' && <EyeOff size={11} style={{ marginRight: '4px', verticalAlign: 'middle' }} />}
              {mode === 'hide' && <Eye size={11} style={{ marginRight: '4px', verticalAlign: 'middle' }} />}
              {mode === 'warning' && <AlertTriangle size={11} style={{ marginRight: '4px', verticalAlign: 'middle' }} />}
              {mode.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Sensitivity Slider */}
      <div className="control-group">
        <div className="control-label">
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Sliders size={12} /> Sensitivity
          </span>
          <span style={{ color: '#C4B5FD' }}>{settings.sensitivity}%</span>
        </div>
        <input
          type="range"
          min="1"
          max="100"
          value={settings.sensitivity}
          onChange={(e) => updateSettings({ sensitivity: Number(e.target.value) })}
          className="range-slider"
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#9CA3AF' }}>
          <span>Lenient (Low)</span>
          <span>Balanced</span>
          <span>Strict (High)</span>
        </div>
      </div>

      {/* Dashboard Shortcut Button */}
      <button className="btn-dashboard" onClick={handleOpenDashboard}>
        <span>Open CyberGuard Studio</span>
        <ExternalLink size={13} />
      </button>
    </div>
  );
}
