import './content.css';
import { RedditAdapter, YouTubeAdapter, BlueskyAdapter, type IPlatformAdapter } from './adapters';
import { ContentObserver } from './observer';
import { applyProtection, isElementProtected } from './protection';
import type { ExtensionSettings, PageStats } from '../shared/types';
import type { AnalyzeContentPayload, AnalyzeContentResponse } from '../shared/messages';

console.log('[CyberGuard AI] Content script initialized on:', window.location.href);

const adapters: IPlatformAdapter[] = [new RedditAdapter(), new YouTubeAdapter(), new BlueskyAdapter()];

const currentAdapter = adapters.find((a) => a.isApplicable(window.location.href));

if (!currentAdapter) {
  console.log('[CyberGuard AI] No matching platform adapter for current URL.');
} else {
  console.log(`[CyberGuard AI] Active platform adapter: ${currentAdapter.platform}`);

  const processedItemKeys = new Set<string>();
  let currentSettings: ExtensionSettings | null = null;
  let isScanning = false;

  const pageStats: PageStats = {
    platform: currentAdapter.platform,
    analyzedCount: 0,
    flaggedCount: 0,
    safeCount: 0,
    hiddenCount: 0,
    blurredCount: 0,
    url: window.location.href,
    lastScannedTime: Date.now()
  };

  // Sync settings with service worker
  function refreshSettings(): Promise<void> {
    return new Promise((resolve) => {
      chrome.runtime.sendMessage({ type: 'GET_SETTINGS' }, (response) => {
        if (response && response.settings) {
          currentSettings = response.settings;
        }
        resolve();
      });
    });
  }

  // Report statistics to service worker
  function syncStats(): void {
    pageStats.url = window.location.href;
    pageStats.lastScannedTime = Date.now();
    chrome.runtime.sendMessage({
      type: 'REPORT_PAGE_STATS',
      payload: pageStats
    }).catch(() => {
      // Background worker might be sleeping
    });
  }

  // Scan and analyze items
  async function scanVisibleContent(): Promise<void> {
    if (isScanning || !currentAdapter) return;
    isScanning = true;

    try {
      if (!currentSettings) {
        await refreshSettings();
      }

      if (!currentSettings || !currentSettings.protectionEnabled) {
        return;
      }

      // Check platform preference
      let isEnabledForPlatform = true;
      if (currentAdapter.platform === 'reddit') {
        isEnabledForPlatform = currentSettings.platformPreferences.reddit;
      } else if (currentAdapter.platform === 'youtube') {
        isEnabledForPlatform = currentSettings.platformPreferences.youtube;
      } else if (currentAdapter.platform === 'bluesky') {
        isEnabledForPlatform = currentSettings.platformPreferences.bluesky ?? true;
      }

      if (!isEnabledForPlatform) {
        return;
      }

      const items = currentAdapter.extractContentItems();

      for (const item of items) {
        const itemKey = currentAdapter.getItemKey(item);

        if (processedItemKeys.has(itemKey) || isElementProtected(item.element)) {
          item.element.dataset.cyberguardScanned = 'true';
          continue;
        }

        processedItemKeys.add(itemKey);
        item.element.dataset.cyberguardScanned = 'true';

        const payload: AnalyzeContentPayload = {
          id: item.id,
          text: item.text,
          platform: currentAdapter.platform
        };

        // Send to service worker for local analysis
        chrome.runtime.sendMessage(
          {
            type: 'ANALYZE_CONTENT',
            payload
          },
          (res: AnalyzeContentResponse) => {
            if (chrome.runtime.lastError || !res || !res.result) {
              return;
            }

            pageStats.analyzedCount++;

            if (res.shouldProtect && res.mode !== 'none') {
              pageStats.flaggedCount++;
              if (res.mode === 'hide') pageStats.hiddenCount++;
              if (res.mode === 'blur') pageStats.blurredCount++;

              applyProtection(item.element, res.result, res.mode, () => {
                syncStats();
              });
            } else {
              pageStats.safeCount++;
            }

            syncStats();
          }
        );
      }
    } finally {
      isScanning = false;
    }
  }

  // Handle SPA URL / navigation changes (YouTube & Reddit don't reload page)
  let lastUrl = window.location.href;
  setInterval(() => {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      console.log('[CyberGuard AI] Detected URL navigation:', lastUrl);
      pageStats.analyzedCount = 0;
      pageStats.flaggedCount = 0;
      pageStats.safeCount = 0;
      pageStats.hiddenCount = 0;
      pageStats.blurredCount = 0;
      pageStats.url = lastUrl;
      observer.scheduleCheck();
    }
  }, 1000);

  // Set up mutation observer
  const observer = new ContentObserver(() => {
    scanVisibleContent();
  }, 250);

  // Listen for settings updates from popup or background
  chrome.runtime.onMessage.addListener((message) => {
    if (message.type === 'SAVE_SETTINGS' && message.payload?.settings) {
      currentSettings = message.payload.settings;
      console.log('[CyberGuard AI] Content script received updated settings:', currentSettings);
      // Re-evaluate on settings change
      observer.scheduleCheck();
    }
  });

  // Start watching DOM
  refreshSettings().then(() => {
    observer.start();
  });
}
