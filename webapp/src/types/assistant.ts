export type RewriteTone =
  | 'Polite'
  | 'Professional'
  | 'Neutral'
  | 'Constructive'
  | 'Friendly';

export type SafeReplyGoal = 'neutral' | 'educational' | 'professional' | 'ignore';

export type AssistantTool =
  | 'rewriter'
  | 'safe_reply'
  | 'empathy'
  | 'mediation'
  | 'deescalation'
  | 'coach';

export interface RewriteResponse {
  originalText: string;
  rewrittenText: string;
  tone: RewriteTone | string;
  rationale: string;
  confidenceScore: number;
  suggestions?: string[];
  isSimulatedDemo: boolean;
}
