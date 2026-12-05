import fs from 'fs';
import path from 'path';

const files = {
  'webapp/src/main.tsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { BrowserRouter } from 'react-router-dom';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);`,

  'webapp/src/App.tsx': `import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navigation from './components/Navigation';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Scanner from './pages/Scanner';
import Assistant from './pages/Assistant';

function App() {
  return (
    <>
      <Navigation />
      <main style={{ paddingTop: '80px', minHeight: 'calc(100vh - 80px)' }}>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/scanner" element={<Scanner />} />
          <Route path="/assistant" element={<Assistant />} />
          {/* Fallbacks for P1/P2 pages */}
          <Route path="/wellness" element={<div className="container" style={{padding: '40px'}}><h1 style={{marginBottom:'10px'}}>Wellness</h1><p>Preview: Mental Wellness Dashboard (Phase 2)</p></div>} />
          <Route path="/moderator" element={<div className="container" style={{padding: '40px'}}><h1 style={{marginBottom:'10px'}}>Moderator Studio</h1><p>Preview: AI Moderator Assistant (Phase 2)</p></div>} />
          <Route path="/community" element={<div className="container" style={{padding: '40px'}}><h1 style={{marginBottom:'10px'}}>Community Intelligence</h1><p>Preview: Community Health (Phase 2)</p></div>} />
        </Routes>
      </main>
    </>
  );
}

export default App;`,

  'webapp/src/components/Navigation.tsx': `import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Shield, Home, LayoutDashboard, Search, MessageSquare, Heart, ShieldAlert, Users } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Navigation() {
  const location = useLocation();
  
  const navItems = [
    { path: '/', label: 'Home', icon: <Home size={18} /> },
    { path: '/dashboard', label: 'My Safety', icon: <LayoutDashboard size={18} /> },
    { path: '/scanner', label: 'Scanner', icon: <Search size={18} /> },
    { path: '/assistant', label: 'Assistant', icon: <MessageSquare size={18} /> },
    { path: '/wellness', label: 'Wellness', icon: <Heart size={18} /> },
    { path: '/moderator', label: 'Moderator', icon: <ShieldAlert size={18} /> },
    { path: '/community', label: 'Community', icon: <Users size={18} /> },
  ];

  return (
    <nav style={{
      position: 'fixed', top: 0, width: '100%', zIndex: 100,
      background: 'rgba(18, 9, 26, 0.8)', backdropFilter: 'blur(12px)',
      borderBottom: '1px solid rgba(139, 92, 246, 0.1)'
    }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '80px' }}>
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--accent-violet), var(--accent-pink))',
            borderRadius: '12px', padding: '8px', display: 'flex', color: 'white'
          }}>
            <Shield size={24} />
          </div>
          <span style={{ fontSize: '1.25rem', fontWeight: 600, fontFamily: 'var(--font-heading)' }}>
            CyberGuard AI
          </span>
        </Link>
        
        <div style={{ display: 'flex', gap: '8px' }}>
          {navItems.map(item => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path} style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px',
                borderRadius: '99px', fontSize: '0.9rem', fontWeight: 500,
                color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                background: isActive ? 'rgba(139, 92, 246, 0.15)' : 'transparent',
                transition: 'all 0.2s'
              }}>
                {item.icon}
                {isActive && <span>{item.label}</span>}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}`,

  'webapp/src/pages/Landing.tsx': `import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ShieldCheck, MessageSquareWarning, Zap, Lock } from 'lucide-react';

export default function Landing() {
  return (
    <div>
      <section style={{ padding: '120px 0', textAlign: 'center' }} className="container">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 16px', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.2)', borderRadius: '99px', marginBottom: '32px' }}>
            <span style={{ color: 'var(--accent-violet)', fontWeight: 600, fontSize: '0.875rem' }}>NEW</span>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Introducing the AI Safety Twin</span>
          </div>
          <h1 style={{ fontSize: '4rem', marginBottom: '24px', letterSpacing: '-0.02em', background: 'linear-gradient(to right, #FFF, #A78BFA)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Your internet. Your rules. Your safety.
          </h1>
          <p style={{ fontSize: '1.25rem', color: 'var(--text-muted)', maxWidth: '600px', margin: '0 auto 48px' }}>
            Next-generation GenAI content moderation that gives you total control over your digital experience. Detect, rewrite, and protect in real-time.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
            <Link to="/scanner" className="btn-primary" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
              Try the Safety Scanner
            </Link>
            <Link to="/dashboard" className="btn-secondary" style={{ padding: '16px 32px', fontSize: '1.1rem' }}>
              Meet Your Digital Bodyguard
            </Link>
          </div>
        </motion.div>
      </section>

      <section className="container" style={{ padding: '80px 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
          {[
            { title: 'Real-time Detection', icon: <Zap color="var(--accent-lime)" />, desc: 'Instant analysis of text for toxicity, harassment, and hate speech using local AI models.', tag: 'Phase 1' },
            { title: 'AI Rewrite Assistant', icon: <MessageSquareWarning color="var(--accent-warning)" />, desc: 'Transform aggressive language into constructive communication instantly.', tag: 'Phase 1' },
            { title: 'Total Privacy', icon: <Lock color="var(--accent-pink)" />, desc: 'Your data stays on your device. Client-side inference ensures zero data leaks.', tag: 'Core' },
          ].map((f, i) => (
            <motion.div key={i} className="glass-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 + 0.3 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                <div style={{ background: 'rgba(255,255,255,0.05)', padding: '12px', borderRadius: '12px' }}>{f.icon}</div>
                <span className="badge badge-info" style={{ height: 'fit-content' }}>{f.tag}</span>
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>{f.title}</h3>
              <p style={{ color: 'var(--text-muted)' }}>{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}`,

  'webapp/src/pages/Dashboard.tsx': `import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Shield, ShieldAlert, Activity, Settings2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [shieldActive, setShieldActive] = useState(true);
  const [sensitivity, setSensitivity] = useState(75);

  return (
    <div className="container" style={{ padding: '40px 0' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '8px' }}>Welcome back.</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Here is your daily safety overview.</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--bg-tertiary)', padding: '12px 24px', borderRadius: '99px', border: '1px solid var(--glass-border)' }}>
          <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: shieldActive ? 'var(--accent-lime)' : 'var(--text-muted)', boxShadow: shieldActive ? '0 0 10px var(--accent-lime)' : 'none' }}></div>
          <span style={{ fontWeight: 600 }}>{shieldActive ? 'Safe Browsing Active' : 'Protection Disabled'}</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px', marginBottom: '24px' }}>
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings2 size={20} color="var(--accent-violet)" /> Protection Settings
            </h2>
            <span className="badge badge-info">Local Only (Phase 1)</span>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px' }}>
              <div>
                <h4 style={{ fontSize: '1.1rem', marginBottom: '4px' }}>Master Shield</h4>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Toggle all content filtering</p>
              </div>
              <button 
                onClick={() => setShieldActive(!shieldActive)}
                style={{ width: '56px', height: '32px', borderRadius: '99px', background: shieldActive ? 'var(--accent-violet)' : 'var(--bg-tertiary)', position: 'relative', transition: '0.3s' }}
              >
                <div style={{ width: '24px', height: '24px', background: 'white', borderRadius: '50%', position: 'absolute', top: '4px', left: shieldActive ? '28px' : '4px', transition: '0.3s' }} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', opacity: shieldActive ? 1 : 0.5, pointerEvents: shieldActive ? 'auto' : 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <h4 style={{ fontSize: '1.1rem' }}>AI Sensitivity Level</h4>
                <span style={{ color: 'var(--accent-violet)', fontWeight: 600 }}>{sensitivity}%</span>
              </div>
              <input 
                type="range" min="0" max="100" value={sensitivity} 
                onChange={e => setSensitivity(parseInt(e.target.value))}
                style={{ width: '100%', accentColor: 'var(--accent-violet)' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                <span>Lenient</span>
                <span>Strict</span>
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Activity size={20} color="var(--accent-pink)" /> Quick Actions
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', flex: 1, justifyContent: 'center' }}>
            <Link to="/scanner" className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              Open Scanner
            </Link>
            <Link to="/assistant" className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
              Rewrite Assistant
            </Link>
          </div>
        </div>
      </div>

      <div className="glass-panel">
        <h2 style={{ fontSize: '1.5rem', marginBottom: '24px' }}>Recent Activity</h2>
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
          <ShieldAlert size={48} opacity={0.5} style={{ margin: '0 auto 16px' }} />
          <h3 style={{ marginBottom: '8px', color: 'var(--text-primary)' }}>No threats detected yet</h3>
          <p>Your history is clean. (Note: History tracking requires extension integration in Phase 2)</p>
        </div>
      </div>
    </div>
  );
}`,

  'webapp/src/pages/Scanner.tsx': `import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Loader2, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function Scanner() {
  const [input, setInput] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleScan = () => {
    if (!input.trim()) return;
    setIsScanning(true);
    setResult(null);
    
    // Simulate API call/Local Inference
    setTimeout(() => {
      const lowerInput = input.toLowerCase();
      if (lowerInput.includes('idiot') || lowerInput.includes('stupid')) {
        setResult({
          safe: false,
          score: 85,
          severity: 'High',
          category: 'Personal Attack / Harassment',
          explanation: 'Contains direct insults targeting an individual.',
          phrase: 'idiot/stupid'
        });
      } else if (lowerInput.includes('kill') || lowerInput.includes('die')) {
        setResult({
          safe: false,
          score: 98,
          severity: 'Critical',
          category: 'Violent Threat',
          explanation: 'Contains explicit references to violence or death.',
          phrase: 'kill/die'
        });
      } else {
        setResult({
          safe: true,
          score: 5,
          severity: 'Low',
          category: 'Healthy',
          explanation: 'No harmful content detected in this sample.'
        });
      }
      setIsScanning(false);
    }, 1500);
  };

  return (
    <div className="container" style={{ padding: '40px 0', maxWidth: '800px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <span className="badge badge-info" style={{ marginBottom: '16px', display: 'inline-block' }}>Demo Data Preview</span>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>AI Safety Scanner</h1>
        <p style={{ color: 'var(--text-muted)' }}>Paste any text to analyze its toxicity, risk score, and category reasoning.</p>
      </div>

      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <textarea 
          className="input-field" 
          placeholder="Paste text here... (e.g. 'You are an idiot')"
          value={input}
          onChange={e => setInput(e.target.value)}
          style={{ marginBottom: '16px' }}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{input.length} characters</span>
          <button className="btn-primary" onClick={handleScan} disabled={isScanning || !input.trim()}>
            {isScanning ? <Loader2 className="animate-spin" /> : <Search />} Analyze Text
          </button>
        </div>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="glass-panel" 
            style={{ 
              border: \`1px solid \${result.safe ? 'var(--accent-lime)' : 'var(--accent-danger)'}\`,
              background: result.safe ? 'rgba(132, 204, 22, 0.05)' : 'rgba(239, 68, 68, 0.05)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px' }}>
              <div style={{ padding: '16px', background: 'rgba(0,0,0,0.2)', borderRadius: '50%' }}>
                {result.safe ? <ShieldCheck size={32} color="var(--accent-lime)" /> : <AlertTriangle size={32} color="var(--accent-danger)" />}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '1.5rem', color: result.safe ? 'var(--accent-lime)' : 'var(--accent-danger)' }}>
                    {result.severity} Risk Detected
                  </h3>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{result.score}%</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>AI Confidence</div>
                  </div>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                  <div>
                    <h4 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>Category</h4>
                    <p style={{ fontWeight: 500 }}>{result.category}</p>
                  </div>
                  <div>
                    <h4 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '4px' }}>Trigger Phrase</h4>
                    <p style={{ fontWeight: 500, color: 'var(--accent-warning)' }}>{result.phrase || 'None'}</p>
                  </div>
                </div>

                <div style={{ padding: '16px', background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>
                  <h4 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '8px' }}>AI Explanation</h4>
                  <p>{result.explanation}</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}`,

  'webapp/src/pages/Assistant.tsx': `import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MessageSquareWarning, Wand2, Copy, Check } from 'lucide-react';

export default function Assistant() {
  const [input, setInput] = useState('This design is complete garbage, fix it now.');
  const [mode, setMode] = useState('Polite');
  const [output, setOutput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  const modes = ['Polite', 'Professional', 'Neutral', 'Constructive', 'Friendly'];

  const handleRewrite = () => {
    setIsGenerating(true);
    setTimeout(() => {
      // Mock generation for Phase 1 demo
      const results: Record<string, string> = {
        'Polite': 'Excuse me, but I believe this design could use some improvements. Could we review it together?',
        'Professional': 'There are a few issues with the current design iteration. Please revise it according to the requirements.',
        'Neutral': 'The design requires modifications.',
        'Constructive': 'I see what you were going for, but the design isn\\'t quite hitting the mark yet. Let\\'s focus on adjusting the layout.',
        'Friendly': 'Hey! The design is a good start, but we might need to tweak a few things to make it perfect. Let me know if you need help!'
      };
      setOutput(results[mode] || results['Polite']);
      setIsGenerating(false);
      setCopied(false);
    }, 1200);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="container" style={{ padding: '40px 0', maxWidth: '800px' }}>
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>AI Rewrite Assistant</h1>
        <p style={{ color: 'var(--text-muted)' }}>Transform aggressive or poorly worded messages into constructive communication.</p>
      </div>

      <div className="glass-panel" style={{ marginBottom: '24px' }}>
        <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Original Message</h3>
        <textarea 
          className="input-field" 
          value={input}
          onChange={e => setInput(e.target.value)}
          style={{ marginBottom: '24px' }}
        />

        <h3 style={{ marginBottom: '16px', fontSize: '1.1rem' }}>Select Tone</h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '24px' }}>
          {modes.map(m => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                padding: '8px 16px', borderRadius: '99px', fontSize: '0.9rem',
                border: \`1px solid \${mode === m ? 'var(--accent-violet)' : 'var(--glass-border)'}\`,
                background: mode === m ? 'rgba(139, 92, 246, 0.2)' : 'var(--bg-tertiary)',
                color: mode === m ? 'white' : 'var(--text-muted)'
              }}
            >
              {m}
            </button>
          ))}
        </div>

        <button className="btn-primary" onClick={handleRewrite} disabled={isGenerating || !input} style={{ width: '100%', justifyContent: 'center' }}>
          {isGenerating ? 'Generating...' : <><Wand2 size={18} /> Rewrite Message</>}
        </button>
      </div>

      {output && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel" style={{ position: 'relative' }}>
          <h3 style={{ marginBottom: '16px', fontSize: '1.1rem', color: 'var(--accent-lime)' }}>Rewritten Result</h3>
          <p style={{ fontSize: '1.1rem', lineHeight: 1.6, paddingRight: '40px' }}>{output}</p>
          
          <button 
            className="btn-icon" 
            onClick={handleCopy}
            style={{ position: 'absolute', top: '24px', right: '24px' }}
            title="Copy to clipboard"
          >
            {copied ? <Check color="var(--accent-lime)" /> : <Copy />}
          </button>
        </motion.div>
      )}
    </div>
  );
}`
};

for (const [filepath, content] of Object.entries(files)) {
  fs.writeFileSync(filepath, content);
}

console.log('App components created');
