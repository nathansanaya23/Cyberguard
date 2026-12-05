export type ProtectionMode = 'blur' | 'hide' | 'warning';
export type SensitivityLevel = 'low' | 'medium' | 'high' | 'custom';
export type ChildProfile = 'standard' | 'student' | 'teen' | 'child' | 'strict';

export interface UserSettings {
  masterSafeBrowsing: boolean;
  hideToxicity: boolean;
  blurHateSpeech: boolean;
  filterHarassment: boolean;
  filterSpam: boolean;
  sensitivity: number; // 0 to 100
  sensitivityLevel: SensitivityLevel;
  protectionMode: ProtectionMode;
  childProfile: ChildProfile;
  localHistoryRetentionDays: number;
  blurStrengthPx: number;
  highlightThreatKeywords: boolean;
  isExtensionSynced: boolean;
  lastSyncedAt?: string;
}

export const DEFAULT_USER_SETTINGS: UserSettings = {
  masterSafeBrowsing: true,
  hideToxicity: true,
  blurHateSpeech: true,
  filterHarassment: true,
  filterSpam: true,
  sensitivity: 50,
  sensitivityLevel: 'medium',
  protectionMode: 'blur',
  childProfile: 'student',
  localHistoryRetentionDays: 30,
  blurStrengthPx: 6,
  highlightThreatKeywords: true,
  isExtensionSynced: false,
};
