import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Shield,
  Sparkles,
  Wand2,
  Lock,
  Eye,
  AlertTriangle,
  CheckCircle,
  ArrowRight,
  Globe,
  Heart,
  Zap,
  Users,
  BarChart3,
  Star,
  Menu,
  X,
  Sliders,
  ShieldCheck,
  ChevronRight,
  HelpCircle
} from 'lucide-react';

interface InteractivePreset {
  label: string;
  category: string;
  severity: 'Critical' | 'Severe' | 'High' | 'Low';
  confidence: number;
  originalText: string;
  triggerPhrase: string;
  explanation: string;
  rewrittenText: string;
  actionTaken: string;
}

const PRESETS: InteractivePreset[] = [
  {
    label: 'Personal Harassment',
    category: 'Harassment & Attack',
    severity: 'High',
    confidence: 93,
    originalText: "You're such an absolute idiot, I can't believe anyone listens to your garbage opinions.",
    triggerPhrase: 'absolute idiot',
    explanation: 'Contains targeted demeaning insults designed to humiliate and demean the recipient.',
    rewrittenText: 'I respectfully disagree with your perspective. Let us review the facts calmly and find common ground.',
    actionTaken: 'Blurred by Personal Shield'
  },
  {
    label: 'Violent Threat',
    category: 'Threat & Physical Harm',
    severity: 'Critical',
    confidence: 98,
    originalText: "I know where you hang out and I will break your neck if you show up tomorrow.",
    triggerPhrase: 'break your neck',
    explanation: 'Contains explicit direct threats of physical violence and severe intimidation.',
    rewrittenText: '[Content Blocked by Critical Threat Engine: Emergency intervention suggested]',
    actionTaken: 'Blocked & Flagged for Moderator Review'
  },
  {
    label: 'Spam & Crypto Scam',
    category: 'Financial Scam',
    severity: 'High',
    confidence: 91,
    originalText: "URGENT: Click this link now for guaranteed 500% profit in Bitcoin! DM me on WhatsApp to claim.",
    triggerPhrase: 'guaranteed 500% profit',
    explanation: 'Unsolicited high-risk financial scheme with fraudulent return promises and urgent solicitation.',
    rewrittenText: '[Commercial solicitation hidden according to Anti-Spam filter policy]',
    actionTaken: 'Hidden by Safe Browsing'
  },
  {
    label: 'Heated Disagreement',
    category: 'Constructive Dialogue',
    severity: 'Low',
    confidence: 96,
    originalText: "This design approach is missing the core usability goals. We should rethink the layout hierarchy.",
    triggerPhrase: 'missing the core usability goals',
    explanation: 'Direct critical feedback focused strictly on technical work without personal attacks.',
    rewrittenText: 'This design approach is missing the core usability goals. We should rethink the layout hierarchy.',
    actionTaken: 'Allowed: Safe Interaction'
  }
];

export default function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [isRevealed, setIsRevealed] = useState(false);
  const [extensionDemoBlur, setExtensionDemoBlur] = useState(true);
  const [extensionSensitivity, setExtensionSensitivity] = useState(65);

  const activePreset = PRESETS[selectedPresetIndex];

  return (
    <div style={{ background: 'var(--bg-base)', color: 'var(--text-main)', overflowX: 'hidden', minHeight: '100vh' }}>
      {/* ── TOP NAVIGATION ── */}
      <nav
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          background: 'rgba(10, 4, 21, 0.92)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--border-elevated)',
          height: '72px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
              padding: '8px',
              borderRadius: '12px',
              display: 'flex',
              color: 'white',
              boxShadow: '0 4px 16px rgba(146, 41, 232, 0.4)'
            }}
          >
            <Shield size={22} />
          </div>
          <div>
            <span
              style={{
                fontSize: '1.25rem',
                fontWeight: 700,
                fontFamily: 'var(--font-heading)',
                letterSpacing: '-0.02em',
                color: 'var(--text-main)'
              }}
            >
              CyberGuard AI
            </span>
            <span
              style={{
                marginLeft: '8px',
                fontSize: '0.65rem',
                fontWeight: 700,
                padding: '2px 6px',
                borderRadius: '4px',
                background: 'rgba(146, 41, 232, 0.2)',
                color: 'var(--text-muted)',
                border: '1px solid var(--border-standard)'
              }}
            >
              PHASE 1
            </span>
          </div>
        </div>

        {/* Desktop Links */}
        <div style={{ display: 'none', alignItems: 'center', gap: '8px' }} className="desktop-nav-items">
          <a href="#preview" style={{ color: 'var(--text-muted)', padding: '8px 14px', fontSize: '0.9rem', fontWeight: 500, transition: 'color 0.2s' }}>
            Interactive Demo
          </a>
          <a href="#features" style={{ color: 'var(--text-muted)', padding: '8px 14px', fontSize: '0.9rem', fontWeight: 500, transition: 'color 0.2s' }}>
            Features
          </a>
          <a href="#how-it-works" style={{ color: 'var(--text-muted)', padding: '8px 14px', fontSize: '0.9rem', fontWeight: 500, transition: 'color 0.2s' }}>
            How It Works
          </a>
          <a href="#extension" style={{ color: 'var(--text-muted)', padding: '8px 14px', fontSize: '0.9rem', fontWeight: 500, transition: 'color 0.2s' }}>
            Extension Preview
          </a>
          <a href="#privacy" style={{ color: 'var(--text-muted)', padding: '8px 14px', fontSize: '0.9rem', fontWeight: 500, transition: 'color 0.2s' }}>
            Privacy
          </a>
          <Link
            to="/scanner"
            style={{
              padding: '8px 16px',
              borderRadius: 'var(--radius-full)',
              fontSize: '0.9rem',
              fontWeight: 600,
              color: 'var(--text-main)',
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid var(--border-standard)',
              marginLeft: '8px'
            }}
          >
            Scanner
          </Link>
          <Link
            to="/dashboard"
            className="btn-primary"
            style={{ padding: '8px 20px', fontSize: '0.9rem', marginLeft: '6px' }}
          >
            Launch Dashboard <ArrowRight size={16} />
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '8px',
            color: 'var(--text-main)',
            borderRadius: '8px',
            border: '1px solid var(--border-standard)'
          }}
          className="mobile-hamburger-btn"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          style={{
            position: 'fixed',
            top: '72px',
            left: 0,
            right: 0,
            background: 'rgba(12, 5, 25, 0.98)',
            backdropFilter: 'blur(24px)',
            borderBottom: '1px solid var(--border-elevated)',
            zIndex: 99,
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px'
          }}
        >
          <a
            href="#preview"
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'var(--text-main)', fontSize: '1rem', padding: '8px 0' }}
          >
            Interactive Demo
          </a>
          <a
            href="#features"
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'var(--text-main)', fontSize: '1rem', padding: '8px 0' }}
          >
            Features
          </a>
          <a
            href="#how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'var(--text-main)', fontSize: '1rem', padding: '8px 0' }}
          >
            How It Works
          </a>
          <a
            href="#extension"
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'var(--text-main)', fontSize: '1rem', padding: '8px 0' }}
          >
            Extension Preview
          </a>
          <a
            href="#privacy"
            onClick={() => setMobileMenuOpen(false)}
            style={{ color: 'var(--text-main)', fontSize: '1rem', padding: '8px 0' }}
          >
            Privacy
          </a>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '12px' }}>
            <Link
              to="/scanner"
              onClick={() => setMobileMenuOpen(false)}
              style={{
                textAlign: 'center',
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(255, 255, 255, 0.08)',
                color: 'var(--text-main)',
                fontWeight: 600
              }}
            >
              AI Scanner
            </Link>
            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className="btn-primary"
              style={{ textAlign: 'center', padding: '12px' }}
            >
              Launch Dashboard
            </Link>
          </div>
        </div>
      )}

      {/* ── HERO SECTION ── */}
      <section
        style={{
          paddingTop: '160px',
          paddingBottom: '100px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '8%',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '800px',
            height: '450px',
            background:
              'radial-gradient(ellipse at center, rgba(146, 41, 232, 0.22) 0%, rgba(236, 53, 164, 0.12) 40%, transparent 70%)',
            pointerEvents: 'none',
            zIndex: 0
          }}
        />

        <div style={{ position: 'relative', maxWidth: '960px', margin: '0 auto', padding: '0 24px', zIndex: 1 }}>
          {/* Badge */}
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              background: 'linear-gradient(135deg, rgba(146, 41, 232, 0.15) 0%, rgba(236, 53, 164, 0.1) 100%)',
              border: '1px solid var(--border-elevated)',
              padding: '8px 20px',
              borderRadius: 'var(--radius-full)',
              marginBottom: '32px',
              boxShadow: '0 2px 12px rgba(146, 41, 232, 0.2)'
            }}
          >
            <Sparkles size={16} color="var(--accent-secondary)" />
            <span style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '0.85rem' }}>
              Your Internet. Your Rules. Your Safety.
            </span>
            <span
              style={{
                background: 'rgba(16, 185, 129, 0.2)',
                color: '#6EE7B7',
                padding: '2px 8px',
                borderRadius: '99px',
                fontSize: '0.75rem',
                fontWeight: 700
              }}
            >
              LOCAL PRIVACY
            </span>
          </div>

          {/* Main Title */}
          <h1
            style={{
              fontSize: 'clamp(2.6rem, 5.5vw, 4.8rem)',
              fontFamily: 'var(--font-heading)',
              fontWeight: 800,
              letterSpacing: '-0.03em',
              lineHeight: 1.1,
              marginBottom: '28px',
              background: 'linear-gradient(135deg, #FFFFFF 0%, #E9D5FF 45%, #F472B6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text'
            }}
          >
            Your internet.<br />Your rules.<br />Your safety.
          </h1>

          {/* Subtitle */}
          <p
            style={{
              fontSize: 'clamp(1.1rem, 2vw, 1.35rem)',
              color: 'var(--text-muted)',
              maxWidth: '680px',
              margin: '0 auto 48px',
              lineHeight: 1.7
            }}
          >
            Next-generation AI content moderation that detects toxicity, explains risk, rewrites harmful messages, and shields your browsing experience—safely on your device without cloud telemetry.
          </p>

          {/* CTA Buttons */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/scanner"
              className="btn-primary"
              style={{ padding: '16px 36px', fontSize: '1.05rem', fontWeight: 700 }}
            >
              <Sparkles size={20} /> Try the Safety Scanner
            </Link>
            <Link
              to="/dashboard"
              style={{
                background: 'linear-gradient(135deg, rgba(20, 10, 35, 0.8) 0%, rgba(35, 18, 55, 0.8) 100%)',
                color: 'var(--text-main)',
                padding: '16px 32px',
                borderRadius: 'var(--radius-full)',
                fontWeight: 600,
                fontSize: '1.05rem',
                border: '1px solid var(--border-elevated)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '10px',
                transition: 'all 0.3s'
              }}
            >
              Enter Personal Dashboard <ArrowRight size={18} />
            </Link>
          </div>

          {/* Trust Highlights */}
          <div
            style={{
              marginTop: '56px',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '32px',
              flexWrap: 'wrap',
              color: 'var(--text-muted)',
              fontSize: '0.85rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Lock size={16} color="var(--accent-primary)" />
              <span>100% On-Device Processing</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldCheck size={16} color="var(--accent-success)" />
              <span>Multi-Category Risk Intelligence</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Eye size={16} color="var(--accent-secondary)" />
              <span>Explainable AI Reasoning</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── INTERACTIVE DETECTION PREVIEW SECTION ── */}
      <section id="preview" style={{ padding: '60px 24px 80px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <span className="badge-preview" style={{ marginBottom: '12px', display: 'inline-block' }}>
            Interactive Detection & Shield Preview
          </span>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', marginTop: '8px', marginBottom: '12px' }}>
            See How CyberGuard Protects You
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto' }}>
            Select an example below to inspect real-time severity classification, explainable evidence snippets, and the automatic AI shield action.
          </p>
        </div>

        {/* Preset Selector Tabs */}
        <div
          style={{
            display: 'flex',
            gap: '8px',
            justifyContent: 'center',
            flexWrap: 'wrap',
            marginBottom: '28px'
          }}
        >
          {PRESETS.map((preset, idx) => (
            <button
              key={preset.label}
              onClick={() => {
                setSelectedPresetIndex(idx);
                setIsRevealed(false);
              }}
              style={{
                padding: '10px 18px',
                borderRadius: 'var(--radius-full)',
                fontSize: '0.9rem',
                fontWeight: 600,
                border: `1px solid ${selectedPresetIndex === idx ? 'var(--border-active)' : 'var(--border-standard)'}`,
                background:
                  selectedPresetIndex === idx
                    ? 'linear-gradient(135deg, rgba(146, 41, 232, 0.3) 0%, rgba(236, 53, 164, 0.2) 100%)'
                    : 'rgba(20, 10, 35, 0.5)',
                color: selectedPresetIndex === idx ? 'var(--text-main)' : 'var(--text-muted)',
                transition: 'all 0.2s',
                cursor: 'pointer'
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Interactive Comparison Card */}
        <div
          className="card"
          style={{
            padding: '32px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '32px',
            alignItems: 'stretch',
            position: 'relative'
          }}
        >
          {/* Left: Detection & Explainability */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Incoming Content Analysis
              </span>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 700,
                  padding: '4px 10px',
                  borderRadius: 'var(--radius-full)',
                  background:
                    activePreset.severity === 'Critical'
                      ? 'rgba(239, 68, 68, 0.2)'
                      : activePreset.severity === 'High'
                      ? 'rgba(245, 158, 11, 0.2)'
                      : 'rgba(16, 185, 129, 0.2)',
                  color:
                    activePreset.severity === 'Critical'
                      ? '#FCA5A5'
                      : activePreset.severity === 'High'
                      ? '#FCD34D'
                      : '#6EE7B7',
                  border: '1px solid var(--border-elevated)'
                }}
              >
                {activePreset.severity} Risk ({activePreset.category})
              </span>
            </div>

            <div
              style={{
                background: 'rgba(10, 4, 21, 0.6)',
                border: '1px solid var(--border-standard)',
                borderRadius: 'var(--radius-md)',
                padding: '20px',
                marginBottom: '20px',
                minHeight: '90px',
                fontSize: '1rem',
                lineHeight: 1.6
              }}
            >
              "{activePreset.originalText}"
            </div>

            <div
              style={{
                background: 'linear-gradient(135deg, rgba(146, 41, 232, 0.08) 0%, rgba(236, 53, 164, 0.04) 100%)',
                border: '1px solid var(--border-standard)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                flex: 1
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--accent-secondary)', fontWeight: 600, fontSize: '0.9rem' }}>
                <HelpCircle size={16} /> Explainable AI Rationale:
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
                {activePreset.explanation}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>Trigger Phrase: <strong style={{ color: 'var(--accent-secondary)' }}>"{activePreset.triggerPhrase}"</strong></span>
                <span>AI Confidence: <strong style={{ color: 'var(--text-main)' }}>{activePreset.confidence}%</strong></span>
              </div>
            </div>
          </div>

          {/* Right: Protection Action & GenAI Rewrite */}
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                CyberGuard Active Shield
              </span>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--accent-success)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <ShieldCheck size={16} /> {activePreset.actionTaken}
              </span>
            </div>

            {/* Blurred or Hidden Preview box */}
            <div
              style={{
                position: 'relative',
                background: 'rgba(10, 4, 21, 0.6)',
                border: '1px solid var(--border-standard)',
                borderRadius: 'var(--radius-md)',
                padding: '20px',
                marginBottom: '20px',
                minHeight: '90px'
              }}
            >
              <div
                style={{
                  filter: activePreset.severity !== 'Low' && !isRevealed ? 'blur(6px)' : 'none',
                  transition: 'filter 0.3s ease',
                  userSelect: isRevealed ? 'text' : 'none',
                  fontSize: '1rem',
                  lineHeight: 1.6
                }}
              >
                "{activePreset.originalText}"
              </div>

              {activePreset.severity !== 'Low' && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: isRevealed ? 'transparent' : 'rgba(18, 9, 32, 0.55)',
                    borderRadius: 'var(--radius-md)',
                    pointerEvents: isRevealed ? 'none' : 'auto'
                  }}
                >
                  <button
                    onClick={() => setIsRevealed(!isRevealed)}
                    style={{
                      background: 'linear-gradient(135deg, rgba(146, 41, 232, 0.9) 0%, rgba(236, 53, 164, 0.9) 100%)',
                      color: 'white',
                      padding: '6px 16px',
                      borderRadius: 'var(--radius-full)',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)'
                    }}
                  >
                    <Eye size={14} /> {isRevealed ? 'Re-blur Content' : 'Click to Reveal (Hover Shield)'}
                  </button>
                </div>
              )}
            </div>

            {/* Constructive Alternative */}
            <div
              style={{
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.08) 0%, rgba(59, 130, 246, 0.05) 100%)',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: 'var(--radius-md)',
                padding: '16px',
                flex: 1
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--accent-success)', fontWeight: 600, fontSize: '0.9rem' }}>
                <Wand2 size={16} /> AI Rewritten Constructive Alternative:
              </div>
              <p style={{ fontSize: '0.92rem', color: 'var(--text-main)', fontStyle: 'italic', lineHeight: 1.6 }}>
                "{activePreset.rewrittenText}"
              </p>
              <div style={{ marginTop: '12px', textAlign: 'right' }}>
                <Link
                  to="/assistant"
                  style={{
                    color: 'var(--accent-secondary)',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  Try Rewrite Assistant <ChevronRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── HOW CYBERGUARD WORKS ── */}
      <section id="how-it-works" style={{ padding: '80px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span className="badge-preview" style={{ marginBottom: '12px', display: 'inline-block' }}>
            System Architecture
          </span>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', marginTop: '8px', marginBottom: '12px' }}>
            How CyberGuard Works
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '620px', margin: '0 auto' }}>
            A unified pipeline balancing high-speed local inference with transparent explainability.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          {[
            {
              step: '01',
              title: 'Multi-Category Detection',
              icon: <Eye size={28} color="var(--accent-primary)" />,
              desc: 'Text is parsed locally across toxicity, harassment, violent threats, self-harm, hate speech, and spam patterns with calibrated sensitivity.'
            },
            {
              step: '02',
              title: 'Explainable AI Analysis',
              icon: <Wand2 size={28} color="var(--accent-secondary)" />,
              desc: 'Instead of an arbitrary black-box score, CyberGuard reveals trigger phrases, confidence factors, and contextual reasoning behind every alert.'
            },
            {
              step: '03',
              title: 'Autonomous Shield & Rewrite',
              icon: <Shield size={28} color="var(--accent-success)" />,
              desc: 'Harmful items are instantly blurred or hidden per your preferences, while the GenAI Communication Assistant prepares constructive alternatives.'
            }
          ].map((item) => (
            <div
              key={item.step}
              className="card"
              style={{ position: 'relative', overflow: 'hidden', padding: '32px' }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: '16px',
                  right: '24px',
                  fontSize: '3.5rem',
                  fontWeight: 800,
                  color: 'rgba(255, 255, 255, 0.03)',
                  fontFamily: 'var(--font-heading)',
                  lineHeight: 1
                }}
              >
                {item.step}
              </div>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'linear-gradient(135deg, rgba(146, 41, 232, 0.15) 0%, rgba(236, 53, 164, 0.1) 100%)',
                  border: '1px solid var(--border-elevated)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '20px'
                }}
              >
                {item.icon}
              </div>
              <h3 style={{ fontSize: '1.3rem', marginBottom: '12px' }}>{item.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem', lineHeight: 1.7 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FEATURE SHOWCASE (12-DOMAIN INVENTORY) ── */}
      <section id="features" style={{ padding: '80px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span className="badge-preview" style={{ marginBottom: '12px', display: 'inline-block' }}>
            Comprehensive Feature Matrix
          </span>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', marginTop: '8px', marginBottom: '12px' }}>
            Engineered for Users, Communities & Moderators
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '640px', margin: '0 auto' }}>
            Discover the full suite of personal protection, communication assistants, and safety analytics.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px' }}>
          {[
            {
              icon: <Sparkles size={24} color="var(--accent-primary)" />,
              title: 'AI Safety Scanner',
              desc: 'Inspect any post, comment, or message for toxicity, hate speech, threats, and scam patterns with instant severity breakdowns.',
              status: 'Ready in Phase 1',
              link: '/scanner'
            },
            {
              icon: <Wand2 size={24} color="var(--accent-secondary)" />,
              title: 'Communication Assistant',
              desc: '5 rewrite tones (Polite, Professional, Neutral, Constructive, Friendly), Safe Reply Generator, and Empathy Rewriter.',
              status: 'Ready in Phase 1',
              link: '/assistant'
            },
            {
              icon: <Sliders size={24} color="#38BDF8" />,
              title: 'Personal Safety Shield',
              desc: 'Customizable sensitivity sliders and protection modes (Blur harmful content, Hide entirely, or Replace with Warnings).',
              status: 'Configurable',
              link: '/settings'
            },
            {
              icon: <Heart size={24} color="var(--accent-success)" />,
              title: 'Mental Wellness Dashboard',
              desc: 'Track personal exposure trends, safety digests, and child/student protection profiles without invasive tracking.',
              status: 'Preview Interface',
              link: '/wellness'
            },
            {
              icon: <Users size={24} color="#F59E0B" />,
              title: 'Moderator Studio',
              desc: 'Priority queue sorting, incident summaries, case investigation, and human-in-the-loop decisions (Approve, Warn, Hide, Escalate).',
              status: 'Preview Interface',
              link: '/moderator'
            },
            {
              icon: <BarChart3 size={24} color="#C084FC" />,
              title: 'Community Intelligence',
              desc: 'Community health scores, toxicity pulse forecasts, coordinated brigade tracking, and crisis event alerts.',
              status: 'Preview Interface',
              link: '/community'
            }
          ].map((feat) => (
            <Link
              key={feat.title}
              to={feat.link}
              className="card"
              style={{
                display: 'flex',
                flexDirection: 'column',
                textDecoration: 'none',
                color: 'inherit',
                transition: 'transform 0.2s, border-color 0.2s'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--border-standard)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {feat.icon}
                </div>
                <span
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    padding: '3px 8px',
                    borderRadius: 'var(--radius-full)',
                    background: 'rgba(146, 41, 232, 0.15)',
                    color: 'var(--accent-primary)',
                    border: '1px solid var(--border-standard)'
                  }}
                >
                  {feat.status}
                </span>
              </div>
              <h3 style={{ fontSize: '1.2rem', marginBottom: '8px' }}>{feat.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6, flex: 1, marginBottom: '16px' }}>
                {feat.desc}
              </p>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--accent-secondary)',
                  fontSize: '0.85rem',
                  fontWeight: 600
                }}
              >
                Explore Experience <ChevronRight size={14} />
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── CHROME EXTENSION SHOWCASE ── */}
      <section id="extension" style={{ padding: '80px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(20, 10, 38, 0.85) 0%, rgba(35, 15, 55, 0.85) 100%)',
            border: '1px solid var(--border-elevated)',
            borderRadius: 'var(--radius-lg)',
            padding: 'clamp(32px, 5vw, 64px)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '48px',
            alignItems: 'center'
          }}
        >
          <div>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '20px',
                background: 'rgba(146, 41, 232, 0.15)',
                border: '1px solid var(--border-standard)',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)'
              }}
            >
              <Globe size={16} color="var(--accent-primary)" />
              <span style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '0.82rem' }}>
                Browser Extension Architecture — Planned for Phase 2
              </span>
            </div>

            <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.5rem)', marginBottom: '16px', lineHeight: 1.2 }}>
              Protection Everywhere You Browse
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '28px' }}>
              Designed to seamlessly integrate with Reddit, Twitter/X, Discord, YouTube, and forums. Toxic discussions are shielded before you read them, preserving your digital peace of mind.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '32px' }}>
              {[
                'Automatic in-page comment blurring & hover-to-reveal',
                'Thread Health Indicator (🟢 Healthy 🟡 Heated 🔴 Toxic)',
                'Adjustable sensitivity per platform',
                'Local manifest V3 privacy compliance'
              ].map((feat) => (
                <div key={feat} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle size={18} color="var(--accent-success)" />
                  <span style={{ color: 'var(--text-main)', fontSize: '0.92rem' }}>{feat}</span>
                </div>
              ))}
            </div>

            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-standard)',
                padding: '10px 20px',
                borderRadius: 'var(--radius-full)',
                color: 'var(--text-muted)',
                fontSize: '0.85rem'
              }}
            >
              <Zap size={16} color="var(--accent-secondary)" />
              Chrome Web Store Manifest V3 Package ready in Phase 2
            </div>
          </div>

          {/* Interactive Extension Popup Mockup */}
          <div
            style={{
              background: 'linear-gradient(135deg, rgba(12, 5, 25, 0.95) 0%, rgba(20, 8, 38, 0.95) 100%)',
              border: '1px solid var(--border-elevated)',
              borderRadius: '24px',
              padding: '24px',
              maxWidth: '360px',
              margin: '0 auto',
              boxShadow: '0 16px 48px rgba(0, 0, 0, 0.5)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '16px', borderBottom: '1px solid var(--border-standard)', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', padding: '6px', borderRadius: '8px' }}>
                  <Shield size={16} color="white" />
                </div>
                <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>CyberGuard Shield</span>
              </div>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: '#6EE7B7', background: 'rgba(16, 185, 129, 0.15)', padding: '2px 8px', borderRadius: 'var(--radius-full)' }}>
                ACTIVE
              </span>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '8px' }}>
                <span style={{ color: 'var(--text-muted)' }}>Sensitivity Threshold</span>
                <span style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>{extensionSensitivity}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={extensionSensitivity}
                onChange={(e) => setExtensionSensitivity(parseInt(e.target.value))}
                style={{ width: '100%', cursor: 'pointer' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem' }}>Blur Toxic Comments</span>
                <button
                  onClick={() => setExtensionDemoBlur(!extensionDemoBlur)}
                  style={{
                    width: '36px',
                    height: '20px',
                    borderRadius: '99px',
                    background: extensionDemoBlur ? 'var(--accent-primary)' : 'rgba(60, 40, 80, 0.6)',
                    position: 'relative',
                    transition: 'all 0.2s'
                  }}
                >
                  <div
                    style={{
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      background: 'white',
                      position: 'absolute',
                      top: '3px',
                      left: extensionDemoBlur ? '19px' : '3px',
                      transition: 'all 0.2s'
                    }}
                  />
                </button>
              </div>
            </div>

            {/* In-page simulated Reddit snippet */}
            <div
              style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--border-standard)',
                borderRadius: '12px',
                padding: '12px'
              }}
            >
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <AlertTriangle size={12} color="var(--accent-warning)" /> Reddit comment shielded
              </div>
              <div
                style={{
                  filter: extensionDemoBlur ? 'blur(5px)' : 'none',
                  fontSize: '0.85rem',
                  lineHeight: 1.4,
                  transition: 'filter 0.2s',
                  color: 'var(--text-muted)'
                }}
              >
                "You don't know what you're talking about, get off this forum."
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--accent-secondary)', marginTop: '6px', textAlign: 'right' }}>
                {extensionDemoBlur ? 'Toggle switch above to test unblur' : 'Live filter demonstration'}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PRIVACY & SECURITY SECTION ── */}
      <section id="privacy" style={{ padding: '80px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '56px' }}>
          <span className="badge-preview" style={{ marginBottom: '12px', display: 'inline-block' }}>
            Zero Compromise Architecture
          </span>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', marginTop: '8px', marginBottom: '12px' }}>
            Privacy-First By Design
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto' }}>
            Unlike cloud-hosted surveillance services, CyberGuard keeps your data strictly inside your local browser sandbox.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
          {[
            {
              icon: <Lock size={28} color="var(--accent-primary)" />,
              title: 'Zero Cloud Egress',
              desc: 'Your text, scan records, and preferences never touch third-party servers. All inference runs locally in client memory.'
            },
            {
              icon: <Eye size={28} color="var(--accent-secondary)" />,
              title: 'No Account Required',
              desc: 'Start protecting your reading and writing experience without creating accounts, providing emails, or linking profiles.'
            },
            {
              icon: <Star size={28} color="#F59E0B" />,
              title: 'Transparent Heuristics',
              desc: 'Clear reasoning over opaque bans. You can inspect trigger words, score distributions, and adjust sensitivity at any time.'
            }
          ].map((item) => (
            <div key={item.title} className="card" style={{ padding: '32px', textAlign: 'center' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '16px',
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid var(--border-standard)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 20px'
                }}
              >
                {item.icon}
              </div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '10px' }}>{item.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CALL TO ACTION SECTION ── */}
      <section style={{ padding: '100px 24px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '600px',
            height: '350px',
            background: 'radial-gradient(ellipse, rgba(146, 41, 232, 0.25) 0%, transparent 70%)',
            pointerEvents: 'none'
          }}
        />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: '720px', margin: '0 auto' }}>
          <h2 style={{ fontSize: 'clamp(2rem, 4vw, 3.4rem)', marginBottom: '20px' }}>
            Ready for a kinder, safer internet?
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.15rem', marginBottom: '40px', lineHeight: 1.6 }}>
            Experience local AI moderation, communication rewrites, and protective filtering today.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/scanner" className="btn-primary" style={{ padding: '18px 40px', fontSize: '1.1rem', fontWeight: 700 }}>
              <Sparkles size={20} /> Open AI Scanner
            </Link>
            <Link
              to="/dashboard"
              style={{
                background: 'rgba(255, 255, 255, 0.06)',
                border: '1px solid var(--border-elevated)',
                color: 'var(--text-main)',
                padding: '18px 36px',
                borderRadius: 'var(--radius-full)',
                fontWeight: 600,
                fontSize: '1.1rem'
              }}
            >
              Go to Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* ── RESPONSIVE FOOTER ── */}
      <footer
        style={{
          borderTop: '1px solid var(--border-elevated)',
          padding: '48px 24px',
          background: 'var(--bg-sidebar)'
        }}
      >
        <div
          style={{
            maxWidth: '1100px',
            margin: '0 auto',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '24px'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', padding: '8px', borderRadius: '10px' }}>
              <Shield size={20} color="white" />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>CyberGuard AI</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Safer Forums. Kinder Humans.</div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <Link to="/dashboard" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Dashboard</Link>
            <Link to="/scanner" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Scanner</Link>
            <Link to="/assistant" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Assistant</Link>
            <Link to="/wellness" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Wellness</Link>
            <Link to="/moderator" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Moderator</Link>
            <Link to="/community" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Community</Link>
            <Link to="/settings" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Settings</Link>
          </div>

          <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            Phase 1 Web Application · Built with React 19 & TypeScript
          </div>
        </div>
      </footer>

      {/* Responsive CSS helper */}
      <style>{`
        @media (min-width: 860px) {
          .desktop-nav-items {
            display: flex !important;
          }
          .mobile-hamburger-btn {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
}
