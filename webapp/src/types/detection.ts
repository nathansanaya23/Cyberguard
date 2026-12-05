export type DetectionCategory =
  | 'toxicity'
  | 'harassment'
  | 'hate_speech'
  | 'threat'
  | 'self_harm'
  | 'sexual_content'
  | 'spam_scam'
  | 'healthy';

export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Severe' | 'Critical';

export interface DetectionEvidence {
  phrase: string;
  category: DetectionCategory;
  riskContribution: 'Minor' | 'Moderate' | 'Severe';
  startIndex?: number;
  endIndex?: number;
}

export interface CategoryScore {
  category: DetectionCategory;
  label: string;
  score: number; // 0 - 100
  severity: SeverityLevel;
}

export interface DetectionResult {
  id: string;
  text: string;
  timestamp: string;
  safe: boolean;
  overallScore: number; // 0 - 100 toxicity risk score
  severity: SeverityLevel;
  primaryCategory: DetectionCategory;
  categoryLabel: string;
  categoryBreakdown: CategoryScore[];
  explanation: string;
  evidence: DetectionEvidence[];
  triggerPhrases: string[];
  recommendedAction: 'Allow' | 'Blur' | 'Hide' | 'Review' | 'Block';
  confidence: number; // 0 - 100
  processingTimeMs: number;
  isSimulatedDemo: boolean;
}

export interface DetectionRequest {
  text: string;
  context?: string;
  sensitivity?: number;
}
