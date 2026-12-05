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
  platform?: 'web' | 'reddit' | 'youtube' | 'bluesky' | 'extension';
  contentId?: string;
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
  detector: 'local_heuristic' | 'openai_moderation' | 'gemini_safety';
  processingTimeMs: number;
  isSimulatedDemo?: boolean;
}

export interface YouTubeComment {
  id: string;
  author: string;
  authorAvatar?: string;
  text: string;
  publishedAt: string;
  likeCount: number;
}

export interface RedditPost {
  id: string;
  author: string;
  title: string;
  content: string;
  subreddit: string;
  score: number;
  numComments: number;
  createdUtc: number;
  permalink: string;
}

export interface UserSettings {
  protectionEnabled: boolean;
  sensitivity: number;
  protectionMode: 'blur' | 'hide' | 'warning';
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
  };
  childProfile: 'adult' | 'teen' | 'student' | 'child' | 'strict';
}

export interface ApiCredentials {
  youtubeApiKey?: string;
  redditClientId?: string;
  redditClientSecret?: string;
  redditUserAgent?: string;
  openaiApiKey?: string;
  geminiApiKey?: string;
  blueskyApiHost?: string;
}

export interface BlueskyPost {
  uri: string;
  cid: string;
  author: {
    did: string;
    handle: string;
    displayName?: string;
    avatar?: string;
  };
  text: string;
  createdAt: string;
  replyCount: number;
  repostCount: number;
  likeCount: number;
  indexedAt?: string;
}

export interface BlueskyReply {
  uri: string;
  cid: string;
  parentUri: string;
  author: {
    did: string;
    handle: string;
    displayName?: string;
    avatar?: string;
  };
  text: string;
  createdAt: string;
  likeCount?: number;
}

export interface BlueskyThreadItem {
  post: BlueskyPost;
  replies: BlueskyReply[];
  analysis?: DetectionResult;
  replyAnalyses?: DetectionResult[];
}

