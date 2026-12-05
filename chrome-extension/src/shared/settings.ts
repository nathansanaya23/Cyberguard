import { DEFAULT_EXTENSION_SETTINGS, type ExtensionSettings } from './types';

const SETTINGS_KEY = 'cyberguard_extension_settings_v1';

export async function getStoredSettings(): Promise<ExtensionSettings> {
  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.get([SETTINGS_KEY], (result) => {
        if (result && result[SETTINGS_KEY]) {
          resolve({
            ...DEFAULT_EXTENSION_SETTINGS,
            ...result[SETTINGS_KEY]
          });
        } else {
          resolve(DEFAULT_EXTENSION_SETTINGS);
        }
      });
    } else {
      resolve(DEFAULT_EXTENSION_SETTINGS);
    }
  });
}

export async function saveStoredSettings(settings: Partial<ExtensionSettings>): Promise<ExtensionSettings> {
  const current = await getStoredSettings();
  const updated: ExtensionSettings = {
    ...current,
    ...settings,
    enabledCategories: {
      ...current.enabledCategories,
      ...(settings.enabledCategories || {})
    },
    platformPreferences: {
      ...current.platformPreferences,
      ...(settings.platformPreferences || {})
    }
  };

  return new Promise((resolve) => {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ [SETTINGS_KEY]: updated }, () => {
        resolve(updated);
      });
    } else {
      resolve(updated);
    }
  });
}
