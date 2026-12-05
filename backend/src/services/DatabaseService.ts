import fs from 'fs';
import path from 'path';
import type { DetectionResult, UserSettings, ApiCredentials } from '../types/index.js';

interface DatabaseSchema {
  settings: UserSettings;
  credentials: ApiCredentials;
  analysisHistory: DetectionResult[];
  redditOAuthTokens: {
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: number;
    tokenType?: string;
    scope?: string;
  };
}

const DEFAULT_SETTINGS: UserSettings = {
  protectionEnabled: true,
  sensitivity: 50,
  protectionMode: 'blur',
  enabledCategories: {
    toxicity: true,
    harassment: true,
    hateSpeech: true,
    threats: true,
    spam: true
  },
  platformPreferences: {
    reddit: true,
    youtube: true
  },
  childProfile: 'adult'
};

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'cyberguard_db.json');

export class DatabaseService {
  private data: DatabaseSchema;

  constructor() {
    this.ensureDirectory();
    this.data = this.loadDatabase();
  }

  private ensureDirectory(): void {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  }

  private loadDatabase(): DatabaseSchema {
    try {
      if (fs.existsSync(DB_FILE)) {
        const raw = fs.readFileSync(DB_FILE, 'utf-8');
        return JSON.parse(raw);
      }
    } catch (err) {
      console.warn('[Database] Failed to read database file, initializing defaults:', err);
    }

    const initial: DatabaseSchema = {
      settings: DEFAULT_SETTINGS,
      credentials: {},
      analysisHistory: [],
      redditOAuthTokens: {}
    };
    this.saveDatabase(initial);
    return initial;
  }

  private saveDatabase(dataToSave: DatabaseSchema = this.data): void {
    try {
      fs.writeFileSync(DB_FILE, JSON.stringify(dataToSave, null, 2), 'utf-8');
    } catch (err) {
      console.error('[Database] Error saving database file:', err);
    }
  }

  // Settings
  public getSettings(): UserSettings {
    return { ...this.data.settings };
  }

  public updateSettings(partial: Partial<UserSettings>): UserSettings {
    this.data.settings = {
      ...this.data.settings,
      ...partial,
      enabledCategories: {
        ...this.data.settings.enabledCategories,
        ...(partial.enabledCategories || {})
      },
      platformPreferences: {
        ...this.data.settings.platformPreferences,
        ...(partial.platformPreferences || {})
      }
    };
    this.saveDatabase();
    return this.getSettings();
  }

  // Credentials (never expose secrets directly to public API responses)
  public getCredentials(): ApiCredentials {
    return { ...this.data.credentials };
  }

  public getMaskedCredentials(): Record<string, { configured: boolean; preview: string }> {
    const creds = this.data.credentials;
    const mask = (val?: string) => {
      if (!val || val.length === 0) return { configured: false, preview: '' };
      if (val.length <= 6) return { configured: true, preview: '******' };
      return { configured: true, preview: `${val.slice(0, 3)}...${val.slice(-3)}` };
    };

    return {
      youtubeApiKey: mask(creds.youtubeApiKey || process.env.YOUTUBE_API_KEY),
      redditClientId: mask(creds.redditClientId || process.env.REDDIT_CLIENT_ID),
      redditClientSecret: mask(creds.redditClientSecret || process.env.REDDIT_CLIENT_SECRET),
      openaiApiKey: mask(creds.openaiApiKey || process.env.OPENAI_API_KEY),
      geminiApiKey: mask(creds.geminiApiKey || process.env.GEMINI_API_KEY)
    };
  }

  public updateCredentials(partial: Partial<ApiCredentials>): void {
    this.data.credentials = {
      ...this.data.credentials,
      ...partial
    };
    this.saveDatabase();
  }

  // History & Scans
  public getHistory(limit: number = 50): DetectionResult[] {
    return this.data.analysisHistory.slice(-limit).reverse();
  }

  public addHistoryRecord(record: DetectionResult): void {
    // Retain up to 500 scans (LRU / retention policy)
    this.data.analysisHistory.push(record);
    if (this.data.analysisHistory.length > 500) {
      this.data.analysisHistory.shift();
    }
    this.saveDatabase();
  }

  public clearHistory(): void {
    this.data.analysisHistory = [];
    this.saveDatabase();
  }

  // Reddit OAuth Tokens
  public getRedditOAuthTokens() {
    return { ...this.data.redditOAuthTokens };
  }

  public saveRedditOAuthTokens(tokens: {
    accessToken?: string;
    refreshToken?: string;
    expiresAt?: number;
    tokenType?: string;
    scope?: string;
  }): void {
    this.data.redditOAuthTokens = {
      ...this.data.redditOAuthTokens,
      ...tokens
    };
    this.saveDatabase();
  }

  public clearRedditOAuthTokens(): void {
    this.data.redditOAuthTokens = {};
    this.saveDatabase();
  }
}

export const dbService = new DatabaseService();
