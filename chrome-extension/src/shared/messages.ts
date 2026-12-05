import type { DetectionResult, ExtensionSettings } from './types';

export type MessageType =
  | 'GET_SETTINGS'
  | 'SAVE_SETTINGS'
  | 'ANALYZE_CONTENT'
  | 'REPORT_PAGE_STATS'
  | 'GET_PAGE_STATS'
  | 'TOGGLE_PROTECTION'
  | 'RESET_PAGE_STATS'
  | 'OPEN_DASHBOARD';

export interface ExtensionMessage<T = unknown> {
  type: MessageType;
  payload?: T;
}

export interface AnalyzeContentPayload {
  id: string;
  text: string;
  platform: 'reddit' | 'youtube' | 'bluesky';
  contextTitle?: string;
  elementSelector?: string;
}

export interface AnalyzeContentResponse {
  result: DetectionResult;
  shouldProtect: boolean;
  mode: 'blur' | 'hide' | 'warning' | 'none';
}

export interface SettingsUpdatedPayload {
  settings: ExtensionSettings;
}
