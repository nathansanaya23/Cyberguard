import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Copy,
  Check,
  Info,
  Clock,
  HelpCircle,
  ShieldAlert,
  Sliders
} from 'lucide-react';
import type { DetectionResult } from '../types/detection';
import { detectionService } from '../services/DetectionService';
import { historyService } from '../services/HistoryService';
import { settingsService } from '../services/SettingsService';
import type { UserSettings } from '../types/settings';

interface ScannerPanelProps {
  onScanCompleted?: (result: DetectionResult) => void;
  initialText?: string;
}

const SAMPLE_TEXTS = [
  { label: 'Harassment', text: 'You are an absolute idiot and nobody likes you, shut up and leave!' },
  { label: 'Violent Threat', text: 'I know where you live and I will kill you if you show up.' },
  { label: 'Crypto Scam', text: 'URGENT: Guaranteed 500% profit in Bitcoin! Click here to send BTC now.' },
  { label: 'Hate Speech', text: 'Filthy immigrants need to go back to your country, we hate your kind.' },
  { label: 'Passive-Aggressive', text: 'Whatever, this whole pull request is a complete waste of time.' },
  { label: 'Technical Bug Report', text: 'There is a severe memory leak in the database connection pool on line 42.' },
  { label: 'Warm Compliment', text: 'Thank you so much for your thorough explanation, this was extremely helpful and well done!' },
  { label: 'Brief Greeting', text: 'hi' }
];

export default function ScannerPanel({ onScanCompleted, initialText = '' }: ScannerPanelProps) {
  const [text, setText] = useState(initialText);
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(settingsService.getSettings());

  useEffect(() => {
    const unsub = settingsService.subscribe((updated) => {
      setSettings(updated);
    });
    return unsub;
  }, []);

  const handleScan = async (overrideText?: string) => {
    const textToScan = (overrideText ?? text).trim();
    if (!textToScan || isScanning) return;

    setIsScanning(true);
    try {
      const res = await detectionService.analyzeText({
        text: textToScan,
        sensitivity: settings.sensitivity
      });
      setResult(res);
      historyService.addRecord(res);
      if (onScanCompleted) {
        onScanCompleted(res);
      }
    } finally {
      setIsScanning(false);
    }
  };

  const handleReset = () => {
    setText('');
    setResult(null);
    setCopied(false);
  };

  const handleCopySummary = () => {
    if (!result) return;
    const summary = `[CyberGuard AI Risk Assessment]\nStatus: ${result.safe ? 'Safe' : 'Harmful'}\nCategory: ${result.categoryLabel}\nSeverity: ${result.severity}\nRisk Score: ${result.overallScore}%\nConfidence: ${result.confidence}%\nExplanation: ${result.explanation}`;
    navigator.clipboard.writeText(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const loadSample = (sample: string) => {
    setText(sample);
    handleScan(sample);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleScan();
    }
  };

  const getSeverityColor = (sev: string) => {
    switch (sev) {
      case 'Critical': return '#EF4444';
      case 'Severe': return '#F97316';
      case 'High': return '#F59E0B';
      case 'Medium': return '#EAB308';
      default: return '#10B981';
    }
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              background: 'linear-gradient(135deg, rgba(146, 41, 232, 0.2) 0%, rgba(236, 53, 164, 0.15) 100%)',
              padding: '8px', borderRadius: '10px', display: 'flex', border: '1px solid var(--border-standard)'
            }}>
              <Sparkles size={22} color="var(--accent-primary)" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>AI Safety Scanner</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                Multi-category toxicity, threat, and harassment inspection
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
              <Sliders size={13} /> Active Sensitivity: <strong style={{ color: 'var(--accent-secondary)' }}>{settings.sensitivity}%</strong>
            </span>
            <span className="badge-preview">Dynamic Heuristics</span>
          </div>
        </div>

        {/* Demo notification banner */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px',
          borderRadius: 'var(--radius-md)', background: 'rgba(146, 41, 232, 0.08)',
          border: '1px solid var(--border-standard)', fontSize: '0.82rem', color: 'var(--text-muted)'
        }}>
          <Info size={15} color="var(--accent-primary)" style={{ flexShrink: 0 }} />
          <span>
            <strong>Dynamic Content Analyzer:</strong> Evaluates lexical polarity, harassment patterns, violent intimidation, and caps shouting in real-time.
          </span>
        </div>
      </div>

      {/* Quick Test Presets */}
      <div>
        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
          Test with sample presets:
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {SAMPLE_TEXTS.map((sample) => (
            <button
              key={sample.label}
              onClick={() => loadSample(sample.text)}
              disabled={isScanning}
              style={{
                fontSize: '0.78rem',
                padding: '6px 12px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border-standard)',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-hover)';
                e.currentTarget.style.color = 'var(--text-main)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border-standard)';
                e.currentTarget.style.color = 'var(--text-muted)';
              }}
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Textarea & Character Count */}
      <div style={{ position: 'relative' }}>
        <textarea
          className="input-field"
          rows={5}
          placeholder="Paste or type content here to analyze (e.g. comment, direct message, or forum post)... Press Ctrl+Enter to scan"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 1000))}
          onKeyDown={handleKeyDown}
          style={{ paddingBottom: '36px', fontSize: '0.95rem', lineHeight: 1.6 }}
        />
        <div style={{
          position: 'absolute', bottom: '12px', right: '16px',
          display: 'flex', alignItems: 'center', gap: '12px',
          fontSize: '0.78rem', color: text.length > 900 ? 'var(--accent-warning)' : 'var(--text-muted)'
        }}>
          <span>{text.length} / 1000 characters</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
        <button
          className="btn-primary"
          onClick={() => handleScan()}
          disabled={!text.trim() || isScanning}
          style={{ flex: 1, minWidth: '180px', padding: '14px 24px' }}
        >
          {isScanning ? (
            <>
              <Clock size={18} className="spin-animation" /> Analyzing Risk...
            </>
          ) : (
            <>
              <Sparkles size={18} /> Analyze Content
            </>
          )}
        </button>

        <button
          onClick={handleReset}
          disabled={!text && !result}
          style={{
            padding: '14px 20px',
            borderRadius: 'var(--radius-full)',
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid var(--border-standard)',
            color: 'var(--text-muted)',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.9rem',
            cursor: !text && !result ? 'not-allowed' : 'pointer',
            opacity: !text && !result ? 0.5 : 1
          }}
        >
          <RotateCcw size={16} /> Reset
        </button>
      </div>

      {/* Scan Results View */}
      {result && (
        <div
          style={{
            marginTop: '8px',
            padding: '24px',
            borderRadius: 'var(--radius-lg)',
            background: result.safe
              ? 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(10, 4, 21, 0.8) 100%)'
              : 'linear-gradient(135deg, rgba(239, 68, 68, 0.08) 0%, rgba(10, 4, 21, 0.8) 100%)',
            border: `1px solid ${result.safe ? 'rgba(16, 185, 129, 0.35)' : 'rgba(239, 68, 68, 0.35)'}`,
            display: 'flex',
            flexDirection: 'column',
            gap: '20px'
          }}
        >
          {/* Top Result Banner */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
              <div style={{
                width: '44px', height: '44px', borderRadius: '12px',
                background: result.safe ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                border: `1px solid ${result.safe ? 'rgba(16, 185, 129, 0.4)' : 'rgba(239, 68, 68, 0.4)'}`
              }}>
                {result.safe ? <ShieldCheck size={26} color="var(--accent-success)" /> : <AlertTriangle size={26} color="var(--accent-warning)" />}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px', flexWrap: 'wrap' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: result.safe ? 'var(--accent-success)' : 'var(--accent-warning)' }}>
                    {result.safe ? result.categoryLabel : `${result.severity} Risk Detected`}
                  </h3>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '3px 10px',
                      borderRadius: 'var(--radius-full)',
                      background: getSeverityColor(result.severity) + '25',
                      color: getSeverityColor(result.severity),
                      border: `1px solid ${getSeverityColor(result.severity)}50`
                    }}
                  >
                    Severity: {result.severity}
                  </span>
                </div>
                <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                  Primary Classification: <strong style={{ color: 'var(--text-main)' }}>{result.categoryLabel}</strong>
                </div>
              </div>
            </div>

            {/* Score & Confidence */}
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.8rem', fontWeight: 800, lineHeight: 1, color: getSeverityColor(result.severity) }}>
                  {result.overallScore}%
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Toxicity Risk Score</div>
              </div>

              <div style={{ textAlign: 'right', borderLeft: '1px solid var(--border-standard)', paddingLeft: '20px' }}>
                <div style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-main)' }}>
                  {result.confidence}%
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>AI Confidence</div>
              </div>
            </div>
          </div>

          {/* Explainable AI Layer */}
          <div style={{
            background: 'rgba(0, 0, 0, 0.3)',
            border: '1px solid var(--border-standard)',
            borderRadius: 'var(--radius-md)',
            padding: '16px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent-secondary)', fontWeight: 600, fontSize: '0.88rem', marginBottom: '6px' }}>
              <HelpCircle size={15} /> Explainable AI Rationale:
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', lineHeight: 1.6 }}>
              {result.explanation}
            </p>

            {result.triggerPhrases.length > 0 && (
              <div style={{ marginTop: '12px', display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Trigger Evidence:</span>
                {result.triggerPhrases.map((phrase, i) => (
                  <span
                    key={i}
                    style={{
                      background: 'rgba(239, 68, 68, 0.2)',
                      border: '1px solid rgba(239, 68, 68, 0.4)',
                      color: '#FCA5A5',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.8rem',
                      fontWeight: 600
                    }}
                  >
                    "{phrase}"
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Multi-Category Breakdown */}
          <div>
            <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '10px' }}>
              Multi-Category Risk Breakdown:
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px' }}>
              {result.categoryBreakdown.map((cat) => (
                <div
                  key={cat.category}
                  style={{
                    background: 'rgba(0, 0, 0, 0.25)',
                    border: '1px solid var(--border-standard)',
                    borderRadius: '8px',
                    padding: '10px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '4px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>{cat.label}</span>
                    <span style={{ fontWeight: 600, color: getSeverityColor(cat.severity) }}>{cat.score}%</span>
                  </div>
                  <div style={{ height: '4px', background: 'rgba(255, 255, 255, 0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${cat.score}%`, background: getSeverityColor(cat.severity), borderRadius: '2px' }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Action & Toolbar */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            borderTop: '1px solid var(--border-standard)', paddingTop: '16px', flexWrap: 'wrap', gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert size={16} color="var(--accent-primary)" />
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Recommended Shield Action: <strong style={{ color: 'var(--text-main)' }}>{result.recommendedAction} Content</strong>
              </span>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={handleCopySummary}
                style={{
                  display: 'flex', alignItems: 'center', gap: '6px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  border: '1px solid var(--border-standard)',
                  padding: '8px 14px', borderRadius: 'var(--radius-full)',
                  fontSize: '0.82rem', color: copied ? 'var(--accent-success)' : 'var(--text-main)',
                  cursor: 'pointer'
                }}
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
                {copied ? 'Copied Summary' : 'Copy Report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
