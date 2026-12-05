import { useState, useEffect } from 'react';
import { Shield, Globe, Bell, Check } from 'lucide-react';
import type { ExtensionSettings } from '../shared/types';
import { DEFAULT_EXTENSION_SETTINGS } from '../shared/types';

export default function Options() {
  const [settings, setSettings] = useState<ExtensionSettings>(DEFAULT_EXTENSION_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    chrome.runtime.sendMessage({ type: 'GET_SETTINGS' }, (response) => {
      if (response && response.settings) {
        setSettings(response.settings);
      }
    });
  }, []);

  const saveSettings = (partial: Partial<ExtensionSettings>) => {
    const updated = { ...settings, ...partial };
    setSettings(updated);
    chrome.runtime.sendMessage({
      type: 'SAVE_SETTINGS',
      payload: { settings: updated }
    }, () => {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  };

  return (
    <div className="options-container">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, margin: '0 0 6px 0', color: '#FDFBF7' }}>
            CyberGuard AI Preferences
          </h1>
          <p style={{ margin: 0, fontSize: '13px', color: '#A78BFA' }}>
            Configure your personal protection thresholds, targeted platforms, and safe browsing defaults.
          </p>
        </div>
        {saved && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6EE7B7', fontSize: '12px' }}>
            <Check size={16} /> Saved
          </div>
        )}
      </div>

      {/* Target Platforms */}
      <div className="card">
        <div className="card-title">
          <Globe size={18} color="#8B5CF6" />
          <span>Supported Platforms</span>
        </div>
        <div className="checkbox-row">
          <div>
            <div className="checkbox-label">Reddit Shield</div>
            <div className="checkbox-desc">Guard subreddits, post feeds, and comment threads</div>
          </div>
          <input
            type="checkbox"
            checked={settings.platformPreferences.reddit}
            onChange={(e) => saveSettings({
              platformPreferences: { ...settings.platformPreferences, reddit: e.target.checked }
            })}
          />
        </div>
        <div className="checkbox-row">
          <div>
            <div className="checkbox-label">YouTube Shield</div>
            <div className="checkbox-desc">Guard video comment sections and reply chains</div>
          </div>
          <input
            type="checkbox"
            checked={settings.platformPreferences.youtube}
            onChange={(e) => saveSettings({
              platformPreferences: { ...settings.platformPreferences, youtube: e.target.checked }
            })}
          />
        </div>
        <div className="checkbox-row">
          <div>
            <div className="checkbox-label">Bluesky Shield</div>
            <div className="checkbox-desc">Guard public feeds, posts, and thread replies on bsky.app</div>
          </div>
          <input
            type="checkbox"
            checked={settings.platformPreferences.bluesky ?? true}
            onChange={(e) => saveSettings({
              platformPreferences: { ...settings.platformPreferences, bluesky: e.target.checked }
            })}
          />
        </div>
      </div>

      {/* Categories */}
      <div className="card">
        <div className="card-title">
          <Shield size={18} color="#F43F5E" />
          <span>Active Detection Categories</span>
        </div>
        {[
          { key: 'toxicity', label: 'Toxicity & Profanity', desc: 'Aggressive insults and vulgar hostility' },
          { key: 'harassment', label: 'Harassment & Cyberbullying', desc: 'Personal degradation and repeated attacks' },
          { key: 'hateSpeech', label: 'Hate Speech', desc: 'Identity-based defamation and slurs' },
          { key: 'threats', label: 'Violent Threats & Self-Harm', desc: 'Physical harm intimidation and dangerous intent' },
          { key: 'spam', label: 'Spam & Scams', desc: 'Deceptive investment schemes and spam bots' },
        ].map((item) => (
          <div key={item.key} className="checkbox-row">
            <div>
              <div className="checkbox-label">{item.label}</div>
              <div className="checkbox-desc">{item.desc}</div>
            </div>
            <input
              type="checkbox"
              checked={settings.enabledCategories[item.key as keyof typeof settings.enabledCategories]}
              onChange={(e) => saveSettings({
                enabledCategories: {
                  ...settings.enabledCategories,
                  [item.key]: e.target.checked
                }
              })}
            />
          </div>
        ))}
      </div>

      {/* Notifications */}
      <div className="card">
        <div className="card-title">
          <Bell size={18} color="#84CC16" />
          <span>Badge & Behavior</span>
        </div>
        <div className="checkbox-row">
          <div>
            <div className="checkbox-label">Show Shield Badge Counter</div>
            <div className="checkbox-desc">Display badge count on the extension toolbar icon</div>
          </div>
          <input
            type="checkbox"
            checked={settings.badgeNotification}
            onChange={(e) => saveSettings({ badgeNotification: e.target.checked })}
          />
        </div>
      </div>
    </div>
  );
}
