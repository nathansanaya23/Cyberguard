import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Shield,
  Lock,
  Trash2,
  RotateCcw,
  Check,
  Globe,
  Key,
  Video,
  MessageSquare,
  Eye,
  EyeOff,
  RefreshCw,
  ExternalLink,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { settingsService } from '../services/SettingsService';
import { historyService } from '../services/HistoryService';
import { integrationService } from '../services/IntegrationService';
import { apiConfigService } from '../services/ApiConfigService';
import { youtubeService } from '../services/YouTubeService';
import { redditService } from '../services/RedditService';
import type { UserSettings, ProtectionMode, ChildProfile } from '../types/settings';
import type { ApiKeysConfig } from '../types/integrations';

export default function Settings() {
  const [settings, setSettings] = useState<UserSettings>(settingsService.getSettings());
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [historyCleared, setHistoryCleared] = useState(false);
  const [stats, setStats] = useState(historyService.getStats());
  const systemStatus = integrationService.getStatus();

  // External API keys state
  const [apiKeys, setApiKeys] = useState<ApiKeysConfig>(apiConfigService.getKeys());
  const [showYouTubeKey, setShowYouTubeKey] = useState(false);
  const [showRedditSecret, setShowRedditSecret] = useState(false);
  const [testingYouTube, setTestingYouTube] = useState(false);
  const [youtubeStatus, setYoutubeStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [testingReddit, setTestingReddit] = useState(false);
  const [redditStatus, setRedditStatus] = useState<{ success: boolean; message: string } | null>(null);
  const [apiKeysSaved, setApiKeysSaved] = useState(false);

  const handleSaveApiKeys = () => {
    apiConfigService.saveKeys(apiKeys);
    setApiKeysSaved(true);
    setTimeout(() => setApiKeysSaved(false), 2500);
  };

  const handleTestYouTube = async () => {
    setTestingYouTube(true);
    setYoutubeStatus(null);
    try {
      const res = await youtubeService.testConnection(apiKeys.youtubeApiKey);
      setYoutubeStatus(res);
    } catch {
      setYoutubeStatus({ success: false, message: 'Connection test failed. Check network or API key.' });
    } finally {
      setTestingYouTube(false);
    }
  };

  const handleTestReddit = async () => {
    setTestingReddit(true);
    setRedditStatus(null);
    try {
      const res = await redditService.testConnection({
        clientId: apiKeys.redditClientId,
        clientSecret: apiKeys.redditClientSecret,
        userAgent: apiKeys.redditUserAgent
      });
      setRedditStatus(res);
    } catch {
      setRedditStatus({ success: false, message: 'Connection test failed. Check credentials or network.' });
    } finally {
      setTestingReddit(false);
    }
  };

  useEffect(() => {
    const unsub = settingsService.subscribe((updated) => {
      setSettings(updated);
    });
    return unsub;
  }, []);

  const updateField = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    const updated = settingsService.saveSettings({ [key]: value });
    setSettings(updated);
    flashSuccess();
  };

  const flashSuccess = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleResetSettings = () => {
    const reset = settingsService.resetSettings();
    setSettings(reset);
    flashSuccess();
  };

  const handleClearHistory = () => {
    historyService.clearHistory();
    setStats(historyService.getStats());
    setHistoryCleared(true);
    setTimeout(() => setHistoryCleared(false), 2500);
  };

  const setProfilePreset = (profile: ChildProfile) => {
    let sensitivity = 50;
    let mode: ProtectionMode = 'blur';

    if (profile === 'child' || profile === 'strict') {
      sensitivity = 85;
      mode = 'hide';
    } else if (profile === 'student' || profile === 'teen') {
      sensitivity = 65;
      mode = 'blur';
    } else {
      sensitivity = 45;
      mode = 'blur';
    }

    settingsService.saveSettings({
      childProfile: profile,
      sensitivity,
      protectionMode: mode
    });
    flashSuccess();
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
      {/* Page Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 700, marginBottom: '6px' }}>Safety & Privacy Settings</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
            Customize filtering thresholds, choose protection modes, and manage your private on-device history.
          </p>
        </div>

        {saveSuccess && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.35)',
            color: 'var(--accent-success)', padding: '8px 16px', borderRadius: 'var(--radius-full)',
            fontSize: '0.85rem', fontWeight: 600
          }}>
            <Check size={16} /> Preferences Saved Locally
          </div>
        )}
      </div>

      {/* Extension vs Local Distinction Banner */}
      <div
        className="card"
        style={{
          background: 'linear-gradient(135deg, rgba(146, 41, 232, 0.12) 0%, rgba(35, 18, 55, 0.6) 100%)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          padding: '20px 24px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <div style={{ background: 'rgba(146, 41, 232, 0.2)', padding: '10px', borderRadius: '12px', border: '1px solid var(--border-standard)' }}>
            <Globe size={22} color="var(--accent-primary)" />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '1rem', color: 'var(--text-main)' }}>
              Configuration Scope: Local WebApp Profile
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Settings here apply immediately to your current webapp session.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Extension Synchronization:</span>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(245, 158, 11, 0.15)',
              color: '#FCD34D',
              border: '1px solid rgba(245, 158, 11, 0.3)'
            }}
          >
            Disconnected (Phase 2 Preview)
          </span>
        </div>
      </div>

      {/* ── SECTION 1: MASTER SAFE BROWSING & CATEGORIES ── */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-standard)', paddingBottom: '16px' }}>
          <Shield size={22} color="var(--accent-primary)" />
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Master Safety Shield & Category Filters</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Toggle primary content categories to shield</p>
          </div>
        </div>

        {/* Master Safe Browsing Toggle */}
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          padding: '16px', background: 'rgba(255, 255, 255, 0.03)', borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-standard)'
        }}>
          <div>
            <div style={{ fontWeight: 600, fontSize: '1.05rem', color: 'var(--text-main)', marginBottom: '4px' }}>
              Master Safe Browsing
            </div>
            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Globally activates the AI detection shield across all enabled categories and tools.
            </div>
          </div>
          <button
            onClick={() => updateField('masterSafeBrowsing', !settings.masterSafeBrowsing)}
            style={{
              width: '48px', height: '26px', borderRadius: '99px',
              background: settings.masterSafeBrowsing ? 'linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))' : 'rgba(60, 40, 80, 0.6)',
              position: 'relative', transition: 'all 0.3s', cursor: 'pointer',
              border: settings.masterSafeBrowsing ? '1px solid rgba(220, 180, 255, 0.4)' : '1px solid var(--border-standard)'
            }}
          >
            <div style={{
              width: '20px', height: '20px', background: 'white', borderRadius: '50%',
              position: 'absolute', top: '2px', left: settings.masterSafeBrowsing ? '25px' : '3px',
              transition: 'all 0.3s'
            }} />
          </button>
        </div>

        {/* Individual Category Switches */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
          {[
            { key: 'filterHarassment', label: 'Filter Harassment & Bullying', desc: 'Targeted insults and personal demeaning attacks' },
            { key: 'blurHateSpeech', label: 'Blur Hate Speech & Identity Attacks', desc: 'Discrimination based on race, gender, or religion' },
            { key: 'hideToxicity', label: 'Hide Severe Toxicity & Threats', desc: 'Violent threats, physical intimidation, and extreme hostility' },
            { key: 'filterSpam', label: 'Filter Spam & Financial Phishing', desc: 'Unsolicited crypto promotions, scams, and bot spam' }
          ].map((cat) => {
            const isChecked = !!settings[cat.key as keyof UserSettings];
            return (
              <div
                key={cat.key}
                style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '14px', background: 'rgba(10, 4, 21, 0.4)', borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-standard)'
                }}
              >
                <div style={{ paddingRight: '12px' }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '2px' }}>{cat.label}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{cat.desc}</div>
                </div>
                <button
                  onClick={() => updateField(cat.key as keyof UserSettings, !isChecked as any)}
                  style={{
                    width: '40px', height: '22px', borderRadius: '99px',
                    background: isChecked ? 'var(--accent-primary)' : 'rgba(60, 40, 80, 0.6)',
                    position: 'relative', transition: 'all 0.2s', cursor: 'pointer', flexShrink: 0
                  }}
                >
                  <div style={{
                    width: '16px', height: '16px', background: 'white', borderRadius: '50%',
                    position: 'absolute', top: '2px', left: isChecked ? '21px' : '3px',
                    transition: 'all 0.2s'
                  }} />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── SECTION 2: SENSITIVITY & PROTECTION MODE ── */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-standard)', paddingBottom: '16px' }}>
          <Sliders size={22} color="var(--accent-secondary)" />
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Sensitivity & Shield Action Mode</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Fine-tune detection thresholds and shield response</p>
          </div>
        </div>

        {/* Protection Mode Cards */}
        <div>
          <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '10px' }}>
            Choose Shield Action Mode:
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            {[
              {
                id: 'blur',
                label: 'Blur Mode (Recommended)',
                desc: 'Blurs harmful content in place. Hover or click to reveal with risk explanation.'
              },
              {
                id: 'hide',
                label: 'Hide Mode',
                desc: 'Completely strips harmful posts and comments from view for maximum peace of mind.'
              },
              {
                id: 'warning',
                label: 'Warning Banner Mode',
                desc: 'Displays the original text accompanied by a prominent AI caution assessment.'
              }
            ].map((mode) => (
              <div
                key={mode.id}
                onClick={() => updateField('protectionMode', mode.id as ProtectionMode)}
                style={{
                  padding: '16px',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid ${settings.protectionMode === mode.id ? 'var(--border-active)' : 'var(--border-standard)'}`,
                  background: settings.protectionMode === mode.id
                    ? 'linear-gradient(135deg, rgba(146, 41, 232, 0.25) 0%, rgba(236, 53, 164, 0.15) 100%)'
                    : 'rgba(0, 0, 0, 0.25)',
                  cursor: 'pointer',
                  transition: 'all 0.2s'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.95rem', color: settings.protectionMode === mode.id ? 'var(--text-main)' : 'var(--text-muted)' }}>
                    {mode.label}
                  </span>
                  {settings.protectionMode === mode.id && <Check size={16} color="var(--accent-secondary)" />}
                </div>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>{mode.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Sensitivity Slider */}
        <div style={{ padding: '16px', background: 'rgba(0, 0, 0, 0.25)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-standard)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div>
              <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>Detection Sensitivity Threshold</span>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Higher values flag subtle toxicity and passive-aggressive remarks.</p>
            </div>
            <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent-secondary)' }}>
              {settings.sensitivity}% ({settings.sensitivityLevel.toUpperCase()})
            </span>
          </div>

          <input
            type="range"
            min="0"
            max="100"
            value={settings.sensitivity}
            onChange={(e) => updateField('sensitivity', parseInt(e.target.value))}
            style={{ width: '100%', cursor: 'pointer' }}
          />

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '8px' }}>
            <span>0% (Lenient)</span>
            <span>33% (Low)</span>
            <span>66% (Medium)</span>
            <span>100% (Strict)</span>
          </div>
        </div>

        {/* Child & Student Protection Profiles */}
        <div>
          <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '10px' }}>
            Family & Student Protection Profiles:
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'standard', label: 'Standard Adult' },
              { id: 'student', label: 'Student Profile (Active)' },
              { id: 'teen', label: 'Teenager Guard' },
              { id: 'child', label: 'Child Safe (Strict)' },
              { id: 'strict', label: 'Maximum Isolation' }
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setProfilePreset(p.id as ChildProfile)}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '0.82rem',
                  fontWeight: settings.childProfile === p.id ? 600 : 400,
                  border: `1px solid ${settings.childProfile === p.id ? 'var(--border-active)' : 'var(--border-standard)'}`,
                  background: settings.childProfile === p.id
                    ? 'linear-gradient(135deg, rgba(146, 41, 232, 0.3) 0%, rgba(236, 53, 164, 0.2) 100%)'
                    : 'rgba(255, 255, 255, 0.04)',
                  color: settings.childProfile === p.id ? 'var(--text-main)' : 'var(--text-muted)',
                  cursor: 'pointer'
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── SECTION 3: EXTERNAL API INTEGRATIONS (YOUTUBE & REDDIT) ── */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid var(--border-standard)', paddingBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Key size={22} color="var(--accent-primary)" />
            <div>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>External API Integrations (Live Data Streams)</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                Connect your YouTube Data API v3 key and Reddit developer credentials to scan live community discussions.
              </p>
            </div>
          </div>

          <button
            onClick={handleSaveApiKeys}
            className="btn-primary"
            style={{
              padding: '8px 18px',
              fontSize: '0.85rem',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Check size={16} /> {apiKeysSaved ? 'Credentials Saved!' : 'Save API Configuration'}
          </button>
        </div>

        {/* YouTube API Card */}
        <div style={{
          padding: '18px',
          background: 'rgba(0, 0, 0, 0.25)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-standard)',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ background: 'rgba(255, 0, 0, 0.15)', padding: '8px', borderRadius: '8px', color: '#FF0000' }}>
                <Video size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.98rem', color: 'var(--text-main)' }}>
                  YouTube Data API v3
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Pulls real-time comment threads from any public YouTube video for toxicity & safety inspection.
                </div>
              </div>
            </div>

            <a
              href="https://console.cloud.google.com/apis/library/youtube.googleapis.com"
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: '0.78rem', color: 'var(--accent-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              Get Free Google Cloud Key <ExternalLink size={12} />
            </a>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '260px' }}>
              <input
                type={showYouTubeKey ? 'text' : 'password'}
                value={apiKeys.youtubeApiKey}
                onChange={(e) => setApiKeys({ ...apiKeys, youtubeApiKey: e.target.value })}
                placeholder="AIzaSy... (Paste Google Cloud API Key)"
                style={{
                  width: '100%',
                  padding: '10px 40px 10px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid var(--border-standard)',
                  color: 'var(--text-main)',
                  fontSize: '0.88rem',
                  outline: 'none'
                }}
              />
              <button
                type="button"
                onClick={() => setShowYouTubeKey(!showYouTubeKey)}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  cursor: 'pointer'
                }}
              >
                {showYouTubeKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <button
              onClick={handleTestYouTube}
              disabled={testingYouTube || !apiKeys.youtubeApiKey}
              style={{
                padding: '10px 18px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid var(--border-standard)',
                color: 'var(--text-main)',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: apiKeys.youtubeApiKey ? 'pointer' : 'not-allowed',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                opacity: apiKeys.youtubeApiKey ? 1 : 0.6
              }}
            >
              {testingYouTube ? <RefreshCw size={14} className="spin" /> : <CheckCircle size={14} />}
              {testingYouTube ? 'Testing Connection...' : 'Test Connection'}
            </button>
          </div>

          {youtubeStatus && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.82rem',
              background: youtubeStatus.success ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              border: `1px solid ${youtubeStatus.success ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
              color: youtubeStatus.success ? '#6EE7B7' : '#FCA5A5'
            }}>
              {youtubeStatus.success ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
              <span>{youtubeStatus.message}</span>
            </div>
          )}
        </div>

        {/* Reddit API Card */}
        <div style={{
          padding: '18px',
          background: 'rgba(0, 0, 0, 0.25)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border-standard)',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ background: 'rgba(255, 69, 0, 0.15)', padding: '8px', borderRadius: '8px', color: '#FF4500' }}>
                <MessageSquare size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.98rem', color: 'var(--text-main)' }}>
                  Reddit Developer API (OAuth 2.0)
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  Streams live posts & comment threads from any public subreddit to analyze community sentiment.
                </div>
              </div>
            </div>

            <a
              href="https://www.reddit.com/prefs/apps"
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: '0.78rem', color: 'var(--accent-secondary)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              Register Script App at reddit.com/prefs/apps <ExternalLink size={12} />
            </a>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>
                Reddit Client ID
              </label>
              <input
                type="text"
                value={apiKeys.redditClientId}
                onChange={(e) => setApiKeys({ ...apiKeys, redditClientId: e.target.value })}
                placeholder="e.g. 14-char app client ID"
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(0, 0, 0, 0.4)',
                  border: '1px solid var(--border-standard)',
                  color: 'var(--text-main)',
                  fontSize: '0.88rem',
                  outline: 'none'
                }}
              />
            </div>

            <div>
              <label style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px', display: 'block' }}>
                Reddit Client Secret
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  type={showRedditSecret ? 'text' : 'password'}
                  value={apiKeys.redditClientSecret}
                  onChange={(e) => setApiKeys({ ...apiKeys, redditClientSecret: e.target.value })}
                  placeholder="e.g. secret string"
                  style={{
                    width: '100%',
                    padding: '10px 40px 10px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(0, 0, 0, 0.4)',
                    border: '1px solid var(--border-standard)',
                    color: 'var(--text-main)',
                    fontSize: '0.88rem',
                    outline: 'none'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowRedditSecret(!showRedditSecret)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: 'var(--text-muted)',
                    cursor: 'pointer'
                  }}
                >
                  {showRedditSecret ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              App type must be "script" or "installed" app with user agent: <code>{apiKeys.redditUserAgent}</code>
            </span>

            <button
              onClick={handleTestReddit}
              disabled={testingReddit || !apiKeys.redditClientId || !apiKeys.redditClientSecret}
              style={{
                padding: '8px 16px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid var(--border-standard)',
                color: 'var(--text-main)',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: apiKeys.redditClientId && apiKeys.redditClientSecret ? 'pointer' : 'not-allowed',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                opacity: apiKeys.redditClientId && apiKeys.redditClientSecret ? 1 : 0.6
              }}
            >
              {testingReddit ? <RefreshCw size={14} className="spin" /> : <CheckCircle size={14} />}
              {testingReddit ? 'Testing OAuth...' : 'Test Reddit OAuth'}
            </button>
          </div>

          {redditStatus && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.82rem',
              background: redditStatus.success ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
              border: `1px solid ${redditStatus.success ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
              color: redditStatus.success ? '#6EE7B7' : '#FCA5A5'
            }}>
              {redditStatus.success ? <CheckCircle size={15} /> : <AlertCircle size={15} />}
              <span>{redditStatus.message}</span>
            </div>
          )}
        </div>
      </div>

      {/* ── SECTION 4: PRIVACY, LOCAL STORAGE & ENGINE STATUS ── */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', borderBottom: '1px solid var(--border-standard)', paddingBottom: '16px' }}>
          <Lock size={22} color="var(--accent-success)" />
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Privacy Disclosures & Local Storage Management</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Inspect local storage allocation and purge private scan records</p>
          </div>
        </div>

        {/* Engine status metrics */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '14px' }}>
          <div style={{ padding: '14px', background: 'rgba(0, 0, 0, 0.25)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-standard)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Processing Engine</div>
            <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-main)' }}>{systemStatus.engineName}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--accent-secondary)' }}>{systemStatus.aiClassificationType}</div>
          </div>

          <div style={{ padding: '14px', background: 'rgba(0, 0, 0, 0.25)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-standard)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Privacy Guarantee</div>
            <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--accent-success)' }}>0% Cloud Egress</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Local client sandbox</div>
          </div>

          <div style={{ padding: '14px', background: 'rgba(0, 0, 0, 0.25)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-standard)' }}>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '4px' }}>Storage Footprint</div>
            <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-main)' }}>
              {stats.totalScans} scans ({Math.round(systemStatus.approximateStorageBytes / 1024 * 10) / 10} KB)
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>HTML5 localStorage</div>
          </div>
        </div>

        {/* Purge / Reset Actions */}
        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', paddingTop: '8px' }}>
          <button
            onClick={handleClearHistory}
            style={{
              padding: '10px 18px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              color: '#FCA5A5',
              fontSize: '0.85rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <Trash2 size={16} /> {historyCleared ? 'Scan Records Cleared!' : 'Clear Local Scan History'}
          </button>

          <button
            onClick={handleResetSettings}
            style={{
              padding: '10px 18px',
              borderRadius: 'var(--radius-full)',
              background: 'rgba(255, 255, 255, 0.05)',
              border: '1px solid var(--border-standard)',
              color: 'var(--text-muted)',
              fontSize: '0.85rem',
              fontWeight: 500,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <RotateCcw size={16} /> Reset All Settings to Default
          </button>
        </div>
      </div>
    </div>
  );
}
