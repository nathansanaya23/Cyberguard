import React from 'react';
import { Construction } from 'lucide-react';

export default function PreviewPage({ title }: { title: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center' }}>
      <div className="card" style={{ padding: '48px', maxWidth: '500px', textAlign: 'center' }}>
        <div style={{ width: '80px', height: '80px', borderRadius: '20px', background: 'linear-gradient(135deg, rgba(146, 41, 232, 0.15) 0%, rgba(120, 35, 160, 0.1) 100%)', border: '1px solid rgba(146, 41, 232, 0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', boxShadow: '0 4px 16px rgba(146, 41, 232, 0.2)' }}>
          <Construction size={40} color="var(--accent-primary)" />
        </div>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '12px' }}>{title}</h2>
        <div style={{ display: 'inline-block', marginBottom: '16px' }}><span className="badge-preview">Preview</span></div>
        <p style={{ color: 'var(--text-muted)' }}>This module is not yet connected to a live backend. Features here will be activated in Phase 2.</p>
      </div>
    </div>
  );
}