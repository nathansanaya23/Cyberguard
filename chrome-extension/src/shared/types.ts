export type DetectionCategory =
  | 'threat'
  | 'self_harm'
  | 'hate_speech'
  | 'harassment'
  | 'spam_scam'
  | 'toxicity'
  | 'sexual_content'
  | 'healthy';

export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Severe' | 'Critical';

export type ProtectionMode = 'blur' | 'hide' | 'warning';

export interface CategoryScore {
  category: DetectionCategory;
  label: string;
  score: number;
  severity: SeverityLevel;
}

export interface DetectionEvidence {
  phrase: string;
  category: DetectionCategory;
  riskContribution: 'Minor' | 'Moderate' | 'Severe';
  startIndex?: number;
  endIndex?: number;
}

export interface DetectionResult {
  id: string;
  text: string;
  timestamp: string;
  safe: boolean;
  overallScore: number;
  severity: SeverityLevel;
  primaryCategory: DetectionCategory;
  categoryLabel: string;
  categoryBreakdown: CategoryScore[];
  explanation: string;
  evidence: DetectionEvidence[];
  triggerPhrases: string[];
  recommendedAction: 'Allow' | 'Review' | 'Blur' | 'Hide' | 'Block';
  confidence: number;
  processingTimeMs: number;
  isSimulatedDemo?: boolean;
}

export interface ExtensionSettings {
  protectionEnabled: boolean;
  sensitivity: number; // 0 - 100
  protectionMode: ProtectionMode;
  enabledCategories: {
    toxicity: boolean;
    harassment: boolean;
    hateSpeech: boolean;
    threats: boolean;
    spam: boolean;
  };
  platformPreferences: {
    reddit: boolean;
    youtube: boolean;
    bluesky: boolean;
  };
  autoRevealOnHover: boolean;
  badgeNotification: boolean;
}

export const DEFAULT_EXTENSION_SETTINGS: ExtensionSettings = {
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
    youtube: true,
    bluesky: true
  },
  autoRevealOnHover: false,
  badgeNotification: true
};

export interface PageStats {
  platform: 'reddit' | 'youtube' | 'bluesky' | 'unknown';
  analyzedCount: number;
  flaggedCount: number;
  safeCount: number;
  hiddenCount: number;
  blurredCount: number;
  url: string;
  lastScannedTime: number;
}

export const DEFAULT_PAGE_STATS: PageStats = {
  platform: 'unknown',
  analyzedCount: 0,
  flaggedCount: 0,
  safeCount: 0,
  hiddenCount: 0,
  blurredCount: 0,
  url: '',
  lastScannedTime: Date.now()
};
