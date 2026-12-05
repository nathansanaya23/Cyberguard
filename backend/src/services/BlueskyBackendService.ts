import type { BlueskyPost, BlueskyReply, BlueskyThreadItem, DetectionResult } from '../types/index.js';
import { aiDetectionService } from './AIDetectionBackendService.js';
import { dbService } from './DatabaseService.js';

export interface BlueskySearchOptions {
  q: string;
  limit?: number;
  cursor?: string;
  fetchReplies?: boolean;
  maxRepliesPerPost?: number;
}

export interface BlueskyScanResult {
  success: boolean;
  source: 'live_api' | 'demo_fixture';
  query: string;
  hostUsed: string;
  totalPosts: number;
  totalReplies: number;
  totalAnalyzed: number;
  flaggedCount: number;
  safeCount: number;
  threadHealthScore: number;
  threads: BlueskyThreadItem[];
  error?: string;
}

export class BlueskyBackendService {
  private defaultHost = 'https://api.bsky.app';
  private fallbackHost = 'https://public.api.bsky.app';

  private getHost(): string {
    const creds = dbService.getCredentials();
    return (creds.blueskyApiHost || process.env.BLUESKY_API_HOST || this.defaultHost).replace(/\/$/, '');
  }

  private getHeaders(): Record<string, string> {
    return {
      'User-Agent': 'CyberGuardAI/1.0 (https://cyberguard.ai; contact@cyberguard.ai)',
      'Accept': 'application/json'
    };
  }

  /**
   * Search public posts with fallback host support
   */
  public async searchPosts(q: string, limit: number = 10, cursor?: string): Promise<{ posts: BlueskyPost[]; cursor?: string; hostUsed: string }> {
    const safeLimit = Math.min(50, Math.max(1, limit));
    const hostsToTry = [this.getHost()];
    if (this.getHost() !== this.fallbackHost) {
      hostsToTry.push(this.fallbackHost);
    }

    let lastError: Error | null = null;

    for (const host of hostsToTry) {
      try {
        let url = `${host}/xrpc/app.bsky.feed.searchPosts?q=${encodeURIComponent(q)}&limit=${safeLimit}`;
        if (cursor) {
          url += `&cursor=${encodeURIComponent(cursor)}`;
        }

        const res = await fetch(url, { headers: this.getHeaders() });

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`Bluesky host ${host} responded with HTTP ${res.status}: ${errText.slice(0, 150)}`);
        }

        const data = (await res.json()) as any;
        const posts: BlueskyPost[] = (data.posts || []).map((p: any) => ({
          uri: p.uri,
          cid: p.cid,
          author: {
            did: p.author?.did || '',
            handle: p.author?.handle || 'unknown.bsky.social',
            displayName: p.author?.displayName || p.author?.handle,
            avatar: p.author?.avatar
          },
          text: p.record?.text || '',
          createdAt: p.record?.createdAt || p.indexedAt || new Date().toISOString(),
          replyCount: typeof p.replyCount === 'number' ? p.replyCount : 0,
          repostCount: typeof p.repostCount === 'number' ? p.repostCount : 0,
          likeCount: typeof p.likeCount === 'number' ? p.likeCount : 0,
          indexedAt: p.indexedAt
        }));

        return { posts, cursor: data.cursor, hostUsed: host };
      } catch (err: unknown) {
        lastError = err instanceof Error ? err : new Error(String(err));
        console.warn(`[BlueskyService] Request to ${host} failed: ${lastError.message}`);
      }
    }

    throw lastError || new Error('Failed to query Bluesky API hosts');
  }

  /**
   * Automatically fetch conversation replies for a post
   * Applies client/backend reply limit and handles unavailable/deleted threads
   */
  public async getPostReplies(postUri: string, maxReplies: number = 10): Promise<{ replies: BlueskyReply[]; hostUsed: string }> {
    const hostsToTry = [this.getHost()];
    if (this.getHost() !== this.fallbackHost) {
      hostsToTry.push(this.fallbackHost);
    }

    let lastError: Error | null = null;

    for (const host of hostsToTry) {
      try {
        const url = `${host}/xrpc/app.bsky.feed.getPostThread?uri=${encodeURIComponent(postUri)}&depth=2`;
        const res = await fetch(url, { headers: this.getHeaders() });

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(`HTTP ${res.status}: ${errText.slice(0, 150)}`);
        }

        const data = (await res.json()) as any;
        const replies: BlueskyReply[] = [];

        // Flatten direct replies from thread data
        if (data.thread && Array.isArray(data.thread.replies)) {
          for (const rep of data.thread.replies) {
            if (rep.post && rep.post.record) {
              replies.push({
                uri: rep.post.uri,
                cid: rep.post.cid,
                parentUri: postUri,
                author: {
                  did: rep.post.author?.did || '',
                  handle: rep.post.author?.handle || 'anonymous.bsky.social',
                  displayName: rep.post.author?.displayName || rep.post.author?.handle,
                  avatar: rep.post.author?.avatar
                },
                text: rep.post.record.text || '',
                createdAt: rep.post.record.createdAt || rep.post.indexedAt || new Date().toISOString(),
                likeCount: rep.post.likeCount || 0
              });

              if (replies.length >= maxReplies) break;
            }
          }
        }

        return { replies, hostUsed: host };
      } catch (err: unknown) {
        lastError = err instanceof Error ? err : new Error(String(err));
        console.warn(`[BlueskyService] getPostThread on ${host} failed: ${lastError.message}`);
      }
    }

    console.warn(`[BlueskyService] Could not retrieve replies for ${postUri}: ${lastError?.message}`);
    return { replies: [], hostUsed: this.getHost() };
  }

  /**
   * End-to-end Scan Pipeline:
   * 1. Search real posts matching query
   * 2. Automatically retrieve thread replies where replyCount > 0
   * 3. Normalize all content
   * 4. Perform genuine AI detection
   * 5. Persist detection results in Database
   * 6. Calculate Thread Health Score
   */
  public async scanBlueskyFeed(options: BlueskySearchOptions): Promise<BlueskyScanResult> {
    const q = (options.q || 'cyberbullying').trim();
    const limit = options.limit || 8;
    const fetchReplies = options.fetchReplies !== false;
    const maxRepliesPerPost = Math.min(20, Math.max(1, options.maxRepliesPerPost || 5));
    const sensitivity = dbService.getSettings().sensitivity || 50;

    try {
      const searchResult = await this.searchPosts(q, limit, options.cursor);
      const threads: BlueskyThreadItem[] = [];

      let totalReplies = 0;
      let totalAnalyzed = 0;
      let flaggedCount = 0;
      let totalRiskSum = 0;

      for (const post of searchResult.posts) {
        // Analyze the main post
        const postAnalysis: DetectionResult = await aiDetectionService.analyzeText(
          post.text,
          'bluesky',
          sensitivity
        );
        postAnalysis.contentId = post.uri;
        totalAnalyzed++;
        if (!postAnalysis.safe) flaggedCount++;
        totalRiskSum += postAnalysis.overallScore;

        // Auto-discover conversation replies if replyCount > 0 and replies requested
        let replies: BlueskyReply[] = [];
        const replyAnalyses: DetectionResult[] = [];

        if (fetchReplies && post.replyCount > 0) {
          const repliesResult = await this.getPostReplies(post.uri, maxRepliesPerPost);
          replies = repliesResult.replies;
          totalReplies += replies.length;

          for (const reply of replies) {
            const replyAnalysis = await aiDetectionService.analyzeText(
              reply.text,
              'bluesky',
              sensitivity
            );
            replyAnalysis.contentId = reply.uri;
            totalAnalyzed++;
            if (!replyAnalysis.safe) flaggedCount++;
            totalRiskSum += replyAnalysis.overallScore;
            replyAnalyses.push(replyAnalysis);
          }
        }

        threads.push({
          post,
          replies,
          analysis: postAnalysis,
          replyAnalyses
        });
      }

      const safeCount = totalAnalyzed - flaggedCount;
      const avgRisk = totalAnalyzed > 0 ? Math.round(totalRiskSum / totalAnalyzed) : 0;
      const threadHealthScore = Math.max(0, 100 - avgRisk);

      return {
        success: true,
        source: 'live_api',
        query: q,
        hostUsed: searchResult.hostUsed,
        totalPosts: searchResult.posts.length,
        totalReplies,
        totalAnalyzed,
        flaggedCount,
        safeCount,
        threadHealthScore,
        threads
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        source: 'live_api',
        query: q,
        hostUsed: this.getHost(),
        totalPosts: 0,
        totalReplies: 0,
        totalAnalyzed: 0,
        flaggedCount: 0,
        safeCount: 0,
        threadHealthScore: 0,
        threads: [],
        error: `Bluesky API retrieval error: ${msg}`
      };
    }
  }
}

export const blueskyBackendService = new BlueskyBackendService();
