import React, { useState, useEffect } from 'react';
import {
  Video,
  MessageSquare,
  ShieldAlert,
  RefreshCw,
  Eye,
  EyeOff,
  Sliders,
  CheckCircle,
  Copy,
  AlertTriangle,
  Cloud,
  CornerDownRight
} from 'lucide-react';
import { youtubeService } from '../services/YouTubeService';
import { redditService } from '../services/RedditService';
import { detectionService } from '../services/DetectionService';
import { settingsService } from '../services/SettingsService';
import { apiConfigService } from '../services/ApiConfigService';
import { historyService } from '../services/HistoryService';
import { fetchAndAnalyzeBluesky } from '../services/BlueskyService';
import type { ScannedSocialItem, SocialScanBatchSummary } from '../types/integrations';
import type { UserSettings } from '../types/settings';

type Platform = 'youtube' | 'reddit' | 'bluesky';

export default function LiveSocialScanner() {
  const [platform, setPlatform] = useState<Platform>('youtube');
  const [youtubeInput, setYoutubeInput] = useState('https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  const [subredditInput, setSubredditInput] = useState('technology');
  const [blueskyQuery, setBlueskyQuery] = useState('cyberbullying');
  const [blueskyLimit, setBlueskyLimit] = useState(8);
  const [blueskyFetchReplies, setBlueskyFetchReplies] = useState(true);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<SocialScanBatchSummary | null>(null);
  const [blueskyDataSource, setBlueskyDataSource] = useState<string>('');
  const [blueskyError, setBlueskyError] = useState<string>('');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [settings, setSettings] = useState<UserSettings>(settingsService.getSettings());
  const [hasYouTubeKey, setHasYouTubeKey] = useState(apiConfigService.hasYouTubeKey());
  const [hasRedditKeys, setHasRedditKeys] = useState(apiConfigService.hasRedditKeys());

  useEffect(() => {
    const unsubSettings = settingsService.subscribe(setSettings);
    const unsubKeys = apiConfigService.subscribe(() => {
      setHasYouTubeKey(apiConfigService.hasYouTubeKey());
      setHasRedditKeys(apiConfigService.hasRedditKeys());
    });
    return () => {
      unsubSettings();
      unsubKeys();
    };
  }, []);

  const handleScan = async () => {
    setLoading(true);
    setRevealedIds({});
    setBlueskyError('');
    setBlueskyDataSource('');
    const startTime = new Date().toISOString();

    try {
      if (platform === 'bluesky') {
        // ── Bluesky path: delegate entirely to backend ──
        const { summary: batchSummary, rawResponse } = await fetchAndAnalyzeBluesky({
          query: blueskyQuery || 'cyberbullying',
          limit: blueskyLimit,
          fetchReplies: blueskyFetchReplies,
          maxRepliesPerPost: 5
        });
        setBlueskyDataSource(rawResponse.source === 'live_api'
          ? `Live data from ${rawResponse.hostUsed}`
          : 'Demo fixture (backend API unavailable)');
        if (rawResponse.error) {
          setBlueskyError(rawResponse.error);
        }
        setSummary(batchSummary);
        return;
      }

      // ── YouTube / Reddit paths (unchanged) ──
      const itemsToScan: Array<{ id: string; author: string; text: string; sourceTitle: string }> = [];
      let targetSource = '';

      if (platform === 'youtube') {
        const result = await youtubeService.fetchVideoComments(youtubeInput, 15);
        targetSource = result.videoTitle;
        result.comments.forEach((c) => {
          itemsToScan.push({ id: c.id, author: c.author, text: c.text, sourceTitle: result.videoTitle });
        });
      } else {
        const result = await redditService.fetchSubredditFeed(subredditInput, 12);
        targetSource = `r/${result.subreddit}`;
        result.posts.forEach((p) => {
          itemsToScan.push({ id: p.id, author: p.author, text: `${p.title}. ${p.content}`, sourceTitle: p.title });
        });
      }

      const scannedItems: ScannedSocialItem[] = [];
      let flaggedCount = 0;
      let totalRiskSum = 0;

      for (const item of itemsToScan) {
        const analysis = await detectionService.analyzeText({ text: item.text, sensitivity: settings.sensitivity });
        if (!analysis.safe) flaggedCount++;
        totalRiskSum += analysis.overallScore;
        scannedItems.push({
          id: item.id,
          platform,
          sourceTitle: item.sourceTitle,
          author: item.author,
          text: item.text,
          timestamp: 'Just now',
          overallScore: analysis.overallScore,
          severity: analysis.severity,
          safe: analysis.safe,
          categoryLabel: analysis.categoryLabel,
          triggerPhrases: analysis.triggerPhrases,
          evidenceText: analysis.explanation
        });
        if (!analysis.safe) historyService.addRecord(analysis);
      }

      const avgRisk = scannedItems.length > 0 ? Math.round(totalRiskSum / scannedItems.length) : 0;
      const healthScore = Math.max(0, 100 - avgRisk);

      setSummary({
        platform,
        targetSource,
        totalComments: scannedItems.length,
        safeCount: scannedItems.length - flaggedCount,
        flaggedCount,
        overallHealthScore: healthScore,
        dominantRiskCategory: flaggedCount > 0 ? 'Harassment & Toxicity' : 'Safe / Constructive',
        scannedAt: startTime,
        items: scannedItems
      });
    } catch (err) {
      console.error('Scan error:', err);
      if (platform === 'bluesky') {
        setBlueskyError(err instanceof Error ? err.message : String(err));
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleReveal = (id: string) => setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getSeverityBadgeStyle = (severity: ScannedSocialItem['severity']) => {
    switch (severity) {
      case 'Critical':
      case 'Severe':
        return { bg: 'rgba(239, 68, 68, 0.2)', border: 'rgba(239, 68, 68, 0.4)', text: '#FCA5A5' };
      case 'High':
        return { bg: 'rgba(244, 63, 94, 0.2)', border: 'rgba(244, 63, 94, 0.4)', text: '#FDA4AF' };
      case 'Medium':
        return { bg: 'rgba(245, 158, 11, 0.2)', border: 'rgba(245, 158, 11, 0.4)', text: '#FCD34D' };
      default:
        return { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.3)', text: '#6EE7B7' };
    }
  };

  const switchPlatform = (p: Platform) => { setPlatform(p); setSummary(null); setBlueskyError(''); setBlueskyDataSource(''); };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* ── Platform Tabs & Status ── */}
      <div
        className="card"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          background: 'linear-gradient(135deg, rgba(30, 18, 43, 0.8) 0%, rgba(20, 10, 30, 0.9) 100%)'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          {/* Tab buttons */}
          <div style={{ display: 'flex', gap: '8px', background: 'rgba(0, 0, 0, 0.3)', padding: '4px', borderRadius: 'var(--radius-full)', flexWrap: 'wrap' }}>
            <button
              onClick={() => switchPlatform('youtube')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '8px 18px', borderRadius: 'var(--radius-full)',
                fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s ease',
                background: platform === 'youtube' ? 'linear-gradient(135deg, #FF0000 0%, #CC0000 100%)' : 'transparent',
                color: platform === 'youtube' ? '#FFF' : 'var(--text-muted)',
                border: 'none'
              }}
            >
              <Video size={18} /> YouTube Comments Scanner
            </button>

            <button
              onClick={() => switchPlatform('reddit')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '8px 18px', borderRadius: 'var(--radius-full)',
                fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s ease',
                background: platform === 'reddit' ? 'linear-gradient(135deg, #FF4500 0%, #D83A00 100%)' : 'transparent',
                color: platform === 'reddit' ? '#FFF' : 'var(--text-muted)',
                border: 'none'
              }}
            >
              <MessageSquare size={18} /> Reddit Subreddit Scanner
            </button>

            <button
              onClick={() => switchPlatform('bluesky')}
              style={{
                display: 'inline-flex', alignItems: 'center', gap: '8px',
                padding: '8px 18px', borderRadius: 'var(--radius-full)',
                fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s ease',
                background: platform === 'bluesky' ? 'linear-gradient(135deg, #0085FF 0%, #0063CC 100%)' : 'transparent',
                color: platform === 'bluesky' ? '#FFF' : 'var(--text-muted)',
                border: 'none'
              }}
            >
              <Cloud size={18} /> Bluesky Live Scanner
            </button>
          </div>

          {/* Key / connection status indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {platform === 'youtube' ? (
              hasYouTubeKey ? (
                <span style={{ fontSize: '0.8rem', color: '#6EE7B7', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 10px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                  <CheckCircle size={14} /> YouTube API Key Connected (Live Mode)
                </span>
              ) : (
                <span style={{ fontSize: '0.8rem', color: '#FCD34D', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(245, 158, 11, 0.1)', padding: '4px 10px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(245, 158, 11, 0.25)' }}>
                  <Sliders size={14} /> Demo Stream Active (Add API Key in Settings for Custom URLs)
                </span>
              )
            ) : platform === 'reddit' ? (
              hasRedditKeys ? (
                <span style={{ fontSize: '0.8rem', color: '#6EE7B7', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(16, 185, 129, 0.1)', padding: '4px 10px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(16, 185, 129, 0.25)' }}>
                  <CheckCircle size={14} /> Reddit OAuth Connected (Live Mode)
                </span>
              ) : (
                <span style={{ fontSize: '0.8rem', color: '#FCD34D', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(245, 158, 11, 0.1)', padding: '4px 10px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(245, 158, 11, 0.25)' }}>
                  <Sliders size={14} /> Demo Stream Active (Add OAuth in Settings for Live Reddit)
                </span>
              )
            ) : (
              <span style={{ fontSize: '0.8rem', color: '#60B4FF', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(0, 133, 255, 0.1)', padding: '4px 10px', borderRadius: 'var(--radius-full)', border: '1px solid rgba(0, 133, 255, 0.3)' }}>
                <Cloud size={14} /> Public API — No Auth Required
              </span>
            )}
          </div>
        </div>

        {/* ── Input controls per platform ── */}
        {platform === 'youtube' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Enter YouTube Video URL or Video ID:</label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={youtubeInput}
                onChange={(e) => setYoutubeInput(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                style={{ flex: 1, minWidth: '280px', padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'rgba(0, 0, 0, 0.35)', border: '1px solid var(--border-standard)', color: 'var(--text-main)', fontSize: '0.92rem', outline: 'none' }}
              />
              <button onClick={handleScan} disabled={loading} className="btn-primary" style={{ padding: '12px 24px', display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                {loading ? <RefreshCw size={18} className="spin" /> : <ShieldAlert size={18} />}
                {loading ? 'Fetching & Analyzing...' : 'Fetch & Scan Comments'}
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', paddingTop: '4px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Quick Pick:</span>
              {[['🎮 Esports Championship Chat', 'gaming-championship-finals'], ['💻 Quantum Hardware Debate', 'quantum-ai-breakthrough'], ['🎵 Rick Astley Live Feed', 'https://www.youtube.com/watch?v=dQw4w9WgXcQ']].map(([label, val]) => (
                <button key={val} onClick={() => setYoutubeInput(val)} style={{ fontSize: '0.78rem', padding: '4px 10px', borderRadius: 'var(--radius-full)', background: 'rgba(255, 255, 255, 0.06)', border: '1px solid var(--border-standard)', color: 'var(--text-secondary)', cursor: 'pointer' }}>{label}</button>
              ))}
            </div>
          </div>
        ) : platform === 'reddit' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Enter Subreddit (e.g. technology, gaming, AskReddit):</label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: '280px' }}>
                <span style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', fontWeight: 600 }}>r/</span>
                <input
                  type="text"
                  value={subredditInput}
                  onChange={(e) => setSubredditInput(e.target.value.replace(/^r\//i, ''))}
                  placeholder="technology"
                  style={{ width: '100%', padding: '12px 16px 12px 34px', borderRadius: 'var(--radius-md)', background: 'rgba(0, 0, 0, 0.35)', border: '1px solid var(--border-standard)', color: 'var(--text-main)', fontSize: '0.92rem', outline: 'none' }}
                />
              </div>
              <button onClick={handleScan} disabled={loading} className="btn-primary" style={{ padding: '12px 24px', display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
                {loading ? <RefreshCw size={18} className="spin" /> : <ShieldAlert size={18} />}
                {loading ? 'Fetching & Analyzing...' : 'Scan Subreddit Feed'}
              </button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', paddingTop: '4px' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Quick Pick:</span>
              {['technology', 'gaming', 'AskReddit', 'worldnews'].map((sub) => (
                <button key={sub} onClick={() => setSubredditInput(sub)} style={{ fontSize: '0.78rem', padding: '4px 10px', borderRadius: 'var(--radius-full)', background: 'rgba(255, 255, 255, 0.06)', border: '1px solid var(--border-standard)', color: 'var(--text-secondary)', cursor: 'pointer' }}>r/{sub}</button>
              ))}
            </div>
          </div>
        ) : (
          /* ── Bluesky controls ── */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 500 }}>Search Bluesky for public posts about:</label>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <input
                type="text"
                value={blueskyQuery}
                onChange={(e) => setBlueskyQuery(e.target.value)}
                placeholder="cyberbullying, harassment, hate speech..."
                style={{ flex: 1, minWidth: '280px', padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'rgba(0, 0, 0, 0.35)', border: '1px solid rgba(0, 133, 255, 0.4)', color: 'var(--text-main)', fontSize: '0.92rem', outline: 'none' }}
              />
              <button onClick={handleScan} disabled={loading} className="btn-primary" style={{ padding: '12px 24px', display: 'inline-flex', alignItems: 'center', gap: '8px', fontWeight: 600, background: 'linear-gradient(135deg, #0085FF, #0063CC)' }}>
                {loading ? <RefreshCw size={18} className="spin" /> : <ShieldAlert size={18} />}
                {loading ? 'Scanning Live Posts...' : 'Scan Bluesky Feed'}
              </button>
            </div>

            {/* Controls row */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Posts to fetch:</span>
                <select
                  value={blueskyLimit}
                  onChange={(e) => setBlueskyLimit(Number(e.target.value))}
                  style={{ padding: '4px 10px', borderRadius: 'var(--radius-sm)', background: 'rgba(0, 0, 0, 0.4)', border: '1px solid var(--border-standard)', color: 'var(--text-main)', fontSize: '0.85rem' }}
                >
                  {[4, 8, 12, 20].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </div>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                <input
                  type="checkbox"
                  checked={blueskyFetchReplies}
                  onChange={(e) => setBlueskyFetchReplies(e.target.checked)}
                  style={{ accentColor: '#0085FF', width: '14px', height: '14px' }}
                />
                Auto-fetch replies
              </label>
            </div>

            {/* Quick presets */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Quick topics:</span>
              {['cyberbullying', 'harassment', 'hate speech', 'online abuse', 'doxxing'].map((q) => (
                <button
                  key={q}
                  onClick={() => setBlueskyQuery(q)}
                  style={{ fontSize: '0.78rem', padding: '4px 10px', borderRadius: 'var(--radius-full)', background: blueskyQuery === q ? 'rgba(0, 133, 255, 0.2)' : 'rgba(255, 255, 255, 0.06)', border: blueskyQuery === q ? '1px solid rgba(0, 133, 255, 0.5)' : '1px solid var(--border-standard)', color: blueskyQuery === q ? '#60B4FF' : 'var(--text-secondary)', cursor: 'pointer' }}
                >
                  {q}
                </button>
              ))}
            </div>

            {/* Data source / error messages */}
            {blueskyDataSource && (
              <span style={{ fontSize: '0.78rem', color: '#6EE7B7', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <CheckCircle size={12} /> {blueskyDataSource}
              </span>
            )}
            {blueskyError && (
              <span style={{ fontSize: '0.78rem', color: '#FCA5A5', display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(239,68,68,0.08)', padding: '8px 12px', borderRadius: 'var(--radius-sm)', border: '1px solid rgba(239,68,68,0.2)' }}>
                <AlertTriangle size={14} /> {blueskyError}
              </span>
            )}
          </div>
        )}
      </div>

      {/* ── BATCH SCAN SUMMARY ── */}
      {summary && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            className="card"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              background: 'linear-gradient(135deg, rgba(35, 18, 55, 0.7) 0%, rgba(20, 10, 30, 0.8) 100%)',
              border: '1px solid var(--border-standard)'
            }}
          >
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Target Source</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '4px' }}>
                {platform === 'bluesky' ? `Bluesky: "${summary.targetSource}"` : summary.targetSource}
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Thread Health Score</div>
              <div style={{ fontSize: '1.6rem', fontWeight: 800, color: summary.overallHealthScore >= 75 ? 'var(--accent-success)' : summary.overallHealthScore >= 50 ? '#F59E0B' : 'var(--accent-pink)' }}>
                {summary.overallHealthScore}%
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Analyzed Content</div>
              <div style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginTop: '4px' }}>
                {summary.totalComments} total ({summary.safeCount} safe / {summary.flaggedCount} flagged)
              </div>
            </div>

            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Active Protection Mode</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--accent-secondary)', marginTop: '4px', textTransform: 'capitalize' }}>
                {settings.protectionMode} Mode (Sensitivity: {settings.sensitivity}%)
              </div>
            </div>
          </div>

          {/* List of analyzed items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 600 }}>
                Analyzed Community Posts ({summary.items.length})
                {platform === 'bluesky' && blueskyDataSource && (
                  <span style={{ fontSize: '0.72rem', color: '#60B4FF', fontWeight: 400, marginLeft: '10px' }}>
                    [{blueskyDataSource}]
                  </span>
                )}
              </h3>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                Harmful content is automatically {settings.protectionMode === 'hide' ? 'hidden' : 'blurred'} per your safety profile.
              </span>
            </div>

            {summary.items.map((item) => {
              const isRevealed = revealedIds[item.id];
              const badgeStyle = getSeverityBadgeStyle(item.severity);
              const shouldBlur = !item.safe && !isRevealed && settings.protectionMode === 'blur';

              if (!item.safe && !isRevealed && settings.protectionMode === 'hide') {
                return (
                  <div key={item.id} className="card" style={{ padding: '14px 20px', background: 'rgba(239, 68, 68, 0.05)', border: '1px dashed rgba(239, 68, 68, 0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <AlertTriangle size={16} color="var(--accent-pink)" />
                      <span style={{ fontSize: '0.85rem', color: '#FDA4AF' }}>
                        {item.isReply && <><CornerDownRight size={12} style={{ marginRight: '4px' }} />Reply to <strong>{item.parentAuthor}</strong> — </>}
                        Hidden comment by <strong>{item.author}</strong> ({item.categoryLabel})
                      </span>
                    </div>
                    <button onClick={() => toggleReveal(item.id)} style={{ fontSize: '0.78rem', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none' }}>
                      <Eye size={14} /> Reveal once
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={item.id}
                  className="card"
                  style={{
                    padding: '18px 22px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                    background: item.safe ? 'rgba(30, 18, 43, 0.45)' : 'rgba(45, 20, 35, 0.65)',
                    border: item.safe ? '1px solid var(--border-standard)' : '1px solid rgba(244, 63, 94, 0.35)',
                    marginLeft: item.isReply ? '24px' : '0',
                    borderLeft: item.isReply ? '3px solid rgba(0, 133, 255, 0.4)' : undefined,
                    position: 'relative'
                  }}
                >
                  {/* Reply indicator */}
                  {item.isReply && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#60B4FF', marginBottom: '-4px' }}>
                      <CornerDownRight size={12} />
                      Replying to <strong>{item.parentAuthor}</strong>
                    </div>
                  )}

                  {/* Item header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--text-main)' }}>
                        {item.platform === 'bluesky' ? `@${item.author}` : item.author}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(item.timestamp).toLocaleString()}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '3px 10px', borderRadius: 'var(--radius-full)', background: badgeStyle.bg, border: `1px solid ${badgeStyle.border}`, color: badgeStyle.text }}>
                        {item.safe ? 'Safe' : `${item.severity} Risk (${item.overallScore}%)`}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', background: 'rgba(255, 255, 255, 0.05)', padding: '3px 8px', borderRadius: 'var(--radius-sm)' }}>
                        {item.categoryLabel}
                      </span>
                    </div>
                  </div>

                  {/* Comment text with blur */}
                  <div style={{ position: 'relative', minHeight: '36px' }}>
                    <p style={{ fontSize: '0.92rem', lineHeight: 1.5, color: 'var(--text-main)', filter: shouldBlur ? 'blur(6px)' : 'none', userSelect: shouldBlur ? 'none' : 'text', transition: 'filter 0.2s ease' }}>
                      {item.text}
                    </p>
                    {shouldBlur && (
                      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(20, 10, 26, 0.65)', borderRadius: 'var(--radius-sm)', backdropFilter: 'blur(2px)' }}>
                        <button onClick={() => toggleReveal(item.id)} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 14px', borderRadius: 'var(--radius-full)', background: 'rgba(244, 63, 94, 0.25)', border: '1px solid rgba(244, 63, 94, 0.45)', color: '#FDA4AF', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                          <EyeOff size={14} /> Content Filtered ({item.categoryLabel}) — Click to Unblur
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Trigger phrases and actions */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255, 255, 255, 0.06)', paddingTop: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      {item.triggerPhrases && item.triggerPhrases.length > 0 && (
                        <>
                          <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Flagged terms:</span>
                          {item.triggerPhrases.map((phrase, i) => (
                            <span key={i} style={{ fontSize: '0.7rem', color: '#FDA4AF', background: 'rgba(244, 63, 94, 0.15)', padding: '2px 6px', borderRadius: '4px' }}>"{phrase}"</span>
                          ))}
                        </>
                      )}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      {!item.safe && isRevealed && (
                        <button onClick={() => toggleReveal(item.id)} style={{ fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none' }}>
                          <EyeOff size={12} /> Re-blur
                        </button>
                      )}
                      <button onClick={() => handleCopy(item.id, item.text)} style={{ fontSize: '0.75rem', color: copiedId === item.id ? 'var(--accent-success)' : 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none' }}>
                        {copiedId === item.id ? <CheckCircle size={12} /> : <Copy size={12} />}
                        {copiedId === item.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
