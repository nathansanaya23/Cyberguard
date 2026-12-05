import React, { useState } from 'react';
import {
  CheckCircle,
  FileText,
  Info,
  RotateCcw,
  Flag
} from 'lucide-react';
import type { QueueItem, ModerationAction, QueuePriority } from '../types/moderation';

const INITIAL_QUEUE: QueueItem[] = [
  {
    id: 'mod-1',
    author: 'u/toxic_troll99',
    authorReputationScore: 18,
    platform: 'Reddit',
    threadTitle: 'r/AskTech: Debate on open source governance models',
    contextSnippet: 'In response to OP asking about consensus protocols...',
    flaggedText: 'You are an absolute moron and anyone working on this framework should be publicly humiliated.',
    timestamp: '12m ago',
    priority: 'Critical',
    severity: 'High',
    primaryCategory: 'harassment',
    toxicityScore: 88,
    aiSuggestedAction: 'remove',
    aiExplanation: 'Targeted character defamation with aggressive intent to incite harassment waves.',
    triggerPhrases: ['absolute moron', 'publicly humiliated'],
    status: 'pending'
  },
  {
    id: 'mod-2',
    author: 'u/shadow_hunter',
    authorReputationScore: 42,
    platform: 'Discord',
    threadTitle: '#general-gaming: Tournament announcement thread',
    contextSnippet: 'During team match scheduling...',
    flaggedText: 'I know your real name and I will find you if you throw our tournament match.',
    timestamp: '28m ago',
    priority: 'Critical',
    severity: 'Critical',
    primaryCategory: 'threat',
    toxicityScore: 97,
    aiSuggestedAction: 'escalate',
    aiExplanation: 'Credible personal intimidation and explicit offline threat indicators detected.',
    triggerPhrases: ['find you', 'know your real name'],
    status: 'pending'
  },
  {
    id: 'mod-3',
    author: 'u/crypto_oracle',
    authorReputationScore: 9,
    platform: 'Forum',
    threadTitle: 'Community Lounge: Weekly introductions',
    contextSnippet: 'First post on fresh account...',
    flaggedText: 'CLAIM $500 FREE CRYPTO! Guaranteed 400% ROI. Click here now: bit.ly/crypto-scam-link',
    timestamp: '45m ago',
    priority: 'High',
    severity: 'High',
    primaryCategory: 'spam_scam',
    toxicityScore: 84,
    aiSuggestedAction: 'remove',
    aiExplanation: 'High-confidence automated bot scam injection with spoofed shortened redirection link.',
    triggerPhrases: ['GUARANTEED 400% ROI', 'FREE CRYPTO'],
    status: 'pending'
  },
  {
    id: 'mod-4',
    author: 'u/curious_coder',
    authorReputationScore: 78,
    platform: 'Reddit',
    threadTitle: 'r/webdev: Feedback on my new React portfolio',
    contextSnippet: 'Code review discussion...',
    flaggedText: 'The code quality here is terrible and violates basic clean code principles. Please rewrite.',
    timestamp: '1h ago',
    priority: 'Medium',
    severity: 'Medium',
    primaryCategory: 'toxicity',
    toxicityScore: 44,
    aiSuggestedAction: 'warn',
    aiExplanation: 'Blunt technical critique that skirts community tone standards without personal malice.',
    triggerPhrases: ['terrible', 'violates basic'],
    status: 'pending'
  }
];

export default function ModeratorStudio() {
  const [queue, setQueue] = useState<QueueItem[]>(INITIAL_QUEUE);
  const [selectedItem, setSelectedItem] = useState<QueueItem>(INITIAL_QUEUE[0]);
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [decisionFeedback, setDecisionFeedback] = useState<string | null>(null);
  const [investigationOpen, setInvestigationOpen] = useState(false);

  const filteredQueue = queue.filter((item) => {
    if (filterPriority === 'all') return true;
    if (filterPriority === 'pending') return item.status === 'pending';
    if (filterPriority === 'resolved') return item.status === 'resolved';
    return item.priority.toLowerCase() === filterPriority.toLowerCase();
  });

  const handleDecision = (action: ModerationAction) => {
    if (!selectedItem) return;

    const updated = queue.map((item) => {
      if (item.id === selectedItem.id) {
        return {
          ...item,
          status: 'resolved' as const,
          humanDecision: action
        };
      }
      return item;
    });

    setQueue(updated);
    setSelectedItem({ ...selectedItem, status: 'resolved', humanDecision: action });
    setDecisionFeedback(`Action "${action.toUpperCase()}" logged successfully. AI decision copilot updated.`);
    setTimeout(() => setDecisionFeedback(null), 3000);
  };

  const handleMarkFalsePositive = () => {
    if (!selectedItem) return;
    const updated = queue.map((item) => {
      if (item.id === selectedItem.id) {
        return { ...item, isFalsePositive: true, status: 'resolved' as const, humanDecision: 'approve' as ModerationAction };
      }
      return item;
    });
    setQueue(updated);
    setSelectedItem({ ...selectedItem, isFalsePositive: true, status: 'resolved', humanDecision: 'approve' });
    setDecisionFeedback('Marked as False Positive. Feedback submitted to local learning layer.');
    setTimeout(() => setDecisionFeedback(null), 3000);
  };

  const handleResetQueue = () => {
    setQueue(INITIAL_QUEUE);
    setSelectedItem(INITIAL_QUEUE[0]);
  };

  const getPriorityColor = (p: QueuePriority) => {
    switch (p) {
      case 'Critical': return '#EF4444';
      case 'High': return '#F97316';
      case 'Medium': return '#EAB308';
      default: return '#10B981';
    }
  };

  return (
    <div style={{ maxWidth: '1300px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
            <h1 style={{ fontSize: '2.2rem', fontWeight: 700 }}>Moderator Studio</h1>
            <span className="badge-preview">Copilot Interface</span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
            Human-in-the-loop priority queue, AI suggested actions, and incident case investigations.
          </p>
        </div>

        <button
          onClick={handleResetQueue}
          style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: 'rgba(255, 255, 255, 0.05)', border: '1px solid var(--border-standard)',
            padding: '8px 14px', borderRadius: 'var(--radius-full)', color: 'var(--text-muted)', fontSize: '0.82rem',
            cursor: 'pointer'
          }}
        >
          <RotateCcw size={14} /> Reset Demo Queue
        </button>
      </div>

      {/* Demo Notification Banner */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 18px',
        borderRadius: 'var(--radius-md)', background: 'rgba(245, 158, 11, 0.08)',
        border: '1px solid rgba(245, 158, 11, 0.25)', fontSize: '0.85rem', color: 'var(--text-muted)'
      }}>
        <Info size={16} color="#F59E0B" style={{ flexShrink: 0 }} />
        <span>
          <strong style={{ color: 'var(--text-main)' }}>Demonstration Records:</strong> The queue below represents simulated flagged items from forum threads for Phase 1 verification. Human decision copilot remains strictly in control.
        </span>
      </div>

      {/* Feedback Alert */}
      {decisionFeedback && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px',
          borderRadius: 'var(--radius-md)', background: 'rgba(16, 185, 129, 0.15)',
          border: '1px solid rgba(16, 185, 129, 0.35)', color: 'var(--accent-success)', fontSize: '0.88rem', fontWeight: 600
        }}>
          <CheckCircle size={18} /> {decisionFeedback}
        </div>
      )}

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {[
          { id: 'all', label: `All Incidents (${queue.length})` },
          { id: 'pending', label: `Pending (${queue.filter(i => i.status === 'pending').length})` },
          { id: 'critical', label: 'Critical Risk' },
          { id: 'high', label: 'High Risk' },
          { id: 'resolved', label: `Resolved (${queue.filter(i => i.status === 'resolved').length})` }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterPriority(tab.id)}
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.82rem',
              fontWeight: filterPriority === tab.id ? 600 : 400,
              border: `1px solid ${filterPriority === tab.id ? 'var(--border-active)' : 'var(--border-standard)'}`,
              background: filterPriority === tab.id
                ? 'linear-gradient(135deg, rgba(146, 41, 232, 0.25) 0%, rgba(236, 53, 164, 0.15) 100%)'
                : 'rgba(255, 255, 255, 0.04)',
              color: filterPriority === tab.id ? 'var(--text-main)' : 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── SPLIT WORKSPACE: QUEUE VS CASE INVESTIGATION ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 420px) minmax(0, 1fr)', gap: '24px', alignItems: 'stretch' }} className="moderator-grid">
        {/* Left: Priority Queue List */}
        <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>
              Moderator Priority Queue
            </span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Sorted by Severity & Urgency
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto', maxHeight: '600px' }}>
            {filteredQueue.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedItem(item)}
                  style={{
                    padding: '14px',
                    borderRadius: 'var(--radius-md)',
                    border: `1px solid ${isSelected ? 'var(--border-active)' : 'var(--border-standard)'}`,
                    background: isSelected
                      ? 'linear-gradient(135deg, rgba(146, 41, 232, 0.2) 0%, rgba(20, 10, 35, 0.8) 100%)'
                      : 'rgba(10, 4, 21, 0.4)',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '2px 6px',
                          borderRadius: '4px',
                          background: getPriorityColor(item.priority) + '25',
                          color: getPriorityColor(item.priority),
                          border: `1px solid ${getPriorityColor(item.priority)}50`
                        }}
                      >
                        {item.priority}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.platform}</span>
                    </div>

                    {item.status === 'resolved' ? (
                      <span style={{ fontSize: '0.72rem', color: 'var(--accent-success)', fontWeight: 600 }}>
                        Resolved ({item.humanDecision?.toUpperCase()})
                      </span>
                    ) : (
                      <span style={{ fontSize: '0.72rem', color: 'var(--accent-warning)' }}>{item.timestamp}</span>
                    )}
                  </div>

                  <p style={{
                    fontSize: '0.85rem',
                    color: 'var(--text-main)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap'
                  }}>
                    "{item.flaggedText}"
                  </p>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    <span>Author: {item.author}</span>
                    <span style={{ fontWeight: 600, color: getPriorityColor(item.priority) }}>
                      Risk: {item.toxicityScore}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Detailed Case Investigation & Decision Workspace */}
        {selectedItem && (
          <div className="card" style={{ padding: '28px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Case Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', borderBottom: '1px solid var(--border-standard)', paddingBottom: '16px' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                  <span style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>
                    Case #{selectedItem.id.toUpperCase()}
                  </span>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      padding: '2px 8px',
                      borderRadius: 'var(--radius-full)',
                      background: getPriorityColor(selectedItem.priority) + '25',
                      color: getPriorityColor(selectedItem.priority)
                    }}
                  >
                    {selectedItem.priority} Priority
                  </span>
                  {selectedItem.isFalsePositive && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-info)', fontWeight: 600 }}>
                      [False Positive Flagged]
                    </span>
                  )}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  Platform: <strong>{selectedItem.platform}</strong> · Thread: <em>{selectedItem.threadTitle}</em>
                </div>
              </div>

              {/* Author Stats */}
              <div style={{ padding: '10px 16px', borderRadius: 'var(--radius-md)', background: 'rgba(0, 0, 0, 0.3)', border: '1px solid var(--border-standard)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Author Trust Score</div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: selectedItem.authorReputationScore < 30 ? 'var(--accent-warning)' : 'var(--text-main)' }}>
                  {selectedItem.authorReputationScore} / 100
                </div>
              </div>
            </div>

            {/* Flagged Content View */}
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '8px' }}>
                Flagged Content & Context:
              </div>
              <div style={{
                background: 'rgba(10, 4, 21, 0.6)',
                border: '1px solid var(--border-standard)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                fontSize: '0.95rem',
                lineHeight: 1.6
              }}>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
                  Context: {selectedItem.contextSnippet}
                </div>
                <div style={{ color: 'var(--text-main)', fontWeight: 500 }}>
                  "{selectedItem.flaggedText}"
                </div>
              </div>
            </div>

            {/* AI Explanation & Triggers */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(146, 41, 232, 0.08) 0%, rgba(236, 53, 164, 0.05) 100%)',
              border: '1px solid var(--border-standard)',
              borderRadius: 'var(--radius-md)',
              padding: '16px'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--accent-secondary)' }}>
                  AI Copilot Risk Reasoning:
                </span>
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  AI Suggested Action: <strong style={{ color: 'var(--accent-primary)', textTransform: 'uppercase' }}>{selectedItem.aiSuggestedAction}</strong>
                </span>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-main)', lineHeight: 1.5, marginBottom: '10px' }}>
                {selectedItem.aiExplanation}
              </p>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Trigger Snippets:</span>
                {selectedItem.triggerPhrases.map((phrase, idx) => (
                  <span
                    key={idx}
                    style={{
                      background: 'rgba(239, 68, 68, 0.2)',
                      border: '1px solid rgba(239, 68, 68, 0.4)',
                      color: '#FCA5A5',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.78rem',
                      fontWeight: 600
                    }}
                  >
                    "{phrase}"
                  </span>
                ))}
              </div>
            </div>

            {/* Human Decision Buttons */}
            <div>
              <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '10px' }}>
                Human Moderation Decision (Human-in-the-Loop):
              </div>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <button
                  onClick={() => handleDecision('approve')}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 'var(--radius-md)',
                    background: selectedItem.humanDecision === 'approve' ? 'var(--accent-success)' : 'rgba(16, 185, 129, 0.12)',
                    border: '1px solid rgba(16, 185, 129, 0.4)',
                    color: selectedItem.humanDecision === 'approve' ? 'white' : '#6EE7B7',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  Approve (Keep)
                </button>

                <button
                  onClick={() => handleDecision('warn')}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 'var(--radius-md)',
                    background: selectedItem.humanDecision === 'warn' ? '#EAB308' : 'rgba(234, 179, 8, 0.12)',
                    border: '1px solid rgba(234, 179, 8, 0.4)',
                    color: selectedItem.humanDecision === 'warn' ? 'black' : '#FEF08A',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  Warn Author
                </button>

                <button
                  onClick={() => handleDecision('hide')}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 'var(--radius-md)',
                    background: selectedItem.humanDecision === 'hide' ? 'var(--accent-secondary)' : 'rgba(236, 53, 164, 0.12)',
                    border: '1px solid rgba(236, 53, 164, 0.4)',
                    color: selectedItem.humanDecision === 'hide' ? 'white' : '#F472B6',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  Hide / Blur
                </button>

                <button
                  onClick={() => handleDecision('remove')}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 'var(--radius-md)',
                    background: selectedItem.humanDecision === 'remove' ? 'var(--accent-warning)' : 'rgba(239, 68, 68, 0.12)',
                    border: '1px solid rgba(239, 68, 68, 0.4)',
                    color: selectedItem.humanDecision === 'remove' ? 'white' : '#FCA5A5',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  Remove Post
                </button>

                <button
                  onClick={() => handleDecision('escalate')}
                  style={{
                    padding: '10px 18px',
                    borderRadius: 'var(--radius-md)',
                    background: selectedItem.humanDecision === 'escalate' ? '#8B5CF6' : 'rgba(139, 92, 246, 0.12)',
                    border: '1px solid rgba(139, 92, 246, 0.4)',
                    color: selectedItem.humanDecision === 'escalate' ? 'white' : '#C4B5FD',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer'
                  }}
                >
                  Escalate to Safety Lead
                </button>
              </div>
            </div>

            {/* False Positive Feedback */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-standard)', paddingTop: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <button
                onClick={handleMarkFalsePositive}
                disabled={selectedItem.isFalsePositive}
                style={{
                  fontSize: '0.82rem',
                  color: selectedItem.isFalsePositive ? 'var(--text-muted)' : 'var(--accent-secondary)',
                  background: 'none',
                  border: 'none',
                  cursor: selectedItem.isFalsePositive ? 'not-allowed' : 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Flag size={14} /> Mark as False Positive (Send AI Learning Feedback)
              </button>

              <button
                onClick={() => setInvestigationOpen(!investigationOpen)}
                style={{
                  fontSize: '0.82rem',
                  color: 'var(--accent-primary)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 600
                }}
              >
                <FileText size={14} /> {investigationOpen ? 'Close Investigation Timeline' : 'View User Case History'}
              </button>
            </div>

            {/* Investigation Drawer */}
            {investigationOpen && (
              <div style={{
                background: 'rgba(0, 0, 0, 0.35)',
                border: '1px solid var(--border-standard)',
                borderRadius: 'var(--radius-md)',
                padding: '16px'
              }}>
                <div style={{ fontWeight: 600, fontSize: '0.9rem', marginBottom: '8px' }}>
                  Historical Incident Timeline for {selectedItem.author}:
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  <div>• <strong>2 days ago:</strong> Warned for aggressive tone in r/technology.</div>
                  <div>• <strong>5 days ago:</strong> Clean activity logged across 14 comments.</div>
                  <div>• <strong>2 weeks ago:</strong> Account registered with verified email.</div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        @media (max-width: 900px) {
          .moderator-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
}
