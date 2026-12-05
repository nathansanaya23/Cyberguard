import { getStoredSettings, saveStoredSettings } from '../shared/settings';
import { detectionAdapter } from '../shared/detectionAdapter';
import type {
  ExtensionMessage,
  AnalyzeContentPayload,
  AnalyzeContentResponse,
  SettingsUpdatedPayload
} from '../shared/messages';
import type { PageStats } from '../shared/types';

// In-memory tab stats cache
const tabStatsMap = new Map<number, PageStats>();

// Listen for lifecycle events
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('[CyberGuard] Extension installed/updated:', details.reason);
  const settings = await getStoredSettings();
  console.log('[CyberGuard] Initialized with settings:', settings);
});

// Update badge on tab
function updateBadge(tabId: number, flaggedCount: number) {
  if (flaggedCount > 0) {
    chrome.action.setBadgeText({ tabId, text: String(flaggedCount) });
    chrome.action.setBadgeBackgroundColor({ tabId, color: '#F43F5E' }); // Pink/Coral accent
  } else {
    chrome.action.setBadgeText({ tabId, text: '' });
  }
}

// Clean up tab stats on tab closure
chrome.tabs.onRemoved.addListener((tabId) => {
  tabStatsMap.delete(tabId);
});

// Message listener
chrome.runtime.onMessage.addListener((message: ExtensionMessage, sender, sendResponse) => {
  const tabId = sender.tab?.id;

  switch (message.type) {
    case 'GET_SETTINGS': {
      getStoredSettings().then((settings) => {
        sendResponse({ success: true, settings });
      });
      return true; // Keep channel open for async response
    }

    case 'SAVE_SETTINGS': {
      const payload = message.payload as Partial<SettingsUpdatedPayload>;
      if (payload && payload.settings) {
        saveStoredSettings(payload.settings).then((updated) => {
          // Broadcast settings change to all active tabs
          chrome.tabs.query({}, (tabs) => {
            tabs.forEach((tab) => {
              if (tab.id) {
                chrome.tabs.sendMessage(tab.id, {
                  type: 'SAVE_SETTINGS',
                  payload: { settings: updated }
                }).catch(() => {
                  // Tab might not have content script running
                });
              }
            });
          });
          sendResponse({ success: true, settings: updated });
        });
        return true;
      }
      sendResponse({ success: false, error: 'Invalid settings payload' });
      return false;
    }

    case 'ANALYZE_CONTENT': {
      const payload = message.payload as AnalyzeContentPayload;
      if (!payload || !payload.text) {
        sendResponse({ success: false, error: 'Empty text to analyze' });
        return false;
      }

      getStoredSettings().then(async (settings) => {
        // If master protection or specific platform is disabled, don't protect
        const platformEnabled =
          payload.platform === 'reddit'
            ? settings.platformPreferences.reddit
            : payload.platform === 'youtube'
              ? settings.platformPreferences.youtube
              : (settings.platformPreferences.bluesky ?? true);

        if (!settings.protectionEnabled || !platformEnabled) {
          const emptyResult = await detectionAdapter.analyzeContent(payload.text, payload.platform, settings);
          const response: AnalyzeContentResponse = {
            result: emptyResult,
            shouldProtect: false,
            mode: 'none'
          };
          sendResponse(response);
          return;
        }

        const result = await detectionAdapter.analyzeContent(payload.text, payload.platform, settings);

        // Check if category is enabled in settings
        let categoryEnabled = true;
        if (result.primaryCategory === 'toxicity') {
          categoryEnabled = settings.enabledCategories.toxicity;
        } else if (result.primaryCategory === 'harassment') {
          categoryEnabled = settings.enabledCategories.harassment;
        } else if (result.primaryCategory === 'hate_speech') {
          categoryEnabled = settings.enabledCategories.hateSpeech;
        } else if (result.primaryCategory === 'threat' || result.primaryCategory === 'self_harm') {
          categoryEnabled = settings.enabledCategories.threats;
        } else if (result.primaryCategory === 'spam_scam') {
          categoryEnabled = settings.enabledCategories.spam;
        }

        const shouldProtect = !result.safe && categoryEnabled;
        const mode = shouldProtect ? settings.protectionMode : 'none';

        const response: AnalyzeContentResponse = {
          result,
          shouldProtect,
          mode
        };
        sendResponse(response);
      });
      return true;
    }

    case 'REPORT_PAGE_STATS': {
      if (tabId) {
        const stats = message.payload as PageStats;
        tabStatsMap.set(tabId, stats);
        getStoredSettings().then((settings) => {
          if (settings.badgeNotification) {
            updateBadge(tabId, stats.flaggedCount);
          } else {
            chrome.action.setBadgeText({ tabId, text: '' });
          }
        });
        sendResponse({ success: true });
      } else {
        sendResponse({ success: false, error: 'No sender tab' });
      }
      return false;
    }

    case 'GET_PAGE_STATS': {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        const activeTab = tabs[0];
        if (activeTab && activeTab.id) {
          const stats = tabStatsMap.get(activeTab.id);
          sendResponse({ success: true, stats: stats || null });
        } else {
          sendResponse({ success: false, stats: null });
        }
      });
      return true;
    }

    case 'RESET_PAGE_STATS': {
      if (tabId) {
        tabStatsMap.delete(tabId);
        chrome.action.setBadgeText({ tabId, text: '' });
      }
      sendResponse({ success: true });
      return false;
    }

    case 'OPEN_DASHBOARD': {
      chrome.tabs.create({ url: 'http://localhost:5173/dashboard' });
      sendResponse({ success: true });
      return false;
    }

    default:
      sendResponse({ success: false, error: 'Unknown message type' });
      return false;
  }
});
