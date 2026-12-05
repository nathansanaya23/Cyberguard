import type { SeverityLevel, DetectionCategory } from './detection';

export type QueuePriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type ModerationAction = 'approve' | 'warn' | 'hide' | 'remove' | 'escalate';

export interface QueueItem {
  id: string;
  author: string;
  authorReputationScore: number; // 0 - 100
  platform: 'Reddit' | 'Discord' | 'Forum' | 'Twitter';
  threadTitle: string;
  contextSnippet: string;
  flaggedText: string;
  timestamp: string;
  priority: QueuePriority;
  severity: SeverityLevel;
  primaryCategory: DetectionCategory;
  toxicityScore: number;
  aiSuggestedAction: ModerationAction;
  aiExplanation: string;
  triggerPhrases: string[];
  status: 'pending' | 'resolved';
  humanDecision?: ModerationAction;
  decisionNotes?: string;
  isFalsePositive?: boolean;
}

export interface IncidentSummary {
  incidentId: string;
  title: string;
  severity: SeverityLevel;
  summary: string;
  keyTriggers: string[];
  affectedUsersCount: number;
  recommendedIntervention: string;
}
