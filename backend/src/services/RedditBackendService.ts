import crypto from 'crypto';
import { dbService } from './DatabaseService.js';
import type { RedditPost } from '../types/index.js';

export interface RedditFetchOptions {
  subreddit: string;
  limit?: number;
  after?: string;
  listing?: 'hot' | 'new' | 'top';
}

export interface RedditResponse {
  success: boolean;
  source: 'live_api' | 'demonstration_stream';
  subreddit: string;
  posts: RedditPost[];
  after?: string;
  error?: string;
}

export class RedditBackendService {
  private oauthStates = new Map<string, { createdAt: number }>();

  private getCredentials() {
    const creds = dbService.getCredentials();
    return {
      clientId: creds.redditClientId || process.env.REDDIT_CLIENT_ID,
      clientSecret: creds.redditClientSecret || process.env.REDDIT_CLIENT_SECRET,
      redirectUri: process.env.REDDIT_REDIRECT_URI || 'http://localhost:4000/api/reddit/callback',
      userAgent: creds.redditUserAgent || process.env.REDDIT_USER_AGENT || 'web:cyberguard-ai:v1.0.0 (by /u/cyberguard_app)'
    };
  }

  /**
   * Step 1: Generate secure Reddit OAuth authorization URL
   */
  public generateAuthUrl(): { authUrl: string; state: string } {
    const { clientId, redirectUri } = this.getCredentials();
    if (!clientId) {
      throw new Error('Reddit Client ID is not configured.');
    }

    const state = crypto.randomBytes(16).toString('hex');
    this.oauthStates.set(state, { createdAt: Date.now() });

    // Clean up states older than 15 minutes
    const expiry = Date.now() - 15 * 60 * 1000;
    for (const [s, meta] of this.oauthStates.entries()) {
      if (meta.createdAt < expiry) {
        this.oauthStates.delete(s);
      }
    }

    const scope = encodeURIComponent('identity read');
    const authUrl = `https://www.reddit.com/api/v1/authorize?client_id=${encodeURIComponent(
      clientId
    )}&response_type=code&state=${state}&redirect_uri=${encodeURIComponent(
      redirectUri
    )}&duration=permanent&scope=${scope}`;

    return { authUrl, state };
  }

  /**
   * Step 2: Handle OAuth code exchange callback
   */
  public async handleOAuthCallback(code: string, state: string): Promise<{ success: boolean; message: string }> {
    if (!this.oauthStates.has(state)) {
      return { success: false, message: 'Invalid or expired OAuth state parameter (CSRF protection).' };
    }
    this.oauthStates.delete(state);

    const { clientId, clientSecret, redirectUri, userAgent } = this.getCredentials();
    if (!clientId || !clientSecret) {
      return { success: false, message: 'Reddit client credentials missing.' };
    }

    try {
      const authHeader = 'Basic ' + Buffer.from(`${clientId.trim()}:${clientSecret.trim()}`).toString('base64');
      const body = new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri
      });

      const res = await fetch('https://www.reddit.com/api/v1/access_token', {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': userAgent
        },
        body: body.toString()
      });

      const data = (await res.json()) as any;
      if (!res.ok || data.error) {
        return { success: false, message: `Reddit OAuth token exchange error: ${data.error_description || data.error || res.statusText}` };
      }

      dbService.saveRedditOAuthTokens({
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        expiresAt: Date.now() + (data.expires_in || 3600) * 1000,
        tokenType: data.token_type,
        scope: data.scope
      });

      return { success: true, message: 'Reddit OAuth authorized and tokens securely saved.' };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return { success: false, message: `Failed to exchange token with Reddit: ${msg}` };
    }
  }

  /**
   * Refresh or retrieve valid access token (supports both OAuth User Token & App Client Credentials)
   */
  public async getValidAccessToken(): Promise<string | null> {
    const tokens = dbService.getRedditOAuthTokens();
    const { clientId, clientSecret, userAgent } = this.getCredentials();

    if (!clientId || !clientSecret) {
      return null;
    }

    // 1. If valid OAuth user token exists, use it
    if (tokens.accessToken && tokens.expiresAt && Date.now() < tokens.expiresAt - 60000) {
      return tokens.accessToken;
    }

    // 2. If refresh token is available, refresh user token
    if (tokens.refreshToken) {
      try {
        const authHeader = 'Basic ' + Buffer.from(`${clientId.trim()}:${clientSecret.trim()}`).toString('base64');
        const body = new URLSearchParams({
          grant_type: 'refresh_token',
          refresh_token: tokens.refreshToken
        });

        const res = await fetch('https://www.reddit.com/api/v1/access_token', {
          method: 'POST',
          headers: {
            Authorization: authHeader,
            'Content-Type': 'application/x-www-form-urlencoded',
            'User-Agent': userAgent
          },
          body: body.toString()
        });

        if (res.ok) {
          const data = (await res.json()) as any;
          if (data.access_token) {
            dbService.saveRedditOAuthTokens({
              accessToken: data.access_token,
              expiresAt: Date.now() + (data.expires_in || 3600) * 1000
            });
            return data.access_token;
          }
        }
      } catch (err) {
        console.warn('[Reddit] Refresh token exchange failed, falling back to client credentials:', err);
      }
    }

    // 3. Fallback: Authenticate via OAuth client_credentials flow
    try {
      const authHeader = 'Basic ' + Buffer.from(`${clientId.trim()}:${clientSecret.trim()}`).toString('base64');
      const body = new URLSearchParams({ grant_type: 'client_credentials' });

      const res = await fetch('https://www.reddit.com/api/v1/access_token', {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': userAgent
        },
        body: body.toString()
      });

      if (res.ok) {
        const data = (await res.json()) as any;
        if (data.access_token) {
          dbService.saveRedditOAuthTokens({
            accessToken: data.access_token,
            expiresAt: Date.now() + (data.expires_in || 3600) * 1000
          });
          return data.access_token;
        }
      }
    } catch (err) {
      console.warn('[Reddit] Client credentials token exchange failed:', err);
    }

    return null;
  }

  /**
   * Fetch subreddit posts and discussions
   */
  public async fetchSubreddit(options: RedditFetchOptions): Promise<RedditResponse> {
    const cleanSub = options.subreddit.replace(/^r\//i, '').trim().toLowerCase() || 'technology';
    const limit = Math.min(50, Math.max(5, options.limit || 15));
    const listing = options.listing || 'hot';

    const token = await this.getValidAccessToken();
    const { userAgent } = this.getCredentials();

    if (token) {
      try {
        let url = `https://oauth.reddit.com/r/${cleanSub}/${listing}?limit=${limit}`;
        if (options.after) {
          url += `&after=${encodeURIComponent(options.after)}`;
        }

        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
            'User-Agent': userAgent
          }
        });

        if (res.ok) {
          const data = (await res.json()) as any;
          interface RedditItem {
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
            const posts: RedditPost[] = data.data.children.map((child: RedditItem, index: number) => {
              const d = child.data;
              return {
                id: d?.id || `rd-${index}`,
                author: d?.author || 'reddit_user',
                title: d?.title || 'Discussion Post',
                content: d?.selftext || d?.title || '',
                subreddit: d?.subreddit || cleanSub,
                score: d?.score || 0,
                numComments: d?.num_comments || 0,
                createdUtc: d?.created_utc ? d.created_utc * 1000 : Date.now(),
                permalink: d?.permalink ? `https://reddit.com${d.permalink}` : ''
              };
            });

            return {
              success: true,
              source: 'live_api',
              subreddit: cleanSub,
              posts,
              after: data.data.after
            };
          }
        } else {
          return {
            success: false,
            source: 'live_api',
            subreddit: cleanSub,
            posts: [],
            error: `Reddit returned HTTP ${res.status}: ${res.statusText}`
          };
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          success: false,
          source: 'live_api',
          subreddit: cleanSub,
          posts: [],
          error: `Error querying Reddit OAuth API: ${msg}`
        };
      }
    }

    return {
      success: false,
      source: 'demonstration_stream',
      subreddit: cleanSub,
      posts: [],
      error: 'Reddit API credentials not configured. Please supply Client ID & Secret in Settings.'
    };
  }

  public disconnect(): void {
    dbService.clearRedditOAuthTokens();
  }

  public getConnectionStatus() {
    const tokens = dbService.getRedditOAuthTokens();
    const isConnected = Boolean(tokens.accessToken && tokens.expiresAt && tokens.expiresAt > Date.now());
    return {
      connected: isConnected,
      hasRefreshToken: Boolean(tokens.refreshToken),
      expiresAt: tokens.expiresAt
    };
  }
}

export const redditBackendService = new RedditBackendService();
