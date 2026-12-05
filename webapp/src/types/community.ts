export interface CommunityHealthScore {
  overallScore: number; // 0 - 100
  status: 'Thriving' | 'Healthy' | 'Elevated Risk' | 'Critical';
  toxicityRate: number; // percentage
  harassmentRate: number;
  hateSpeechRate: number;
  spamRate: number;
  activeDiscussionsCount: number;
  flaggedThreadsCount: number;
}

export interface ToxicEventAlert {
  id: string;
  title: string;
  type: 'harassment_campaign' | 'brigading' | 'crisis_spike' | 'viral_toxic_thread';
  severity: 'Critical' | 'High' | 'Medium';
  targetCommunity: string;
  detectedAt: string;
  description: string;
  indicators: string[];
  recommendedAction: string;
  isMitigated: boolean;
}
