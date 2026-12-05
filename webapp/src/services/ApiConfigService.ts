import type { ApiKeysConfig } from '../types/integrations';

const STORAGE_KEY = 'cyberguard_api_keys_v1';

const DEFAULT_API_KEYS: ApiKeysConfig = {
  youtubeApiKey: (import.meta.env.VITE_YOUTUBE_API_KEY as string) || '',
  redditClientId: (import.meta.env.VITE_REDDIT_CLIENT_ID as string) || '',
  redditClientSecret: (import.meta.env.VITE_REDDIT_CLIENT_SECRET as string) || '',
  redditUserAgent: (import.meta.env.VITE_REDDIT_USER_AGENT as string) || 'web:cyberguard-ai:v1.0.0 (by /u/cyberguard_app)'
};

type ApiKeyObserver = (keys: ApiKeysConfig) => void;

class ApiConfigService {
  private currentKeys: ApiKeysConfig;
  private observers: ApiKeyObserver[] = [];

  constructor() {
    this.currentKeys = this.loadKeys();
  }

  private loadKeys(): ApiKeysConfig {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          youtubeApiKey: parsed.youtubeApiKey ?? DEFAULT_API_KEYS.youtubeApiKey,
          redditClientId: parsed.redditClientId ?? DEFAULT_API_KEYS.redditClientId,
          redditClientSecret: parsed.redditClientSecret ?? DEFAULT_API_KEYS.redditClientSecret,
          redditUserAgent: parsed.redditUserAgent ?? DEFAULT_API_KEYS.redditUserAgent
        };
      }
    } catch (e) {
      console.warn('Failed to parse API keys from localStorage, using environment defaults', e);
    }
    return { ...DEFAULT_API_KEYS };
  }

  public getKeys(): ApiKeysConfig {
    return { ...this.currentKeys };
  }

  public saveKeys(partial: Partial<ApiKeysConfig>): ApiKeysConfig {
    this.currentKeys = {
      ...this.currentKeys,
      ...partial
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.currentKeys));
    } catch (e) {
      console.error('Failed to persist API keys to localStorage', e);
    }

    this.notifyObservers();
    return this.getKeys();
  }

  public resetKeys(): ApiKeysConfig {
    this.currentKeys = { ...DEFAULT_API_KEYS };
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error('Failed to reset API keys in localStorage', e);
    }
    this.notifyObservers();
    return this.getKeys();
  }

  public hasYouTubeKey(): boolean {
    return Boolean(this.currentKeys.youtubeApiKey && this.currentKeys.youtubeApiKey.trim().length > 10);
  }

  public hasRedditKeys(): boolean {
    return Boolean(
      this.currentKeys.redditClientId &&
      this.currentKeys.redditClientId.trim().length > 4 &&
      this.currentKeys.redditClientSecret &&
      this.currentKeys.redditClientSecret.trim().length > 4
    );
  }

  public subscribe(observer: ApiKeyObserver): () => void {
    this.observers.push(observer);
    return () => {
      this.observers = this.observers.filter((obs) => obs !== observer);
    };
  }

  private notifyObservers(): void {
    const keys = this.getKeys();
    this.observers.forEach((obs) => {
      try {
        obs(keys);
      } catch (err) {
        console.error('API key observer error:', err);
      }
    });
  }
}

export const apiConfigService = new ApiConfigService();
