import React, { useState } from 'react';
import ScannerPanel from '../components/ScannerPanel';
import LiveSocialScanner from '../components/LiveSocialScanner';
import { ShieldCheck, FileText, Radio } from 'lucide-react';

export default function ScannerPage() {
  const [activeTab, setActiveTab] = useState<'text' | 'social'>('text');

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 700, marginBottom: '6px' }}>AI Safety Scanner</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
            Inspect text or connect live Reddit and YouTube streams to detect toxicity, harassment, and threats.
          </p>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.3)',
          padding: '6px 14px', borderRadius: 'var(--radius-full)', color: '#6EE7B7', fontSize: '0.85rem', fontWeight: 600
        }}>
          <ShieldCheck size={16} /> 100% Local Inference Sandbox
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div style={{ display: 'flex', gap: '8px', borderBottom: '1px solid var(--border-standard)', paddingBottom: '12px' }}>
        <button
          onClick={() => setActiveTab('text')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.92rem',
            fontWeight: 600,
            cursor: 'pointer',
            background: activeTab === 'text' ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.05)',
            color: activeTab === 'text' ? '#FFF' : 'var(--text-muted)',
            border: activeTab === 'text' ? 'none' : '1px solid var(--border-standard)',
            transition: 'all 0.2s ease'
          }}
        >
          <FileText size={18} /> Direct Text Inspector
        </button>

        <button
          onClick={() => setActiveTab('social')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 20px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.92rem',
            fontWeight: 600,
            cursor: 'pointer',
            background: activeTab === 'social' ? 'var(--accent-primary)' : 'rgba(255, 255, 255, 0.05)',
            color: activeTab === 'social' ? '#FFF' : 'var(--text-muted)',
            border: activeTab === 'social' ? 'none' : '1px solid var(--border-standard)',
            transition: 'all 0.2s ease'
          }}
        >
          <Radio size={18} /> Live Social Streams (YouTube & Reddit)
        </button>
      </div>

      {activeTab === 'text' ? <ScannerPanel /> : <LiveSocialScanner />}
    </div>
  );
}
