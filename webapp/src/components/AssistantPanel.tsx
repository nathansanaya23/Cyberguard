import React, { useState } from 'react';
import {
  Wand2,
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  MessageSquare,
  Heart,
  Scale,
  GraduationCap,
  Info,
  Clock
} from 'lucide-react';
import type { RewriteTone, SafeReplyGoal, AssistantTool } from '../types/assistant';
import { rewriteService } from '../services/RewriteService';

const ASSISTANT_TABS: { id: AssistantTool; label: string; icon: React.ReactNode }[] = [
  { id: 'rewriter', label: 'Tone Rewriter', icon: <Wand2 size={16} /> },
  { id: 'safe_reply', label: 'Safe Reply Generator', icon: <MessageSquare size={16} /> },
  { id: 'empathy', label: 'Empathy Rewriter', icon: <Heart size={16} /> },
  { id: 'mediation', label: 'AI Mediation Assistant', icon: <Scale size={16} /> },
  { id: 'coach', label: 'Community Coach', icon: <GraduationCap size={16} /> }
];

const REWRITE_TONES: RewriteTone[] = ['Polite', 'Professional', 'Neutral', 'Constructive', 'Friendly'];

const SAMPLE_INPUTS: Record<AssistantTool, { label: string; text: string }[]> = {
  rewriter: [
    { label: 'Harsh Review', text: 'This pull request is complete garbage. Did you even test it before submitting?' },
    { label: 'Frustrated Email', text: 'Stop ignoring my messages and reply immediately, this is ridiculous.' }
  ],
  safe_reply: [
    { label: 'Bait Comment', text: 'You have no idea what you are talking about, your whole team is a joke.' },
    { label: 'Hostile Accusation', text: 'You stole this idea from another creator and are taking all the credit.' }
  ],
  empathy: [
    { label: 'Aggressive Outburst', text: 'I am sick and tired of you constantly messing up the database migrations!' },
    { label: 'Dismissive Rejection', text: 'Your proposal makes zero sense. Do not waste our meeting time with this.' }
  ],
  mediation: [
    { label: 'Escalating Argument', text: 'You always blame everyone else whenever deadlines slip. Take some responsibility!' }
  ],
  deescalation: [
    { label: 'Heated Conflict', text: 'You are completely wrong and everyone in the thread knows it.' }
  ],
  coach: [
    { label: 'Forum Etiquette', text: 'How should our moderators handle heated debates regarding controversial technical changes?' }
  ]
};

export default function AssistantPanel() {
  const [activeTab, setActiveTab] = useState<AssistantTool>('rewriter');
  const [input, setInput] = useState('This design iteration is completely terrible, fix it now.');
  const [selectedTone, setSelectedTone] = useState<RewriteTone>('Polite');
  const [selectedReplyGoal, setSelectedReplyGoal] = useState<SafeReplyGoal>('neutral');
  const [output, setOutput] = useState('');
  const [rationale, setRationale] = useState('');
  const [extraTips, setExtraTips] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!input.trim() || isGenerating) return;
    setIsGenerating(true);
    setCopied(false);
    setExtraTips([]);

    try {
      if (activeTab === 'rewriter') {
        const res = await rewriteService.rewriteMessage(input, selectedTone);
        setOutput(res.rewrittenText);
        setRationale(res.rationale);
      } else if (activeTab === 'safe_reply') {
        const res = await rewriteService.generateSafeReply(input, selectedReplyGoal);
        setOutput(res.rewrittenText);
        setRationale(res.rationale);
      } else if (activeTab === 'empathy') {
        const res = await rewriteService.empathyRewrite(input);
        setOutput(res.rewrittenText);
        setRationale(res.rationale);
      } else if (activeTab === 'mediation') {
        const res = await rewriteService.getMediationAdvice(input);
        setOutput(res.suggestion);
        setRationale(res.rationale);
        setExtraTips(res.deescalationSteps);
      } else if (activeTab === 'coach') {
        const res = await rewriteService.getCommunityCoachAdvice(input);
        setOutput(res.guidance);
        setRationale(res.title);
        setExtraTips(res.tips);
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setInput('');
    setOutput('');
    setRationale('');
    setExtraTips([]);
    setCopied(false);
  };

  const loadPreset = (sampleText: string) => {
    setInput(sampleText);
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              background: 'linear-gradient(135deg, rgba(236, 53, 164, 0.2) 0%, rgba(146, 41, 232, 0.15) 100%)',
              padding: '8px', borderRadius: '10px', display: 'flex', border: '1px solid var(--border-standard)'
            }}>
              <Wand2 size={22} color="var(--accent-secondary)" />
            </div>
            <div>
              <h2 style={{ fontSize: '1.4rem', fontWeight: 700 }}>GenAI Communication Assistant</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                De-escalate tension, generate constructive replies, and maintain digital empathy
              </p>
            </div>
          </div>
          <span className="badge-preview">Synthetic GenAI Demo</span>
        </div>

        {/* Demo banner */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px',
          borderRadius: 'var(--radius-md)', background: 'rgba(236, 53, 164, 0.08)',
          border: '1px solid var(--border-standard)', fontSize: '0.82rem', color: 'var(--text-muted)'
        }}>
          <Info size={15} color="var(--accent-secondary)" style={{ flexShrink: 0 }} />
          <span>
            <strong>Phase 1 Demonstration Assistant:</strong> Outputs are generated locally using calibrated demo transforms. Full on-device LLM generation is prepared for Phase 3.
          </span>
        </div>
      </div>

      {/* Tool Navigation Tabs */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
        {ASSISTANT_TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              setActiveTab(tab.id);
              setOutput('');
              setRationale('');
              setExtraTips([]);
            }}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.85rem',
              fontWeight: 600,
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              border: `1px solid ${activeTab === tab.id ? 'var(--border-active)' : 'var(--border-standard)'}`,
              background: activeTab === tab.id
                ? 'linear-gradient(135deg, rgba(146, 41, 232, 0.25) 0%, rgba(236, 53, 164, 0.15) 100%)'
                : 'rgba(255, 255, 255, 0.04)',
              color: activeTab === tab.id ? 'var(--text-main)' : 'var(--text-muted)',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.2s'
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Main Grid: Input & Options vs Output */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Left Column: Input and Mode Selection */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
                {activeTab === 'safe_reply' ? 'Incoming Provocative Message:' : 'Input Draft to Transform:'}
              </span>
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{input.length} / 500</span>
            </div>

            <textarea
              className="input-field"
              rows={4}
              placeholder="Enter text to rewrite or reply to..."
              value={input}
              onChange={(e) => setInput(e.target.value.slice(0, 500))}
              style={{ fontSize: '0.92rem', lineHeight: 1.5 }}
            />
          </div>

          {/* Quick Presets for current tab */}
          {SAMPLE_INPUTS[activeTab] && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Presets:</span>
              {SAMPLE_INPUTS[activeTab].map((p) => (
                <button
                  key={p.label}
                  onClick={() => loadPreset(p.text)}
                  style={{
                    fontSize: '0.75rem',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(255, 255, 255, 0.04)',
                    border: '1px solid var(--border-standard)',
                    color: 'var(--text-muted)',
                    cursor: 'pointer'
                  }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {/* Specific Mode Controls depending on active tab */}
          {activeTab === 'rewriter' && (
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                Select Desired Communication Tone:
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {REWRITE_TONES.map((tone) => (
                  <button
                    key={tone}
                    onClick={() => setSelectedTone(tone)}
                    style={{
                      padding: '8px 14px',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.82rem',
                      fontWeight: selectedTone === tone ? 600 : 400,
                      border: `1px solid ${selectedTone === tone ? 'var(--border-active)' : 'var(--border-standard)'}`,
                      background: selectedTone === tone
                        ? 'linear-gradient(135deg, rgba(146, 41, 232, 0.3) 0%, rgba(236, 53, 164, 0.2) 100%)'
                        : 'rgba(0, 0, 0, 0.25)',
                      color: selectedTone === tone ? 'var(--text-main)' : 'var(--text-muted)',
                      cursor: 'pointer'
                    }}
                  >
                    {tone}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'safe_reply' && (
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                Select Reply Strategy:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                {[
                  { id: 'neutral', label: 'Neutral Response' },
                  { id: 'educational', label: 'Educational Context' },
                  { id: 'professional', label: 'Professional Boundary' },
                  { id: 'ignore', label: 'Ignore / Disengage' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedReplyGoal(item.id as SafeReplyGoal)}
                    style={{
                      padding: '8px 12px',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.82rem',
                      textAlign: 'left',
                      fontWeight: selectedReplyGoal === item.id ? 600 : 400,
                      border: `1px solid ${selectedReplyGoal === item.id ? 'var(--border-active)' : 'var(--border-standard)'}`,
                      background: selectedReplyGoal === item.id
                        ? 'linear-gradient(135deg, rgba(146, 41, 232, 0.25) 0%, rgba(236, 53, 164, 0.15) 100%)'
                        : 'rgba(0, 0, 0, 0.25)',
                      color: selectedReplyGoal === item.id ? 'var(--text-main)' : 'var(--text-muted)',
                      cursor: 'pointer'
                    }}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action Row */}
          <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
            <button
              className="btn-primary"
              onClick={handleGenerate}
              disabled={!input.trim() || isGenerating}
              style={{ flex: 1, padding: '12px 20px' }}
            >
              {isGenerating ? (
                <>
                  <Clock size={16} className="spin-animation" /> Generating...
                </>
              ) : (
                <>
                  <Sparkles size={16} /> Generate {activeTab === 'safe_reply' ? 'Safe Reply' : 'Rewrite'}
                </>
              )}
            </button>
            <button
              onClick={handleReset}
              disabled={!input && !output}
              style={{
                padding: '12px 16px',
                borderRadius: 'var(--radius-full)',
                background: 'rgba(255, 255, 255, 0.04)',
                border: '1px solid var(--border-standard)',
                color: 'var(--text-muted)',
                cursor: !input && !output ? 'not-allowed' : 'pointer',
                opacity: !input && !output ? 0.5 : 1
              }}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        {/* Right Column: AI Transformed Output */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)' }}>
              AI Transformed Output:
            </span>
            {copied && <span style={{ fontSize: '0.8rem', color: 'var(--accent-success)' }}>Copied to clipboard!</span>}
          </div>

          <div
            style={{
              flex: 1,
              minHeight: '220px',
              background: 'linear-gradient(135deg, rgba(12, 6, 24, 0.7) 0%, rgba(8, 4, 18, 0.8) 100%)',
              border: '1px solid var(--border-standard)',
              borderRadius: 'var(--radius-md)',
              padding: '20px',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative'
            }}
          >
            {!output ? (
              <div style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                color: 'var(--text-muted)',
                opacity: 0.6,
                padding: '24px'
              }}>
                <Wand2 size={36} color="var(--border-hover)" style={{ marginBottom: '12px' }} />
                <p style={{ fontSize: '0.9rem' }}>
                  Click "Generate" to see the kinder, safer, or professional rewritten output here.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '16px' }}>
                <p style={{
                  fontSize: '0.98rem',
                  lineHeight: 1.7,
                  color: 'var(--text-main)',
                  whiteSpace: 'pre-wrap',
                  paddingRight: '36px'
                }}>
                  {output}
                </p>

                {rationale && (
                  <div style={{
                    marginTop: 'auto',
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'rgba(255, 255, 255, 0.03)',
                    border: '1px solid var(--border-standard)',
                    fontSize: '0.82rem',
                    color: 'var(--text-muted)'
                  }}>
                    <strong style={{ color: 'var(--accent-secondary)' }}>AI Transformation Rationale:</strong> {rationale}
                  </div>
                )}

                {extraTips.length > 0 && (
                  <div style={{
                    padding: '12px',
                    borderRadius: '8px',
                    background: 'rgba(16, 185, 129, 0.08)',
                    border: '1px solid rgba(16, 185, 129, 0.25)',
                    fontSize: '0.82rem'
                  }}>
                    <div style={{ fontWeight: 600, color: 'var(--accent-success)', marginBottom: '6px' }}>
                      De-escalation Steps:
                    </div>
                    <ul style={{ paddingLeft: '18px', color: 'var(--text-main)', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {extraTips.map((tip, i) => (
                        <li key={i}>{tip}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Copy button */}
                <button
                  onClick={handleCopy}
                  style={{
                    position: 'absolute',
                    top: '16px',
                    right: '16px',
                    width: '36px',
                    height: '36px',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, rgba(146, 41, 232, 0.2) 0%, rgba(236, 53, 164, 0.15) 100%)',
                    border: '1px solid var(--border-elevated)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: copied ? 'var(--accent-success)' : 'var(--text-main)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  title="Copy to clipboard"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
