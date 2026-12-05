import { type UserSettings, DEFAULT_USER_SETTINGS } from '../types/settings';

const STORAGE_KEY = 'cyberguard_user_settings_v1';

export interface ISettingsService {
  getSettings(): UserSettings;
  saveSettings(partial: Partial<UserSettings>): UserSettings;
  resetSettings(): UserSettings;
  subscribe(listener: (settings: UserSettings) => void): () => void;
}

export class LocalStorageSettingsService implements ISettingsService {
  private listeners: Set<(settings: UserSettings) => void> = new Set();
  private cachedSettings: UserSettings | null = null;

  getSettings(): UserSettings {
    if (this.cachedSettings !== null) return this.cachedSettings;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed: UserSettings = { ...DEFAULT_USER_SETTINGS, ...JSON.parse(raw) };
        this.cachedSettings = parsed;
        return parsed;
      }
    } catch {
      // Ignore
    }
    const fallback: UserSettings = { ...DEFAULT_USER_SETTINGS };
    this.cachedSettings = fallback;
    return fallback;
  }

  saveSettings(partial: Partial<UserSettings>): UserSettings {
    const current = this.getSettings();
    const updated: UserSettings = {
      ...current,
      ...partial
    };

    if (partial.sensitivity !== undefined && partial.sensitivityLevel === undefined) {
      if (partial.sensitivity < 33) updated.sensitivityLevel = 'low';
      else if (partial.sensitivity < 66) updated.sensitivityLevel = 'medium';
      else updated.sensitivityLevel = 'high';
    }

    this.cachedSettings = updated;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }

    this.listeners.forEach((fn) => {
      try {
        fn(updated);
      } catch {
        // Safe dispatch
      }
    });

    return updated;
  }

  resetSettings(): UserSettings {
    const fresh: UserSettings = { ...DEFAULT_USER_SETTINGS };
    this.cachedSettings = fresh;
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    this.listeners.forEach((fn) => fn(fresh));
    return fresh;
  }

  subscribe(listener: (settings: UserSettings) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }
}

export const settingsService = new LocalStorageSettingsService();
