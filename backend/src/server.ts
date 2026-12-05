import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { dbService } from './services/DatabaseService.js';
import { youtubeBackendService } from './services/YouTubeBackendService.js';
import { redditBackendService } from './services/RedditBackendService.js';
import { aiDetectionService } from './services/AIDetectionBackendService.js';
import { genAIRewriteService } from './services/GenAIRewriteBackendService.js';
import { blueskyBackendService } from './services/BlueskyBackendService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// ── 1. SYSTEM HEALTH & DIAGNOSTICS ──
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    service: 'CyberGuard AI Backend Gateway',
    version: '1.0.0',
    credentials: dbService.getMaskedCredentials()
  });
});

// ── 2. AI CONTENT DETECTION ROUTE ──
app.post('/api/detection/analyze', async (req: Request, res: Response) => {
  try {
    const { text, platform, sensitivity } = req.body;
    if (!text || typeof text !== 'string') {
      res.status(400).json({ success: false, error: 'Field "text" is required.' });
      return;
    }

    const sens = typeof sensitivity === 'number' ? sensitivity : dbService.getSettings().sensitivity;
    const result = await aiDetectionService.analyzeText(text, platform || 'web', sens);
    res.json({ success: true, result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ success: false, error: msg });
  }
});

// ── 3. GENAI REWRITE & COMMUNICATION ASSISTANT ──
app.post('/api/assistant/rewrite', async (req: Request, res: Response) => {
  try {
    const { text, tone, tool } = req.body;
    if (!text || typeof text !== 'string') {
      res.status(400).json({ success: false, error: 'Field "text" is required.' });
      return;
    }

    const response = await genAIRewriteService.rewrite({ text, tone, tool });
    res.json(response);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ success: false, error: msg });
  }
});

// ── 4. YOUTUBE DATA API V3 ROUTES ──
app.get('/api/youtube/test', async (req: Request, res: Response) => {
  const customKey = req.query.apiKey as string | undefined;
  const result = await youtubeBackendService.testConnection(customKey);
  res.json(result);
});

app.post('/api/youtube/comments', async (req: Request, res: Response) => {
  try {
    const { videoIdOrUrl, maxResults, pageToken } = req.body;
    if (!videoIdOrUrl) {
      res.status(400).json({ success: false, error: 'Field "videoIdOrUrl" is required.' });
      return;
    }

    const result = await youtubeBackendService.fetchComments({ videoIdOrUrl, maxResults, pageToken });
    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ success: false, error: msg });
  }
});

// ── 5. REDDIT API & OAUTH ROUTES ──
app.get('/api/reddit/auth-url', (_req: Request, res: Response) => {
  try {
    const result = redditBackendService.generateAuthUrl();
    res.json({ success: true, ...result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(400).json({ success: false, error: msg });
  }
});

app.get('/api/reddit/callback', async (req: Request, res: Response) => {
  const code = req.query.code as string;
  const state = req.query.state as string;

  if (!code || !state) {
    res.status(400).send('OAuth callback failed: code or state parameter missing.');
    return;
  }

  const result = await redditBackendService.handleOAuthCallback(code, state);
  if (result.success) {
    res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>CyberGuard AI - Reddit Connected</title></head>
        <body style="background:#12091A; color:#FDFBF7; font-family:sans-serif; text-align:center; padding:50px;">
          <h2 style="color:#6EE7B7;">🛡️ Reddit OAuth Connected Successfully!</h2>
          <p>You may now close this window and return to CyberGuard AI.</p>
          <script>
            setTimeout(() => window.close(), 3000);
          </script>
        </body>
      </html>
    `);
  } else {
    res.status(400).send(`OAuth Error: ${result.message}`);
  }
});

app.get('/api/reddit/status', (_req: Request, res: Response) => {
  res.json({ success: true, status: redditBackendService.getConnectionStatus() });
});

app.post('/api/reddit/disconnect', (_req: Request, res: Response) => {
  redditBackendService.disconnect();
  res.json({ success: true, message: 'Reddit OAuth disconnected.' });
});

app.post('/api/reddit/posts', async (req: Request, res: Response) => {
  try {
    const { subreddit, limit, after, listing } = req.body;
    const result = await redditBackendService.fetchSubreddit({ subreddit, limit, after, listing });
    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ success: false, error: msg });
  }
});

// ── 6. SETTINGS & CREDENTIAL MANAGEMENT ──
app.get('/api/settings', (_req: Request, res: Response) => {
  res.json({
    success: true,
    settings: dbService.getSettings(),
    credentials: dbService.getMaskedCredentials()
  });
});

app.post('/api/settings', (req: Request, res: Response) => {
  const { settings, credentials } = req.body;
  if (settings) {
    dbService.updateSettings(settings);
  }
  if (credentials) {
    dbService.updateCredentials(credentials);
  }
  res.json({
    success: true,
    settings: dbService.getSettings(),
    credentials: dbService.getMaskedCredentials()
  });
});

// ── 7. ANALYSIS HISTORY ──
app.get('/api/history', (req: Request, res: Response) => {
  const limit = Number(req.query.limit) || 50;
  res.json({ success: true, history: dbService.getHistory(limit) });
});

app.delete('/api/history', (_req: Request, res: Response) => {
  dbService.clearHistory();
  res.json({ success: true, message: 'Scan history cleared successfully.' });
});

// ── 8. BLUESKY API ROUTES ──
app.get('/api/bluesky/search', async (req: Request, res: Response) => {
  const q = String(req.query.q || 'cyberbullying');
  const limit = Number(req.query.limit) || 8;
  const cursor = req.query.cursor ? String(req.query.cursor) : undefined;
  try {
    const result = await blueskyBackendService.searchPosts(q, limit, cursor);
    res.json({ success: true, ...result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ success: false, error: msg });
  }
});

app.get('/api/bluesky/thread', async (req: Request, res: Response) => {
  const uri = String(req.query.uri || '');
  const maxReplies = Number(req.query.maxReplies) || 5;
  if (!uri) {
    res.status(400).json({ success: false, error: 'uri query parameter is required' });
    return;
  }
  try {
    const result = await blueskyBackendService.getPostReplies(uri, maxReplies);
    res.json({ success: true, ...result });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ success: false, error: msg });
  }
});

app.post('/api/bluesky/scan', async (req: Request, res: Response) => {
  const { q, limit, cursor, fetchReplies, maxRepliesPerPost } = req.body;
  try {
    const result = await blueskyBackendService.scanBlueskyFeed({
      q: q || 'cyberbullying',
      limit,
      cursor,
      fetchReplies,
      maxRepliesPerPost
    });
    res.json(result);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ success: false, error: msg });
  }
});

app.listen(PORT, () => {
  console.log(`[CyberGuard Backend] Gateway running securely on http://localhost:${PORT}`);
});
