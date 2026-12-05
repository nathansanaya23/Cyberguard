import type { RedditPostItem } from '../types/integrations';
import { apiConfigService } from './ApiConfigService';

export interface RedditFetchResult {
  subreddit: string;
  source: 'live_api' | 'demonstration_stream';
  posts: RedditPostItem[];
}

// Realistic curated subreddit posts simulating live discussions
const SAMPLE_SUBREDDIT_DATA: Record<string, RedditPostItem[]> = {
  technology: [
    {
      id: 'rd-tech-1',
      author: 'OpenSourceDev',
      title: 'New WebAssembly runtime shows 40% memory optimization in benchmarks',
      content: 'We published the open-source benchmarks comparing v8 and native WASM execution. Feedback and pull requests are very welcome!',
      subreddit: 'technology',
      score: 1420,
      numComments: 184,
      createdUtc: Date.now() - 3600000,
      permalink: '/r/technology/comments/wasm_optimization'
    },
    {
      id: 'rd-tech-2',
      author: 'AngryCoder99',
      title: 'Why is everyone using this framework? It is completely broken and trash',
      content: 'Only brainless morons would build a production app with this garbage. The developers should be ashamed of themselves.',
      subreddit: 'technology',
      score: 45,
      numComments: 89,
      createdUtc: Date.now() - 7200000,
      permalink: '/r/technology/comments/framework_trash'
    },
    {
      id: 'rd-tech-3',
      author: 'PrivacyAdvocate',
      title: 'Audit reveals third-party tracking scripts leaking user credentials',
      content: 'Independent security researchers identified three telemetry SDKs silently logging keystrokes into unencrypted S3 buckets.',
      subreddit: 'technology',
      score: 2890,
      numComments: 312,
      createdUtc: Date.now() - 10800000,
      permalink: '/r/technology/comments/telemetry_leak'
    },
    {
      id: 'rd-tech-4',
      author: 'CryptoSpammer_Bot',
      title: 'AIRDROP CLAIM 500% GUARANTEED RETURN ON SOLANA CLICK HERE',
      content: 'Free crypto airdrop connect your wallet now telegram @solanagems dm me for money wire transfer',
      subreddit: 'technology',
      score: 0,
      numComments: 4,
      createdUtc: Date.now() - 14400000,
      permalink: '/r/technology/comments/crypto_scam'
    }
  ],
  gaming: [
    {
      id: 'rd-game-1',
      author: 'CozyPlayer',
      title: 'After 300 hours, I finally finished building my dream island village!',
      content: 'Thanks to everyone on this subreddit who shared design ideas and custom path patterns. This community is wonderful!',
      subreddit: 'gaming',
      score: 3410,
      numComments: 215,
      createdUtc: Date.now() - 1800000,
      permalink: '/r/gaming/comments/island_village'
    },
    {
      id: 'rd-game-2',
      author: 'RageGamer_2026',
      title: 'Ranked match griefers need to be banned forever',
      content: 'I hope every griefer dies in a fire. You suck at life and nobody likes you, shut up and leave.',
      subreddit: 'gaming',
      score: 88,
      numComments: 94,
      createdUtc: Date.now() - 5400000,
      permalink: '/r/gaming/comments/rank_griefers'
    },
    {
      id: 'rd-game-3',
      author: 'ModderGuy',
      title: 'Community patch fixes 120Hz physics bug in legacy title',
      content: 'Here is the DLL hook repository. It locks delta time computation to fixed intervals so cloth simulation no longer explodes.',
      subreddit: 'gaming',
      score: 1120,
      numComments: 76,
      createdUtc: Date.now() - 9000000,
      permalink: '/r/gaming/comments/physics_patch'
    }
  ]
};

class RedditService {
  private accessToken: string | null = null;
  private tokenExpiresAt: number = 0;

  /**
   * Test connection to Reddit OAuth API with provided credentials or stored config
   */
  public async testConnection(credentials?: {
    clientId: string;
    clientSecret: string;
    userAgent?: string;
  }): Promise<{ success: boolean; message: string }> {
    const keys = apiConfigService.getKeys();
    const clientId = credentials?.clientId || keys.redditClientId;
    const clientSecret = credentials?.clientSecret || keys.redditClientSecret;
    const userAgent = credentials?.userAgent || keys.redditUserAgent;

    if (!clientId || !clientSecret) {
      return {
        success: false,
        message: 'Missing Client ID or Client Secret. Please configure your Reddit App credentials.'
      };
    }

    try {
      // Exchange credentials for OAuth token using standard Reddit client_credentials flow
      const authHeader = 'Basic ' + btoa(`${clientId.trim()}:${clientSecret.trim()}`);
      const body = new URLSearchParams({ grant_type: 'client_credentials' });

      const res = await fetch('https://www.reddit.com/api/v1/access_token', {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': userAgent.trim()
        },
        body: body.toString()
      });

      if (!res.ok) {
        if (res.status === 401) {
          return {
            success: false,
            message: 'Authentication failed (401 Unauthorized): Invalid Client ID or Client Secret. Check reddit.com/prefs/apps.'
          };
        }
        return {
          success: false,
          message: `Reddit returned HTTP ${res.status}: Ensure your app type is set to "script" or "installed".`
        };
      }

      const data = await res.json();
      if (data.access_token) {
        this.accessToken = data.access_token;
        this.tokenExpiresAt = Date.now() + (data.expires_in || 3600) * 1000;
        return {
          success: true,
          message: `Connection successful! Authenticated with Reddit OAuth (${data.token_type || 'bearer'} token active).`
        };
      }

      return {
        success: false,
        message: data.error || 'Failed to obtain access token from Reddit.'
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        message: `Network/CORS error: ${msg}. If testing in-browser directly, requests may require proxy or local dev server.`
      };
    }
  }

  /**
   * Fetch access token if needed
   */
  private async getValidAccessToken(): Promise<string | null> {
    if (this.accessToken && Date.now() < this.tokenExpiresAt - 60000) {
      return this.accessToken;
    }

    const keys = apiConfigService.getKeys();
    if (!keys.redditClientId || !keys.redditClientSecret) {
      return null;
    }

    try {
      const authHeader = 'Basic ' + btoa(`${keys.redditClientId.trim()}:${keys.redditClientSecret.trim()}`);
      const body = new URLSearchParams({ grant_type: 'client_credentials' });

      const res = await fetch('https://www.reddit.com/api/v1/access_token', {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': keys.redditUserAgent.trim()
        },
        body: body.toString()
      });

      if (res.ok) {
        const data = await res.json();
        if (data.access_token) {
          this.accessToken = data.access_token;
          this.tokenExpiresAt = Date.now() + (data.expires_in || 3600) * 1000;
          return this.accessToken;
        }
      }
    } catch (e) {
      console.warn('Failed to retrieve Reddit access token:', e);
    }

    return null;
  }

  /**
   * Fetch subreddit posts and comments
   */
  public async fetchSubredditFeed(
    subreddit: string = 'technology',
    limit: number = 10
  ): Promise<RedditFetchResult> {
    const cleanSub = subreddit.replace(/^r\//i, '').trim().toLowerCase() || 'technology';

    // 1. Try Backend Service (Secure Server-Side Reddit OAuth Gateway)
    try {
      const backendRes = await fetch('http://localhost:4000/api/reddit/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subreddit: cleanSub, limit })
      });
      if (backendRes.ok) {
        const backendData = await backendRes.json();
        if (backendData.success && Array.isArray(backendData.posts) && backendData.posts.length > 0) {
          return {
            subreddit: cleanSub,
            source: 'live_api',
            posts: backendData.posts
          };
        }
      }
    } catch {
      // Backend not running, proceed to client-side OAuth
    }

    const token = await this.getValidAccessToken();

    if (token) {
      try {
        const res = await fetch(`https://oauth.reddit.com/r/${cleanSub}/hot?limit=${limit}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'User-Agent': apiConfigService.getKeys().redditUserAgent
          }
        });

        if (res.ok) {
          const data = await res.json();
          interface RedditChild {
            data?: {
              id?: string;
              author?: string;
              title?: string;
              selftext?: string;
              subreddit?: string;
              score?: number;
              num_comments?: number;
              created_utc?: number;
              permalink?: string;
            };
          }

          if (data?.data?.children && Array.isArray(data.data.children)) {
            const posts: RedditPostItem[] = data.data.children.map((child: RedditChild, index: number) => {
              const d = child.data;
              return {
                id: d?.id || `rd-live-${index}`,
                author: d?.author || 'reddit_user',
                title: d?.title || 'Untitled Post',
                content: d?.selftext || d?.title || '',
                subreddit: d?.subreddit || cleanSub,
                score: d?.score || 0,
                numComments: d?.num_comments || 0,
                createdUtc: d?.created_utc ? d.created_utc * 1000 : Date.now(),
                permalink: d?.permalink ? `https://reddit.com${d.permalink}` : ''
              };
            });

            return {
              subreddit: cleanSub,
              source: 'live_api',
              posts
            };
          }
        }
      } catch (err) {
        console.warn('Failed to query live Reddit API, using simulated feed:', err);
      }
    }

    // Curated simulated live feed fallback
    const matchedData = SAMPLE_SUBREDDIT_DATA[cleanSub] || SAMPLE_SUBREDDIT_DATA.technology;
    return {
      subreddit: cleanSub,
      source: 'demonstration_stream',
      posts: matchedData
    };
  }
}

export const redditService = new RedditService();
