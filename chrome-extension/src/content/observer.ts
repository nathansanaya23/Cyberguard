export class ContentObserver {
  private observer: MutationObserver | null = null;
  private timeoutId: number | null = null;
  private readonly callback: () => void;
  private readonly debounceMs: number;

  constructor(callback: () => void, debounceMs: number = 300) {
    this.callback = callback;
    this.debounceMs = debounceMs;
  }

  public start(): void {
    if (this.observer) return;

    this.observer = new MutationObserver((mutations) => {
      // Check if relevant DOM nodes were added
      let hasRelevantAdditions = false;
      for (const mutation of mutations) {
        if (mutation.addedNodes.length > 0) {
          hasRelevantAdditions = true;
          break;
        }
      }

      if (hasRelevantAdditions) {
        this.scheduleCheck();
      }
    });

    this.observer.observe(document.body || document.documentElement, {
      childList: true,
      subtree: true
    });

    // Run initial scan
    this.scheduleCheck();
  }

  public scheduleCheck(): void {
    if (this.timeoutId !== null) {
      window.clearTimeout(this.timeoutId);
    }

    this.timeoutId = window.setTimeout(() => {
      this.timeoutId = null;
      this.callback();
    }, this.debounceMs);
  }

  public stop(): void {
    if (this.timeoutId !== null) {
      window.clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
  }
}
