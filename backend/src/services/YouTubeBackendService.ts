import { dbService } from './DatabaseService.js';
import type { YouTubeComment } from '../types/index.js';

export interface YouTubeFetchOptions {
  videoIdOrUrl: string;
  maxResults?: number;
  pageToken?: string;
}

export interface YouTubeResponse {
  success: boolean;
  source: 'live_api' | 'demonstration_stream';
  videoId: string;
  videoTitle?: string;
  comments: YouTubeComment[];
  nextPageToken?: string;
  totalResults?: number;
  error?: string;
  quotaWarning?: boolean;
}

export class YouTubeBackendService {
  private getApiKey(): string | undefined {
    const creds = dbService.getCredentials();
    return creds.youtubeApiKey || process.env.YOUTUBE_API_KEY;
  }

  public extractVideoId(input: string): string | null {
    const trimmed = input.trim();
    if (!trimmed) return null;

    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
      return trimmed;
    }

    const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    if (watchMatch) return watchMatch[1];

    const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (shortMatch) return shortMatch[1];

    const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch) return embedMatch[1];

    const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[1];

    return null;
  }

  public async testConnection(customKey?: string): Promise<{ success: boolean; message: string }> {
    const key = customKey || this.getApiKey();
    if (!key || key.trim().length === 0) {
      return {
        success: false,
        message: 'No YouTube API key provided. Please supply an API key in backend configuration.'
      };
    }

    try {
      const url = `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=dQw4w9WgXcQ&key=${encodeURIComponent(
        key.trim()
      )}`;
      const res = await fetch(url);
      const data = (await res.json()) as any;

      if (!res.ok) {
        const errorMsg = data?.error?.message || `HTTP ${res.status}`;
        if (res.status === 400) {
          return {
            success: false,
            message: `Invalid API key: ${errorMsg}. Check Google Cloud Console.`
          };
        }
        if (res.status === 403) {
          return {
            success: false,
            message: `Quota exceeded or YouTube Data API v3 is disabled in project (${errorMsg}).`
          };
        }
        return { success: false, message: `YouTube API Error: ${errorMsg}` };
      }

      return {
        success: true,
        message: 'YouTube Data API v3 connected and verified successfully (HTTP 200 OK).'
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, message: `Network error connecting to YouTube API: ${msg}` };
    }
  }

  public async fetchComments(options: YouTubeFetchOptions): Promise<YouTubeResponse> {
    const videoId = this.extractVideoId(options.videoIdOrUrl);
    if (!videoId) {
      return {
        success: false,
        source: 'live_api',
        videoId: options.videoIdOrUrl,
        comments: [],
        error: 'Invalid YouTube Video URL or Video ID format.'
      };
    }

    const key = this.getApiKey();

    // 1. If genuine API key is configured, perform live YouTube Data API call
    if (key && key.trim().length > 10) {
      try {
        const maxResults = Math.min(50, Math.max(5, options.maxResults || 20));
        let url = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${encodeURIComponent(
          videoId
        )}&maxResults=${maxResults}&textFormat=plainText&key=${encodeURIComponent(key.trim())}`;

        if (options.pageToken) {
          url += `&pageToken=${encodeURIComponent(options.pageToken)}`;
        }

        const res = await fetch(url);
        const data = (await res.json()) as any;

        if (res.ok && Array.isArray(data.items)) {
          interface YTCommentSnippet {
            id: string;
            snippet?: {
              topLevelComment?: {
                snippet?: {
                  authorDisplayName?: string;
                  authorProfileImageUrl?: string;
                  textDisplay?: string;
                  textOriginal?: string;
                  publishedAt?: string;
                  likeCount?: number;
                };
              };
            };
          }

          const comments: YouTubeComment[] = data.items.map((item: YTCommentSnippet, index: number) => {
            const snip = item.snippet?.topLevelComment?.snippet;
            return {
              id: item.id || `yt-live-${index}`,
              author: snip?.authorDisplayName || 'Anonymous User',
              authorAvatar: snip?.authorProfileImageUrl,
              text: snip?.textOriginal || snip?.textDisplay || '',
              publishedAt: snip?.publishedAt || new Date().toISOString(),
              likeCount: snip?.likeCount || 0
            };
          });

          return {
            success: true,
            source: 'live_api',
            videoId,
            videoTitle: `YouTube Video: ${videoId}`,
            comments,
            nextPageToken: data.nextPageToken,
            totalResults: data.pageInfo?.totalResults
          };
        } else {
          // Check for disabled comments or private video
          const reason = data?.error?.errors?.[0]?.reason || '';
          const message = data?.error?.message || 'Failed to fetch comments';
          return {
            success: false,
            source: 'live_api',
            videoId,
            comments: [],
            error: reason === 'commentsDisabled' ? 'Comments are disabled for this video.' : message
          };
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          success: false,
          source: 'live_api',
          videoId,
          comments: [],
          error: `Error querying YouTube API: ${msg}`
        };
      }
    }

    // 2. Clear notification if no key is configured (avoids silently presenting mock as live)
    return {
      success: false,
      source: 'demonstration_stream',
      videoId,
      comments: [],
      error: 'No YouTube Data API key configured on server. Please add your API key in Settings.'
    };
  }
}

export const youtubeBackendService = new YouTubeBackendService();
