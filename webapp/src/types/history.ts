import type { DetectionResult } from './detection';

export interface AnalysisRecord {
  id: string;
  result: DetectionResult;
  createdAt: string;
  userNotes?: string;
  flaggedByShield?: boolean;
}

export interface HistoryStats {
  totalScans: number;
  flaggedCount: number;
  blockedCount: number;
  safeCount: number;
  averageToxicityScore: number;
  lastScanTimestamp?: string;
  isSimulated: boolean;
}
