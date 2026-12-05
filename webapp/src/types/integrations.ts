export interface ApiKeysConfig {
  youtubeApiKey: string;
  redditClientId: string;
  redditClientSecret: string;
  redditUserAgent: string;
}

export interface YouTubeCommentItem {
  id: string;
  author: string;
  authorAvatar?: string;
  text: string;
  publishedAt: string;
  likeCount: number;
}

export interface RedditPostItem {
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

export interface ScannedSocialItem {
  id: string;
  platform: 'reddit' | 'youtube' | 'bluesky';
  sourceTitle: string;
  author: string;
  text: string;
  timestamp: string;
  overallScore: number;
  severity: 'Low' | 'Medium' | 'High' | 'Severe' | 'Critical';
  safe: boolean;
  categoryLabel: string;
  triggerPhrases: string[];
  evidenceText?: string;
  isReply?: boolean;
  parentAuthor?: string;
}

export interface SocialScanBatchSummary {
  platform: 'reddit' | 'youtube' | 'bluesky';
  targetSource: string;
  totalComments: number;
  safeCount: number;
  flaggedCount: number;
  overallHealthScore: number; // 0 - 100
  dominantRiskCategory: string;
  scannedAt: string;
  items: ScannedSocialItem[];
}

// ── Bluesky-specific UI types ──
export interface BlueskyAuthor {
  did: string;
  handle: string;
  displayName?: string;
  avatar?: string;
}

export interface BlueskyPostItem {
  uri: string;
  cid: string;
  author: BlueskyAuthor;
  text: string;
  createdAt: string;
  replyCount: number;
  repostCount: number;
  likeCount: number;
  indexedAt?: string;
}

export interface BlueskyReplyItem {
  uri: string;
  cid: string;
  parentUri: string;
  author: BlueskyAuthor;
  text: string;
  createdAt: string;
  likeCount: number;
}

export interface BlueskyAnalysisItem {
  overallScore: number;
  severity: string;
  safe: boolean;
  categoryLabel: string;
  triggerPhrases: string[];
  evidenceText?: string;
}

export interface BlueskyThreadItem {
  post: BlueskyPostItem;
  replies: BlueskyReplyItem[];
  analysis: BlueskyAnalysisItem;
  replyAnalyses: BlueskyAnalysisItem[];
}

export interface BlueskyScanResponse {
  success: boolean;
  source: 'live_api' | 'demo_fixture';
  query: string;
  hostUsed: string;
  totalPosts: number;
  totalReplies: number;
  totalAnalyzed: number;
  flaggedCount: number;
  safeCount: number;
  threadHealthScore: number;
  threads: BlueskyThreadItem[];
  error?: string;
}
