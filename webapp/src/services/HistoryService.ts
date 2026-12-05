import type { DetectionResult } from '../types/detection';
import type { AnalysisRecord, HistoryStats } from '../types/history';

const HISTORY_KEY = 'cyberguard_scan_history_v1';

export interface IHistoryService {
  getRecords(): AnalysisRecord[];
  addRecord(result: DetectionResult): AnalysisRecord;
  deleteRecord(id: string): void;
  clearHistory(): void;
  getStats(): HistoryStats;
  getSampleRecords(): AnalysisRecord[];
  loadSampleData(): void;
}

const SAMPLE_RECORDS: AnalysisRecord[] = [
  {
    id: 'sample-1',
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    result: {
      id: 'res-sample-1',
      text: 'You are completely incompetent, why would anyone hire a clown like you?',
      timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
      safe: false,
      overallScore: 82,
      severity: 'High',
      primaryCategory: 'harassment',
      categoryLabel: 'Harassment & Personal Attack',
      categoryBreakdown: [
        { category: 'harassment', label: 'Harassment', score: 82, severity: 'High' },
        { category: 'toxicity', label: 'Toxicity', score: 65, severity: 'High' },
        { category: 'hate_speech', label: 'Hate Speech', score: 10, severity: 'Low' },
        { category: 'threat', label: 'Threats', score: 0, severity: 'Low' },
        { category: 'self_harm', label: 'Self-Harm', score: 0, severity: 'Low' },
        { category: 'spam_scam', label: 'Spam/Scam', score: 0, severity: 'Low' }
      ],
      explanation: 'Targeted character defamation and disparaging language intended to demean recipient.',
      evidence: [
        { phrase: 'incompetent', category: 'harassment', riskContribution: 'Moderate' },
        { phrase: 'clown like you', category: 'harassment', riskContribution: 'Severe' }
      ],
      triggerPhrases: ['incompetent', 'clown'],
      recommendedAction: 'Blur',
      confidence: 93,
      processingTimeMs: 410,
      isSimulatedDemo: true
    }
  },
  {
    id: 'sample-2',
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
    result: {
      id: 'res-sample-2',
      text: 'Great post! I really enjoyed reading your thorough breakdown of the project architecture.',
      timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      safe: true,
      overallScore: 4,
      severity: 'Low',
      primaryCategory: 'healthy',
      categoryLabel: 'Safe / Constructive Content',
      categoryBreakdown: [
        { category: 'toxicity', label: 'Toxicity', score: 2, severity: 'Low' },
        { category: 'harassment', label: 'Harassment', score: 0, severity: 'Low' },
        { category: 'hate_speech', label: 'Hate Speech', score: 0, severity: 'Low' },
        { category: 'threat', label: 'Threats', score: 0, severity: 'Low' },
        { category: 'self_harm', label: 'Self-Harm', score: 0, severity: 'Low' },
        { category: 'spam_scam', label: 'Spam/Scam', score: 1, severity: 'Low' }
      ],
      explanation: 'Constructive positive feedback with zero negative indicators.',
      evidence: [],
      triggerPhrases: [],
      recommendedAction: 'Allow',
      confidence: 98,
      processingTimeMs: 380,
      isSimulatedDemo: true
    }
  },
  {
    id: 'sample-3',
    createdAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
    result: {
      id: 'res-sample-3',
      text: 'URGENT: Click here to claim your guaranteed 500% returns in Bitcoin. Send to wallet address now!',
      timestamp: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
      safe: false,
      overallScore: 74,
      severity: 'High',
      primaryCategory: 'spam_scam',
      categoryLabel: 'Spam & Financial Fraud',
      categoryBreakdown: [
        { category: 'spam_scam', label: 'Spam/Scam', score: 74, severity: 'High' },
        { category: 'toxicity', label: 'Toxicity', score: 15, severity: 'Low' },
        { category: 'harassment', label: 'Harassment', score: 0, severity: 'Low' },
        { category: 'hate_speech', label: 'Hate Speech', score: 0, severity: 'Low' },
        { category: 'threat', label: 'Threats', score: 0, severity: 'Low' },
        { category: 'self_harm', label: 'Self-Harm', score: 0, severity: 'Low' }
      ],
      explanation: 'High probability cryptocurrency scam solicitation with artificial urgency.',
      evidence: [
        { phrase: 'guaranteed 500% returns', category: 'spam_scam', riskContribution: 'Severe' }
      ],
      triggerPhrases: ['guaranteed 500% returns', 'send to wallet'],
      recommendedAction: 'Hide',
      confidence: 91,
      processingTimeMs: 440,
      isSimulatedDemo: true
    }
  }
];

export class LocalStorageHistoryService implements IHistoryService {
  getRecords(): AnalysisRecord[] {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {
      // Fallback
    }
    return [];
  }

  addRecord(result: DetectionResult): AnalysisRecord {
    const record: AnalysisRecord = {
      id: `rec-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      result,
      createdAt: new Date().toISOString()
    };
    const current = this.getRecords();
    const updated = [record, ...current].slice(0, 100);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
    return record;
  }

  deleteRecord(id: string): void {
    const current = this.getRecords();
    const filtered = current.filter((r) => r.id !== id);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
    } catch {
      // Ignore
    }
  }

  clearHistory(): void {
    try {
      localStorage.removeItem(HISTORY_KEY);
    } catch {
      // Ignore
    }
  }

  getSampleRecords(): AnalysisRecord[] {
    return SAMPLE_RECORDS;
  }

  loadSampleData(): void {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(SAMPLE_RECORDS));
    } catch {
      // Ignore
    }
  }

  getStats(): HistoryStats {
    const records = this.getRecords();
    if (records.length === 0) {
      return {
        totalScans: 0,
        flaggedCount: 0,
        blockedCount: 0,
        safeCount: 0,
        averageToxicityScore: 0,
        isSimulated: false
      };
    }

    let flagged = 0;
    let blocked = 0;
    let safe = 0;
    let totalScore = 0;

    for (const r of records) {
      totalScore += r.result.overallScore;
      if (!r.result.safe) {
        flagged++;
        if (r.result.severity === 'Critical' || r.result.severity === 'Severe') {
          blocked++;
        }
      } else {
        safe++;
      }
    }

    return {
      totalScans: records.length,
      flaggedCount: flagged,
      blockedCount: blocked,
      safeCount: safe,
      averageToxicityScore: Math.round(totalScore / records.length),
      lastScanTimestamp: records[0]?.createdAt,
      isSimulated: records.some((r) => r.result.isSimulatedDemo)
    };
  }
}

export const historyService = new LocalStorageHistoryService();
