import React from 'react';
import AssistantPanel from '../components/AssistantPanel';
import { Sparkles } from 'lucide-react';

export default function AssistantPage() {
  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 700, marginBottom: '6px' }}>Communication Assistant</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
            Transform hostile messages, generate de-escalating safe replies, and foster constructive discussions.
          </p>
        </div>

        <div style={{
          display: 'flex', alignItems: 'center', gap: '8px',
          background: 'rgba(236, 53, 164, 0.12)', border: '1px solid rgba(236, 53, 164, 0.3)',
          padding: '6px 14px', borderRadius: 'var(--radius-full)', color: 'var(--accent-secondary)', fontSize: '0.85rem', fontWeight: 600
        }}>
          <Sparkles size={16} /> 5 Tones & 5 Safety Tools
        </div>
      </div>

      <AssistantPanel />
    </div>
  );
}
