import { dbService } from './DatabaseService.js';

export interface RewriteRequest {
  text: string;
  tone?: 'polite' | 'professional' | 'neutral' | 'friendly' | 'constructive';
  tool?: 'rewrite' | 'safe_reply' | 'empathy' | 'deescalate';
}

export interface RewriteResponse {
  success: boolean;
  originalText: string;
  rewrittenText: string;
  tone: string;
  provider: 'gemini' | 'openai' | 'rule_engine';
  rationale?: string;
  error?: string;
}

export class GenAIRewriteBackendService {
  private getKeys() {
    const creds = dbService.getCredentials();
    return {
      geminiKey: creds.geminiApiKey || process.env.GEMINI_API_KEY,
      openAiKey: creds.openaiApiKey || process.env.OPENAI_API_KEY
    };
  }

  public async rewrite(req: RewriteRequest): Promise<RewriteResponse> {
    const text = req.text.trim();
    const tone = req.tone || 'polite';
    const tool = req.tool || 'rewrite';
    const { geminiKey, openAiKey } = this.getKeys();

    // ── PATH A: GOOGLE GEMINI GENAI API ──
    if (geminiKey && geminiKey.trim().length > 10) {
      try {
        const prompt = this.buildPrompt(text, tone, tool);
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(
          geminiKey.trim()
        )}`;

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { maxOutputTokens: 300, temperature: 0.4 }
          })
        });

        if (res.ok) {
          const data = (await res.json()) as any;
          const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (candidateText) {
            return {
              success: true,
              originalText: text,
              rewrittenText: candidateText,
              tone,
              provider: 'gemini',
              rationale: `Transformed using Gemini generative AI under ${tone} tone guidelines.`
            };
          }
        }
      } catch (err) {
        console.warn('[GenAI] Gemini API failed, checking OpenAI:', err);
      }
    }

    // ── PATH B: OPENAI CHAT COMPLETION API ──
    if (openAiKey && openAiKey.trim().length > 10) {
      try {
        const prompt = this.buildPrompt(text, tone, tool);
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openAiKey.trim()}`
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 300,
            temperature: 0.4
          })
        });

        if (res.ok) {
          const data = (await res.json()) as any;
          const candidate = data.choices?.[0]?.message?.content?.trim();
          if (candidate) {
            return {
              success: true,
              originalText: text,
              rewrittenText: candidate,
              tone,
              provider: 'openai',
              rationale: `Transformed using OpenAI GPT under ${tone} tone guidelines.`
            };
          }
        }
      } catch (err) {
        console.warn('[GenAI] OpenAI Chat API failed:', err);
      }
    }

    // ── PATH C: DETERMINISTIC EMOTIONAL INTELLIGENCE REWRITE ENGINE ──
    return this.fallbackHeuristicRewrite(text, tone, tool);
  }

  private buildPrompt(text: string, tone: string, tool: string): string {
    if (tool === 'deescalate') {
      return `You are a conflict de-escalation expert. Rephrase the following heated comment into a calm, constructive statement that lowers conversational tension while preserving the author's valid points:\n\n"${text}"\n\nOutput only the rewritten text.`;
    }
    if (tool === 'empathy') {
      return `You are an empathetic communication coach. Transform the following hostile or abrasive statement into an emotionally respectful, empathetic response that seeks mutual understanding:\n\n"${text}"\n\nOutput only the rewritten text.`;
    }
    return `You are an expert editor. Rewrite the following text with a ${tone.toUpperCase()} tone. Keep the core meaning clear, remove all insults or passive-aggression, and make it civil and effective:\n\n"${text}"\n\nOutput only the rewritten text.`;
  }

  private fallbackHeuristicRewrite(text: string, tone: string, _tool: string): RewriteResponse {
    let clean = text
      .replace(/\b(you idiot|you moron|stupid|you loser|you suck)\b/gi, '')
      .replace(/\b(shut up|stfu|gtfo)\b/gi, 'please consider')
      .replace(/\b(complete garbage|total trash)\b/gi, 'in need of improvement')
      .replace(/\b(fuck|fucking|shit|bullshit)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (!clean) clean = 'I have concerns regarding the current direction and would appreciate reviewing alternative solutions.';

    let prefix = '';
    if (tone === 'polite') prefix = 'Could we please clarify: ';
    else if (tone === 'professional') prefix = 'From an operational standpoint, ';
    else if (tone === 'constructive') prefix = 'To help resolve this effectively, ';
    else if (tone === 'friendly') prefix = 'Thanks for bringing this up! Just wanted to note: ';

    return {
      success: true,
      originalText: text,
      rewrittenText: `${prefix}${clean}`,
      tone,
      provider: 'rule_engine',
      rationale: `Refactored with local communication rule engine for ${tone} civil dialogue.`
    };
  }
}

export const genAIRewriteService = new GenAIRewriteBackendService();
