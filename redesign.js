import fs from 'fs';
import path from 'path';

const indexCss = `
:root {
  --bg-base: #0B0719;
  --bg-sidebar: #100921;
  --bg-card: #12102A;
  
  --accent-primary: #9229E8;
  --accent-secondary: #EC35A4;
  
  --text-main: #F5F1FF;
  --text-muted: #B6ADD9;
  
  --border-color: #302452;
  
  --accent-success: #10B981;
  --accent-warning: #EF4444;
  --accent-info: #3B82F6;

  --font-heading: 'Outfit', sans-serif;
  --font-body: 'Inter', sans-serif;

  --radius-md: 12px;
  --radius-lg: 20px;
  --radius-full: 9999px;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: var(--bg-base);
  color: var(--text-main);
  font-family: var(--font-body);
  line-height: 1.5;
  -webkit-font-smoothing: antialiased;
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-heading);
  font-weight: 600;
  line-height: 1.2;
}

a {
  color: inherit;
  text-decoration: none;
}

button {
  font-family: inherit;
  cursor: pointer;
  border: none;
  background: none;
}

/* Layout Utilities */
.app-container {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  width: 280px;
  background-color: var(--bg-sidebar);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.main-workspace {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.scroll-area {
  flex: 1;
  overflow-y: auto;
  padding: 32px;
}

/* Components */
.card {
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 24px;
}

.btn-primary {
  background: linear-gradient(135deg, var(--accent-primary) 0%, var(--accent-secondary) 100%);
  color: white;
  padding: 12px 24px;
  border-radius: var(--radius-full);
  font-weight: 600;
  transition: opacity 0.2s, transform 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-primary:hover:not(:disabled) {
  opacity: 0.9;
  transform: translateY(-1px);
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.input-field {
  width: 100%;
  background: rgba(0,0,0,0.2);
  border: 1px solid var(--border-color);
  color: var(--text-main);
  padding: 16px;
  border-radius: var(--radius-md);
  font-family: inherit;
  transition: border-color 0.2s;
}

.input-field:focus {
  outline: none;
  border-color: var(--accent-primary);
}

textarea.input-field {
  resize: vertical;
  min-height: 120px;
}

.badge-preview {
  background: rgba(146, 41, 232, 0.2);
  color: var(--accent-primary);
  border: 1px solid rgba(146, 41, 232, 0.4);
  padding: 2px 8px;
  border-radius: var(--radius-full);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
}

/* Custom Scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: var(--bg-base);
}
::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--text-muted);
}
`;

const files = {
  'webapp/src/index.css': indexCss,
  
  'webapp/src/App.tsx': `import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/Dashboard';
import ScannerPage from './pages/ScannerPage';
import AssistantPage from './pages/AssistantPage';
import PreviewPage from './pages/PreviewPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route element={<AppLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/scanner" element={<ScannerPage />} />
        <Route path="/assistant" element={<AssistantPage />} />
        <Route path="/wellness" element={<PreviewPage title="Mental Wellness Dashboard" />} />
        <Route path="/moderator" element={<PreviewPage title="Moderator Studio" />} />
        <Route path="/community" element={<PreviewPage title="Community Insights" />} />
      </Route>
    </Routes>
  );
}

export default App;`,

  'webapp/src/components/AppLayout.tsx': `import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import TopHeader from './TopHeader';

export default function AppLayout() {
  return (
    <div className="app-container">
      <Sidebar />
      <div className="main-workspace">
        <TopHeader />
        <div className="scroll-area">
          <Outlet />
        </div>
      </div>
    </div>
  );
}`,

  'webapp/src/components/Sidebar.tsx': `import React from 'react';
import { NavLink } from 'react-router-dom';
import { Shield, Home, Sparkles, Wand2, Heart, Users, BarChart3, Settings, ChevronDown, User } from 'lucide-react';

export default function Sidebar() {
  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: <Home size={20} /> },
    { path: '/scanner', label: 'AI Scanner', icon: <Sparkles size={20} /> },
    { path: '/assistant', label: 'Rewrite Assistant', icon: <Wand2 size={20} /> },
    { path: '/wellness', label: 'Wellness', icon: <Heart size={20} />, preview: true },
    { path: '/moderator', label: 'Moderator Studio', icon: <Users size={20} />, preview: true },
    { path: '/community', label: 'Community Insights', icon: <BarChart3 size={20} />, preview: true },
  ];

  return (
    <div className="sidebar">
      {/* Branding */}
      <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ 
          background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
          padding: '8px', borderRadius: '12px', display: 'flex', color: 'white'
        }}>
          <Shield size={24} />
        </div>
        <div>
          <h2 style={{ fontSize: '1.2rem', color: 'var(--text-main)', letterSpacing: '-0.02em' }}>CyberGuard AI</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Safer Forums. Kinder Humans.</p>
        </div>
      </div>

      {/* Navigation */}
      <div style={{ padding: '0 16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', overflowY: 'auto' }}>
        {navItems.map(item => (
          <NavLink 
            key={item.path} 
            to={item.path}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px',
              borderRadius: 'var(--radius-md)', textDecoration: 'none',
              color: isActive ? 'var(--text-main)' : 'var(--text-muted)',
              background: isActive ? 'rgba(146, 41, 232, 0.15)' : 'transparent',
              borderLeft: isActive ? '3px solid var(--accent-primary)' : '3px solid transparent',
              transition: 'all 0.2s'
            })}
          >
            {item.icon}
            <span style={{ fontWeight: 500, flex: 1 }}>{item.label}</span>
            {item.preview && <span className="badge-preview" style={{ fontSize: '0.65rem', padding: '2px 6px' }}>Preview</span>}
          </NavLink>
        ))}
      </div>

      {/* User Profile Footer */}
      <div style={{ padding: '24px 16px', borderTop: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <User size={20} color="var(--text-muted)" />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-main)' }}>Sanaya (Demo)</div>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Student</div>
        </div>
        <ChevronDown size={16} color="var(--text-muted)" style={{ cursor: 'pointer' }} />
        <Settings size={18} color="var(--text-muted)" style={{ cursor: 'pointer', marginLeft: '8px' }} />
      </div>
    </div>
  );
}`,

  'webapp/src/components/TopHeader.tsx': `import React from 'react';
import { Moon, User } from 'lucide-react';

export default function TopHeader() {
  return (
    <div style={{ 
      height: '64px', borderBottom: '1px solid var(--border-color)', 
      display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
      padding: '0 32px', gap: '16px', background: 'var(--bg-base)'
    }}>
      <div style={{ 
        display: 'flex', alignItems: 'center', gap: '8px', 
        background: 'rgba(236, 53, 164, 0.1)', border: '1px solid rgba(236, 53, 164, 0.3)',
        padding: '4px 12px', borderRadius: 'var(--radius-full)'
      }}>
        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--accent-secondary)' }} />
        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--accent-secondary)', letterSpacing: '0.5px' }}>DEMO MODE</span>
      </div>
      
      <button style={{ color: 'var(--text-muted)' }}><Moon size={20} /></button>
      
      <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
        <User size={18} color="var(--text-main)" />
      </div>
    </div>
  );
}`,

  'webapp/src/pages/Dashboard.tsx': `import React from 'react';
import WelcomeSection from '../components/WelcomeSection';
import MetricCards from '../components/MetricCards';
import ScannerPanel from '../components/ScannerPanel';
import RecentActivityPanel from '../components/RecentActivityPanel';
import AssistantPanel from '../components/AssistantPanel';

export default function Dashboard() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '1400px', margin: '0 auto' }}>
      <WelcomeSection />
      <MetricCards />
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '24px' }}>
        <ScannerPanel />
        <RecentActivityPanel />
      </div>
      
      <AssistantPanel />
    </div>
  );
}`,

  'webapp/src/pages/ScannerPage.tsx': `import React from 'react';
import ScannerPanel from '../components/ScannerPanel';

export default function ScannerPage() {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '24px' }}>AI Scanner</h1>
      <ScannerPanel />
    </div>
  );
}`,

  'webapp/src/pages/AssistantPage.tsx': `import React from 'react';
import AssistantPanel from '../components/AssistantPanel';

export default function AssistantPage() {
  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: '24px' }}>Rewrite Assistant</h1>
      <AssistantPanel />
    </div>
  );
}`,

  'webapp/src/pages/PreviewPage.tsx': `import React from 'react';
import { Construction } from 'lucide-react';

export default function PreviewPage({ title }: { title: string }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', textAlign: 'center' }}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', padding: '48px', borderRadius: 'var(--radius-lg)', maxWidth: '500px' }}>
        <Construction size={48} color="var(--accent-primary)" style={{ margin: '0 auto 24px' }} />
        <h2 style={{ fontSize: '1.8rem', marginBottom: '12px' }}>{title}</h2>
        <div style={{ display: 'inline-block', marginBottom: '16px' }}><span className="badge-preview">Preview</span></div>
        <p style={{ color: 'var(--text-muted)' }}>This module is not yet connected to a live backend. Features here will be activated in Phase 2.</p>
      </div>
    </div>
  );
}`,

  'webapp/src/components/WelcomeSection.tsx': `import React, { useState } from 'react';
import { Sparkles, Shield, Sliders } from 'lucide-react';

export default function WelcomeSection() {
  const [shieldActive, setShieldActive] = useState(true);
  const [sensitivity, setSensitivity] = useState(50);
  
  const getSensitivityLabel = (val: number) => {
    if (val < 33) return 'Low';
    if (val < 66) return 'Medium';
    return 'High';
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '2.5rem', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
          Good Morning, Sanaya <Sparkles size={28} color="var(--accent-primary)" />
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Together for a safer, kinder internet.</p>
      </div>

      <div className="card" style={{ display: 'flex', gap: '32px', padding: '20px 32px' }}>
        {/* Master Shield */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(146, 41, 232, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(146, 41, 232, 0.3)' }}>
            <Shield size={24} color="var(--accent-primary)" />
          </div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '1.1rem', marginBottom: '4px' }}>Master Shield</div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '8px' }}>
              {shieldActive ? 'AI protection is active (Local Preview)' : 'Protection paused'}
            </div>
            <button 
              onClick={() => setShieldActive(!shieldActive)}
              style={{ width: '44px', height: '24px', borderRadius: '99px', background: shieldActive ? 'var(--accent-primary)' : 'var(--border-color)', position: 'relative', transition: '0.3s' }}
            >
              <div style={{ width: '18px', height: '18px', background: 'white', borderRadius: '50%', position: 'absolute', top: '3px', left: shieldActive ? '23px' : '3px', transition: '0.3s' }} />
            </button>
          </div>
        </div>

        <div style={{ width: '1px', background: 'var(--border-color)' }} />

        {/* AI Sensitivity */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(236, 53, 164, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid rgba(236, 53, 164, 0.3)' }}>
            <Sliders size={24} color="var(--accent-secondary)" />
          </div>
          <div style={{ width: '160px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontWeight: 600, fontSize: '1.1rem' }}>AI Sensitivity</span>
              <span style={{ color: 'var(--accent-secondary)', fontSize: '0.9rem', fontWeight: 600 }}>{getSensitivityLabel(sensitivity)}</span>
            </div>
            <input 
              type="range" min="0" max="100" value={sensitivity} 
              onChange={e => setSensitivity(parseInt(e.target.value))}
              style={{ width: '100%', accentColor: 'var(--accent-secondary)' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}`,

  'webapp/src/components/MetricCards.tsx': `import React from 'react';
import { Shield, AlertTriangle, XCircle, Heart, ArrowRight } from 'lucide-react';

export default function MetricCards() {
  const metrics = [
    { title: 'Total Scans', value: '0', caption: 'Content analysed today (Demo)', icon: <Shield size={24} color="var(--accent-primary)" />, bg: 'rgba(146, 41, 232, 0.1)', border: 'rgba(146, 41, 232, 0.3)' },
    { title: 'Flagged Content', value: '0', caption: 'Potentially harmful content', icon: <AlertTriangle size={24} color="var(--accent-warning)" />, bg: 'rgba(239, 68, 68, 0.1)', border: 'rgba(239, 68, 68, 0.3)' },
    { title: 'Blocked', value: '0', caption: 'Toxic content hidden', icon: <XCircle size={24} color="var(--accent-info)" />, bg: 'rgba(59, 130, 246, 0.1)', border: 'rgba(59, 130, 246, 0.3)' },
    { title: 'Safe Content', value: '0', caption: 'Positive & safe interactions', icon: <Heart size={24} color="var(--accent-success)" />, bg: 'rgba(16, 185, 129, 0.1)', border: 'rgba(16, 185, 129, 0.3)' }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px' }}>
      {metrics.map((m, i) => (
        <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: m.bg, border: \`1px solid \${m.border}\`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
            {m.icon}
          </div>
          <div style={{ fontSize: '1rem', color: 'var(--text-muted)', marginBottom: '4px' }}>{m.title}</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: '8px', lineHeight: 1 }}>{m.value}</div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{m.caption}</div>
          
          <div style={{ position: 'absolute', top: '24px', right: '24px', color: 'var(--border-color)' }}>
            <ArrowRight size={20} />
          </div>
        </div>
      ))}
    </div>
  );
}`,

  'webapp/src/components/ScannerPanel.tsx': `import React, { useState } from 'react';
import { Sparkles, Info, ShieldCheck, AlertTriangle } from 'lucide-react';

export default function ScannerPanel() {
  const [text, setText] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleScan = () => {
    if (!text.trim()) return;
    setIsScanning(true);
    setResult(null);
    
    // Simulate AI
    setTimeout(() => {
      const lower = text.toLowerCase();
      if (lower.includes('idiot') || lower.includes('hate') || lower.includes('kill')) {
        setResult({ safe: false, category: 'Toxic / Harassment', severity: 'High', msg: 'This text contains potentially harmful language.' });
      } else {
        setResult({ safe: true, category: 'Healthy', severity: 'Low', msg: 'No harmful content detected in this sample.' });
      }
      setIsScanning(false);
    }, 1200);
  };

  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
        <Sparkles size={24} color="var(--accent-primary)" />
        <h2 style={{ fontSize: '1.5rem' }}>AI Scanner</h2>
        <span className="badge-preview">Preview</span>
      </div>
      <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.95rem' }}>
        Paste a message, comment or post to check for hate speech, bullying or toxic content.
      </p>
      
      <div style={{ position: 'relative', marginBottom: '24px' }}>
        <textarea 
          className="input-field" 
          placeholder="Enter text here..."
          value={text}
          onChange={e => setText(e.target.value.slice(0, 500))}
        />
        <div style={{ position: 'absolute', bottom: '12px', right: '16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {text.length}/500
        </div>
      </div>
      
      <button className="btn-primary" onClick={handleScan} disabled={!text.trim() || isScanning} style={{ width: '100%', marginBottom: '16px' }}>
        {isScanning ? 'Analyzing...' : <><Sparkles size={18} /> Analyze</>}
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.85rem', justifyContent: 'center' }}>
        <Info size={14} /> Demo only — Results are illustrative and not real AI predictions.
      </div>

      {result && (
        <div style={{ marginTop: '24px', padding: '16px', borderRadius: 'var(--radius-md)', background: result.safe ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)', border: \`1px solid \${result.safe ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}\`, display: 'flex', gap: '16px' }}>
           <div style={{ paddingTop: '4px' }}>
             {result.safe ? <ShieldCheck color="var(--accent-success)" /> : <AlertTriangle color="var(--accent-warning)" />}
           </div>
           <div>
             <h4 style={{ color: result.safe ? 'var(--accent-success)' : 'var(--accent-warning)', marginBottom: '4px' }}>
               {result.category} (Severity: {result.severity})
             </h4>
             <p style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{result.msg}</p>
           </div>
        </div>
      )}
    </div>
  );
}`,

  'webapp/src/components/RecentActivityPanel.tsx': `import React from 'react';
import { Clock, Search, FileText } from 'lucide-react';

export default function RecentActivityPanel() {
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Clock size={20} color="var(--text-muted)" />
          <h2 style={{ fontSize: '1.25rem' }}>Recent Activity</h2>
        </div>
        <button style={{ color: 'var(--accent-primary)', fontSize: '0.9rem', fontWeight: 600 }}>View All</button>
      </div>
      
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', color: 'var(--text-muted)', padding: '40px 0' }}>
        <div style={{ position: 'relative', marginBottom: '24px' }}>
          <FileText size={64} color="var(--border-color)" />
          <Search size={32} color="var(--accent-primary)" style={{ position: 'absolute', bottom: '-8px', right: '-8px', background: 'var(--bg-card)', borderRadius: '50%', padding: '4px' }} />
        </div>
        <h3 style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>No recent Activity yet</h3>
        <p style={{ fontSize: '0.9rem', maxWidth: '200px' }}>Your scanned content and results will appear here once you start using the app.</p>
      </div>
    </div>
  );
}`,

  'webapp/src/components/AssistantPanel.tsx': `import React, { useState } from 'react';
import { Wand2, Sparkles, Copy, Check } from 'lucide-react';

export default function AssistantPanel() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState('Polite');
  const [output, setOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const modes = ['Polite', 'Professional', 'Neutral', 'Constructive', 'Friendly'];

  const handleGenerate = () => {
    if (!input.trim()) return;
    setIsGenerating(true);
    setTimeout(() => {
      setOutput(\`[\${mode} version of your text (Demo Mode)] \\n\\nWe appreciate your input, but let's review the guidelines to ensure our communication remains constructive.\`);
      setIsGenerating(false);
      setCopied(false);
    }, 1500);
  };

  const handleCopy = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
        <Wand2 size={24} color="var(--accent-secondary)" />
        <h2 style={{ fontSize: '1.5rem' }}>AI Rewrite Assistant</h2>
        <span className="badge-preview">Preview</span>
      </div>
      <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.95rem' }}>
        Get a kinder, safer or more professional version of your text.
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
        {/* Col 1 */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '12px' }}>Original text</div>
          <div style={{ position: 'relative', flex: 1, display: 'flex' }}>
            <textarea 
              className="input-field" 
              placeholder="Enter your text here..."
              value={input}
              onChange={e => setInput(e.target.value.slice(0, 500))}
              style={{ flex: 1, minHeight: '200px' }}
            />
            <div style={{ position: 'absolute', bottom: '12px', right: '16px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              {input.length}/500
            </div>
          </div>
        </div>

        {/* Col 2 */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '12px' }}>Choose a rewrite mode</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flex: 1 }}>
            {modes.map(m => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  padding: '12px 16px', borderRadius: 'var(--radius-md)', fontSize: '0.95rem',
                  textAlign: 'left', fontWeight: mode === m ? 600 : 400,
                  border: \`1px solid \${mode === m ? 'var(--accent-primary)' : 'var(--border-color)'}\`,
                  background: mode === m ? 'linear-gradient(90deg, rgba(146, 41, 232, 0.3) 0%, rgba(18, 16, 42, 0) 100%)' : 'rgba(0,0,0,0.2)',
                  color: mode === m ? 'var(--text-main)' : 'var(--text-muted)'
                }}
              >
                {m}
              </button>
            ))}
          </div>
          <button className="btn-primary" onClick={handleGenerate} disabled={!input.trim() || isGenerating} style={{ width: '100%', marginTop: '16px' }}>
            {isGenerating ? 'Generating...' : <><Sparkles size={18} /> Generate</>}
          </button>
        </div>

        {/* Col 3 */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '12px' }}>Rewritten output</div>
          <div style={{ 
            flex: 1, background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', 
            borderRadius: 'var(--radius-md)', padding: '16px', position: 'relative',
            display: 'flex', flexDirection: 'column',
            color: output ? 'var(--text-main)' : 'var(--text-muted)'
          }}>
            {!output ? (
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', opacity: 0.5 }}>
                <Sparkles size={32} style={{ marginBottom: '16px' }} />
                <p style={{ fontSize: '0.9rem' }}>Your rewritten text will appear here...</p>
              </div>
            ) : (
              <p style={{ flex: 1, whiteSpace: 'pre-wrap', paddingRight: '32px' }}>{output}</p>
            )}

            <button 
              onClick={handleCopy}
              disabled={!output}
              style={{
                position: 'absolute', bottom: '16px', right: '16px',
                width: '40px', height: '40px', borderRadius: '50%',
                background: 'var(--bg-card)', border: '1px solid var(--border-color)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: copied ? 'var(--accent-success)' : 'var(--text-main)',
                opacity: output ? 1 : 0.5, cursor: output ? 'pointer' : 'not-allowed'
              }}
            >
              {copied ? <Check size={18} /> : <Copy size={18} />}
            </button>
          </div>
          {copied && <div style={{ fontSize: '0.8rem', color: 'var(--accent-success)', textAlign: 'right', marginTop: '8px' }}>Copied to clipboard!</div>}
        </div>
      </div>
    </div>
  );
}`
};

for (const [filepath, content] of Object.entries(files)) {
  fs.writeFileSync(filepath, content);
}

console.log('Redesign components applied');
