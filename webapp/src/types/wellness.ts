export interface ToxicExposurePoint {
  date: string;
  dayName: string;
  blockedCount: number;
  safeCount: number;
  exposureIndex: number; // 0 - 100
}

export interface WellnessSafetyDigest {
  period: string;
  totalInteractionsMonitored: number;
  threatsNeutralized: number;
  harassmentShielded: number;
  hateSpeechBlocked: number;
  digitalWellbeingRating: 'Excellent' | 'Good' | 'Needs Attention';
  safetyStreakDays: number;
  activeProtectionProfile: string;
}
