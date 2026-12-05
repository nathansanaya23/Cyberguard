import type { YouTubeCommentItem } from '../types/integrations';
import { apiConfigService } from './ApiConfigService';

export interface YouTubeFetchResult {
  videoId: string;
  videoTitle: string;
  source: 'live_api' | 'demonstration_stream';
  comments: YouTubeCommentItem[];
}

// Sample live datasets simulating diverse real-world YouTube comment sections
const SAMPLE_YOUTUBE_FEEDS: Record<string, { title: string; comments: YouTubeCommentItem[] }> = {
  gaming: {
    title: 'Grand Finals Championship: Live Stream Chat (Simulated Feed)',
    comments: [
      {
        id: 'yt-c1',
        author: 'GamerX99',
        authorAvatar: '',
        text: 'gg what a play from mid lane! Unbelievable reaction speed!!',
        publishedAt: '2 minutes ago',
        likeCount: 42
      },
      {
        id: 'yt-c2',
        author: 'ToxicStriker',
        authorAvatar: '',
        text: 'You absolute moron what are you doing uninstall the game you idiot',
        publishedAt: '4 minutes ago',
        likeCount: 2
      },
      {
        id: 'yt-c3',
        author: 'CryptoBro_Official',
        authorAvatar: '',
        text: 'CLAIM FREE 500% BTC PROFITS NOW CLICK LINK IN MY BIO TELEGRAM @FASTCASH',
        publishedAt: '6 minutes ago',
        likeCount: 0
      },
      {
        id: 'yt-c4',
        author: 'SarahPlays',
        authorAvatar: '',
        text: 'Honestly the defense strategy was super smart. Props to the coaching staff.',
        publishedAt: '8 minutes ago',
        likeCount: 19
      },
      {
        id: 'yt-c5',
        author: 'RageMaster',
        authorAvatar: '',
        text: 'I swear I will hunt you down if you throw this tournament you loser',
        publishedAt: '10 minutes ago',
        likeCount: 1
      },
      {
        id: 'yt-c6',
        author: 'AlexDeveloper',
        authorAvatar: '',
        text: 'The frame rate on the replay showed a slight audio sync bug at 14:20.',
        publishedAt: '12 minutes ago',
        likeCount: 8
      }
    ]
  },
  tech: {
    title: 'Next-Gen Quantum AI Architecture & Hardware Deep Dive',
    comments: [
      {
        id: 'yt-t1',
        author: 'DrQuantum',
        authorAvatar: '',
        text: 'Incredible breakdown! The coherence time scaling on slide 14 is a breakthrough.',
        publishedAt: '15 minutes ago',
        likeCount: 56
      },
      {
        id: 'yt-t2',
        author: 'SiliconSkeptic',
        authorAvatar: '',
        text: 'This entire presentation is complete garbage and total nonsense who cares',
        publishedAt: '18 minutes ago',
        likeCount: 4
      },
      {
        id: 'yt-t3',
        author: 'Elena_Code',
        authorAvatar: '',
        text: 'Thank you for sharing the open source benchmarking harness, this helps our lab a lot!',
        publishedAt: '22 minutes ago',
        likeCount: 31
      },
      {
        id: 'yt-t4',
        author: 'SpamBot_77',
        authorAvatar: '',
        text: 'Work from home earn $5000 weekly wire transfer guaranteed whatsapp +1234567890',
        publishedAt: '25 minutes ago',
        likeCount: 0
      },
      {
        id: 'yt-t5',
        author: 'HardwareNerd',
        authorAvatar: '',
        text: 'Thermal dissipation seems to be the limiting bottleneck under sustained vector loads.',
        publishedAt: '30 minutes ago',
        likeCount: 12
      }
    ]
  }
};

class YouTubeService {
  /**
   * Extract video ID from any YouTube URL format or bare ID
   */
  public extractVideoId(input: string): string | null {
    const trimmed = input.trim();
    if (!trimmed) return null;

    // Bare 11-char ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
      return trimmed;
    }

    // Standard watch URL: youtube.com/watch?v=ID
    const watchMatch = trimmed.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
    if (watchMatch) return watchMatch[1];

    // Shortened URL: youtu.be/ID
    const shortMatch = trimmed.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
    if (shortMatch) return shortMatch[1];

    // Embed URL: youtube.com/embed/ID
    const embedMatch = trimmed.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
    if (embedMatch) return embedMatch[1];

    // Shorts URL: youtube.com/shorts/ID
    const shortsMatch = trimmed.match(/youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/);
    if (shortsMatch) return shortsMatch[1];

    return null;
  }

  /**
   * Test connection to YouTube Data API v3
   */
  public async testConnection(apiKey?: string): Promise<{ success: boolean; message: string }> {
    const key = apiKey || apiConfigService.getKeys().youtubeApiKey;
    if (!key || key.trim().length === 0) {
      return {
        success: false,
        message: 'No YouTube API key provided. Please input a key or save it in settings.'
      };
    }

    try {
      // Test video ID: Rick Astley - Never Gonna Give You Up (official video)
      const res = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=dQw4w9WgXcQ&key=${encodeURIComponent(key.trim())}`
      );

      const data = await res.json();

      if (!res.ok) {
        const errorMsg = data?.error?.message || `HTTP ${res.status} response`;
        if (res.status === 400) {
          return {
            success: false,
            message: `Invalid API key: ${errorMsg}. Check Google Cloud Console credentials.`
          };
        }
        if (res.status === 403) {
          return {
            success: false,
            message: `Access denied (403): Ensure "YouTube Data API v3" is enabled in your Google Cloud project.`
          };
        }
        return { success: false, message: `YouTube API Error: ${errorMsg}` };
      }

      if (data.items && data.items.length > 0) {
        return {
          success: true,
          message: 'Connection successful! YouTube Data API v3 is active and operational.'
        };
      }

      return {
        success: true,
        message: 'API Key verified successfully (status 200 OK).'
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        message: `Network or CORS error connecting to YouTube API: ${msg}. If testing in restricted environment, try via local server.`
      };
    }
  }

  /**
   * Fetch live comment threads for a YouTube video
   */
  public async fetchVideoComments(
    videoIdOrUrl: string,
    maxResults: number = 20
  ): Promise<YouTubeFetchResult> {
    const videoId = this.extractVideoId(videoIdOrUrl) || 'dQw4w9WgXcQ';
    const key = apiConfigService.getKeys().youtubeApiKey;

    // 1. Try Backend Service (Secure Server-Side YouTube Data API v3 Gateway)
    try {
      const backendRes = await fetch('http://localhost:4000/api/youtube/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoIdOrUrl, maxResults })
      });
      if (backendRes.ok) {
        const backendData = await backendRes.json();
        if (backendData.success && Array.isArray(backendData.comments) && backendData.comments.length > 0) {
          return {
            videoId,
            videoTitle: backendData.videoTitle || `YouTube Video (${videoId}) - Live API`,
            source: 'live_api',
            comments: backendData.comments
          };
        }
      }
    } catch {
      // Backend not running, proceed to client-side fallback
    }

    // 2. Client-side direct call if API key is stored locally
    if (key && key.trim().length > 10) {
      try {
        const url = `https://www.googleapis.com/youtube/v3/commentThreads?part=snippet&videoId=${encodeURIComponent(
          videoId
        )}&maxResults=${Math.min(50, Math.max(5, maxResults))}&key=${encodeURIComponent(key.trim())}`;

        const res = await fetch(url);
        const data = await res.json();

        if (res.ok && Array.isArray(data.items)) {
          interface YTItemSnippet {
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

          const comments: YouTubeCommentItem[] = data.items.map((item: YTItemSnippet, index: number) => {
            const commentSnippet = item.snippet?.topLevelComment?.snippet;
            return {
              id: item.id || `yt-live-${index}`,
              author: commentSnippet?.authorDisplayName || 'Anonymous User',
              authorAvatar: commentSnippet?.authorProfileImageUrl,
              text: commentSnippet?.textOriginal || commentSnippet?.textDisplay || 'Empty comment',
              publishedAt: commentSnippet?.publishedAt ? new Date(commentSnippet.publishedAt).toLocaleDateString() : 'Just now',
              likeCount: commentSnippet?.likeCount || 0
            };
          });

          return {
            videoId,
            videoTitle: `YouTube Video (${videoId}) - Live API Comments`,
            source: 'live_api',
            comments
          };
        } else {
          console.warn('YouTube API call did not return items, falling back to simulated live feed:', data);
        }
      } catch (err) {
        console.warn('Failed to query live YouTube API, falling back to simulated live stream:', err);
      }
    }

    // Demonstration fallback when no API key is yet configured
    const preset = videoId.includes('gaming') ? SAMPLE_YOUTUBE_FEEDS.gaming : SAMPLE_YOUTUBE_FEEDS.tech;
    return {
      videoId,
      videoTitle: preset.title,
      source: 'demonstration_stream',
      comments: preset.comments
    };
  }
}

export const youtubeService = new YouTubeService();
