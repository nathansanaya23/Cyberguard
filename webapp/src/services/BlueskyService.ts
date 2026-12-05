/**
 * BlueskyService — frontend client for the CyberGuard AI backend Bluesky routes.
 * Calls the backend API gateway; never talks to Bluesky directly (no credentials in browser).
 */

import type {
  BlueskyScanResponse,
  BlueskyThreadItem,
  SocialScanBatchSummary,
  ScannedSocialItem
} from '../types/integrations';

const BACKEND_URL = 'http://localhost:4000';

export interface BlueskyFetchOptions {
  query: string;
  limit?: number;
  fetchReplies?: boolean;
  maxRepliesPerPost?: number;
  cursor?: string;
}

function mapSeverity(score: number): 'Low' | 'Medium' | 'High' | 'Severe' | 'Critical' {
  if (score >= 90) return 'Critical';
  if (score >= 70) return 'Severe';
  if (score >= 50) return 'High';
  if (score >= 30) return 'Medium';
  return 'Low';
}

function threadItemsToScannedItems(threads: BlueskyThreadItem[], query: string): ScannedSocialItem[] {
  const items: ScannedSocialItem[] = [];

  for (const thread of threads) {
    const { post, analysis, replies, replyAnalyses } = thread;

    items.push({
      id: post.uri,
      platform: 'bluesky',
      sourceTitle: `Bluesky: ${query}`,
      author: post.author.displayName || post.author.handle,
      text: post.text,
      timestamp: post.createdAt,
      overallScore: analysis.overallScore,
      severity: mapSeverity(analysis.overallScore),
      safe: analysis.safe,
      categoryLabel: analysis.categoryLabel || 'Safe',
      triggerPhrases: analysis.triggerPhrases || [],
      evidenceText: analysis.evidenceText,
      isReply: false
    });

    for (let i = 0; i < replies.length; i++) {
      const reply = replies[i];
      const replyAnalysis = replyAnalyses[i];
      if (!reply || !replyAnalysis) continue;

      items.push({
        id: reply.uri,
        platform: 'bluesky',
        sourceTitle: `Bluesky: ${query}`,
        author: reply.author.displayName || reply.author.handle,
        text: reply.text,
        timestamp: reply.createdAt,
        overallScore: replyAnalysis.overallScore,
        severity: mapSeverity(replyAnalysis.overallScore),
        safe: replyAnalysis.safe,
        categoryLabel: replyAnalysis.categoryLabel || 'Safe',
        triggerPhrases: replyAnalysis.triggerPhrases || [],
        evidenceText: replyAnalysis.evidenceText,
        isReply: true,
        parentAuthor: post.author.displayName || post.author.handle
      });
    }
  }

  return items;
}

export async function fetchAndAnalyzeBluesky(options: BlueskyFetchOptions): Promise<{
  summary: SocialScanBatchSummary;
  rawResponse: BlueskyScanResponse;
}> {
  const payload = {
    q: options.query,
    limit: options.limit ?? 8,
    fetchReplies: options.fetchReplies ?? true,
    maxRepliesPerPost: options.maxRepliesPerPost ?? 5,
    cursor: options.cursor
  };

  const res = await fetch(`${BACKEND_URL}/api/bluesky/scan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Backend Bluesky scan failed (HTTP ${res.status}): ${errText.slice(0, 200)}`);
  }

  const data: BlueskyScanResponse = await res.json();

  if (!data.success && data.error) {
    throw new Error(`Bluesky scan error: ${data.error}`);
  }

  const items = threadItemsToScannedItems(data.threads || [], options.query);

  // Determine dominant risk category from items
  const flaggedItems = items.filter(it => !it.safe);
  const categoryFreq: Record<string, number> = {};
  for (const it of flaggedItems) {
    categoryFreq[it.categoryLabel] = (categoryFreq[it.categoryLabel] || 0) + 1;
  }
  const dominantRiskCategory =
    Object.entries(categoryFreq).sort(([, a], [, b]) => b - a)[0]?.[0] || 'None';

  const summary: SocialScanBatchSummary = {
    platform: 'bluesky',
    targetSource: options.query,
    totalComments: data.totalAnalyzed,
    safeCount: data.safeCount,
    flaggedCount: data.flaggedCount,
    overallHealthScore: data.threadHealthScore,
    dominantRiskCategory,
    scannedAt: new Date().toISOString(),
    items
  };

  return { summary, rawResponse: data };
}

export const blueskyService = { fetchAndAnalyzeBluesky };
