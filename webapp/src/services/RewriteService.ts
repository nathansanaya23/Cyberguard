import type { RewriteTone, SafeReplyGoal, RewriteResponse } from '../types/assistant';

export interface IRewriteService {
  rewriteMessage(text: string, tone: RewriteTone): Promise<RewriteResponse>;
  generateSafeReply(text: string, goal: SafeReplyGoal): Promise<RewriteResponse>;
  empathyRewrite(text: string): Promise<RewriteResponse>;
  getMediationAdvice(_argumentText: string): Promise<{ suggestion: string; rationale: string; deescalationSteps: string[] }>;
  getCommunityCoachAdvice(_context: string): Promise<{ title: string; guidance: string; tips: string[] }>;
}

export class DemoRewriteService implements IRewriteService {
  async rewriteMessage(text: string, tone: RewriteTone): Promise<RewriteResponse> {
    const clean = text.trim();

    // 1. Try Backend GenAI Gateway (Gemini / OpenAI)
    try {
      const backendRes = await fetch('http://localhost:4000/api/assistant/rewrite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean, tone: tone.toLowerCase(), tool: 'rewrite' })
      });
      if (backendRes.ok) {
        const data = await backendRes.json();
        if (data.success && data.rewrittenText) {
          return {
            originalText: clean,
            rewrittenText: data.rewrittenText,
            tone,
            rationale: data.rationale || `Transformed using ${data.provider} GenAI engine.`,
            confidenceScore: 96,
            isSimulatedDemo: data.provider === 'rule_engine'
          };
        }
      }
    } catch {
      // Backend unavailable, fallback to local preset engine
    }

    await new Promise((r) => setTimeout(r, 450));

    const presets: Record<RewriteTone, { text: string; rationale: string }> = {
      Polite: {
        text: `Excuse me, but I believe there may be aspects of this approach that require revision. Would you mind reviewing these points together?`,
        rationale: 'Replaced confrontation with courteous request and diplomatic framing.'
      },
      Professional: {
        text: `Upon reviewing the current submission, several areas require adjustment to align with standard criteria. Let us discuss the necessary revisions.`,
        rationale: 'Neutralized personal tone into objective, outcome-oriented workplace phrasing.'
      },
      Neutral: {
        text: `The current draft requires modifications before proceeding. Please review the updated specifications.`,
        rationale: 'Removed all emotional charge; presents purely factual procedural steps.'
      },
      Constructive: {
        text: `I understand the intent behind this, but the execution needs some adjustments to be fully effective. Here is where we can make the highest-impact improvements.`,
        rationale: 'Acknowledges effort and redirects focus into actionable problem-solving.'
      },
      Friendly: {
        text: `Hey! Thanks for putting this together. It is off to a solid start—let’s collaborate on a few quick tweaks to get it across the finish line!`,
        rationale: 'Infuses warmth, collegiality, and collaborative encouragement.'
      }
    };

    const chosen = presets[tone] || presets.Polite;

    return {
      originalText: clean,
      rewrittenText: chosen.text,
      tone,
      rationale: chosen.rationale,
      confidenceScore: 94,
      isSimulatedDemo: true
    };
  }

  async generateSafeReply(text: string, goal: SafeReplyGoal): Promise<RewriteResponse> {
    await new Promise((r) => setTimeout(r, 450));
    const responses: Record<SafeReplyGoal, { text: string; rationale: string }> = {
      neutral: {
        text: `Thank you for sharing your thoughts. I understand your perspective, though my experience leads to a different conclusion.`,
        rationale: 'Acknowledges the comment without validating hostility or escalating tension.'
      },
      educational: {
        text: `Here is some verified context and data regarding this topic for anyone interested in exploring the research directly.`,
        rationale: 'Shifts argument away from personal conflict into shared evidence.'
      },
      professional: {
        text: `Let us keep the discussion focused strictly on the facts and project goals to reach a productive resolution.`,
        rationale: 'Establishes professional boundaries and refocuses on shared objectives.'
      },
      ignore: {
        text: `(Recommended Action: No response needed. Disengaging deprives provocative content of attention.)`,
        rationale: 'Psychological best practice for bad-faith or bait comments.'
      }
    };

    const sel = responses[goal] || responses.neutral;
    return {
      originalText: text,
      rewrittenText: sel.text,
      tone: goal,
      rationale: sel.rationale,
      confidenceScore: 92,
      isSimulatedDemo: true
    };
  }

  async empathyRewrite(text: string): Promise<RewriteResponse> {
    await new Promise((r) => setTimeout(r, 450));
    return {
      originalText: text,
      rewrittenText: `I can see this issue is causing frustration, and I appreciate why that would be the case. Let's step back and identify what will best resolve this for everyone involved.`,
      tone: 'Empathy Transformed',
      rationale: 'Validates underlying feelings while removing aggressive delivery.',
      confidenceScore: 95,
      isSimulatedDemo: true
    };
  }

  async getMediationAdvice(_argumentText: string): Promise<{ suggestion: string; rationale: string; deescalationSteps: string[] }> {
    await new Promise((r) => setTimeout(r, 450));
    return {
      suggestion: `“It seems we both care strongly about finding the right solution here, but the conversation is getting tense. Can we agree on the core outcome we both want?”`,
      rationale: 'Finds mutual ground and explicitly names the rising tension without placing blame.',
      deescalationSteps: [
        'Acknowledge the other party’s stake in the conversation.',
        'Avoid responding directly to personal jabs or sarcastic remarks.',
        'Ask open-ended questions rather than making definitive accusations.',
        'Propose a 10-minute pause if the thread continues to heat up.'
      ]
    };
  }

  async getCommunityCoachAdvice(_context: string): Promise<{ title: string; guidance: string; tips: string[] }> {
    await new Promise((r) => setTimeout(r, 400));
    return {
      title: 'Digital Communication Etiquette & Conflict Resolution',
      guidance: 'Healthy communities thrive when disagreements attack ideas rather than individuals. Tone often gets lost in text communication.',
      tips: [
        'Assume positive intent when phrasing is ambiguous.',
        'Use “I” statements (e.g. “I interpreted this as”) rather than “You” accusations.',
        'Never hit send immediately when feeling defensive or upset.',
        'Use the CyberGuard Rewrite Assistant to review high-stakes forum posts.'
      ]
    };
  }
}

export const rewriteService = new DemoRewriteService();
