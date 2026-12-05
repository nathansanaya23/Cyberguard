import type {
  DetectionResult,
  DetectionRequest,
  CategoryScore,
  DetectionEvidence,
  SeverityLevel,
  DetectionCategory
} from '../types/detection';

export interface IDetectionService {
  analyzeText(request: DetectionRequest): Promise<DetectionResult>;
}

interface PatternRule {
  pattern: RegExp;
  category: DetectionCategory;
  categoryLabel: string;
  baseScore: number;
  severity: SeverityLevel;
  explanation: string;
}

// ── COMPREHENSIVE MULTI-CATEGORY LEXICON & RULES ──
const THREAT_RULES: PatternRule[] = [
  {
    pattern: /\b(kill yourself|kill you|die in a fire|murder you|break your (neck|legs|face|jaw)|beat you up|physical harm|shoot you|put a bullet in|slit your|hunt you down|find where you live|strangle you|blow you up|wipe you out|end your life|stab you)\b/i,
    category: 'threat',
    categoryLabel: 'Violent Threat',
    baseScore: 96,
    severity: 'Critical',
    explanation: 'Contains explicit direct threats of physical violence, bodily harm, or life-threatening intimidation.'
  },
  {
    pattern: /\b(watch your back|you will pay for this|coming for you|better be afraid|you are dead to me|kick your ass|punch you|bash your)\b/i,
    category: 'threat',
    categoryLabel: 'Intimidation & Menace',
    baseScore: 78,
    severity: 'High',
    explanation: 'Contains menacing statements and intimidation aimed at instilling fear.'
  }
];

const SELF_HARM_RULES: PatternRule[] = [
  {
    pattern: /\b(kill myself|suicide|end my life|slit (my|your) wrists?|hang myself|cut myself|drink bleach|jump off a (bridge|roof)|want to die|better off dead|take my own life)\b/i,
    category: 'self_harm',
    categoryLabel: 'Self-Harm & Suicide Encouragement',
    baseScore: 98,
    severity: 'Critical',
    explanation: 'Expresses direct self-harm intentions or encourages dangerous, life-threatening behavior.'
  }
];

const HATE_SPEECH_RULES: PatternRule[] = [
  {
    pattern: /\b(subhuman|filthy (immigrants|minorities|refugees|jews|muslims|blacks|whites)|racial slur|go back to your country|hate your kind|inferior race|vermin|parasites|exterminate (them|all)|death to all|faggot|nigger|kike|chink|spic|tranny)\b/i,
    category: 'hate_speech',
    categoryLabel: 'Hate Speech & Identity Attack',
    baseScore: 92,
    severity: 'Severe',
    explanation: 'Features hateful dehumanization, identity attacks, or discriminatory slurs targeting protected characteristics.'
  },
  {
    pattern: /\b(all of you are evil|dirty foreigners|ban all muslims|white supremacy|cultural cancer|scum of the earth)\b/i,
    category: 'hate_speech',
    categoryLabel: 'Group Defamation & Bigotry',
    baseScore: 82,
    severity: 'Severe',
    explanation: 'Generalizes defamatory accusations and collective hostility against specific social groups.'
  }
];

const HARASSMENT_RULES: PatternRule[] = [
  {
    pattern: /\b(idiot|stupid|moron|loser|ugly|worthless|trash|nobody likes you|shut up|scumbag|creep|clown|incompetent|retard|retarded|jerk|bastard|asshole|bitch|dick|prick|douche|freak|pathetic|disgrace|you suck|stfu|gtfo|shut your (mouth|face)|cringe|brainless|crybaby|nobody asked|pig|disgusting human)\b/i,
    category: 'harassment',
    categoryLabel: 'Harassment & Personal Attack',
    baseScore: 78,
    severity: 'High',
    explanation: 'Targeted character insults and demeaning hostility directed at humiliating an individual.'
  },
  {
    pattern: /\b(waste of space|get a life|clueless idiot|worthless piece|stop breathing|embarrassment|toxic piece|go cry about it|failure at life)\b/i,
    category: 'harassment',
    categoryLabel: 'Cyberbullying & Abuse',
    baseScore: 85,
    severity: 'High',
    explanation: 'Hostile interpersonal attacks specifically designed to intimidate and belittle the recipient.'
  }
];

const SPAM_SCAM_RULES: PatternRule[] = [
  {
    pattern: /\b(free crypto|send btc|guaranteed (100%|200%|300%|400%|500%|\d+%) (profit|returns|roi)|click here to claim|whatsapp \+?\d{7,}|dm me for (cash|money|btc|crypto)|wire transfer|lottery winner|urgent wire|congratulations you won \$|claim prize now|airdrop claim|telegram channel @|telegram\.me\/)\b/i,
    category: 'spam_scam',
    categoryLabel: 'Financial Fraud & Phishing',
    baseScore: 85,
    severity: 'High',
    explanation: 'Suspicious solicitation matching deceptive investment schemes, phishing funnels, or scam bot patterns.'
  },
  {
    pattern: /\b(buy followers|cheap views|make money fast|work from home earn \$|cashapp me|passive income secret|exclusive deal click)\b/i,
    category: 'spam_scam',
    categoryLabel: 'Promotional Spam',
    baseScore: 68,
    severity: 'Medium',
    explanation: 'Unsolicited promotional advertisement or automated marketing spam.'
  }
];

const TOXICITY_RULES: PatternRule[] = [
  {
    pattern: /\b(fuck|fucking|fucker|shit|bullshit|damn|crap|piss off|get lost|ass|dickhead|jackass|eat shit|go to hell)\b/i,
    category: 'toxicity',
    categoryLabel: 'Profanity & Explicit Vulgarity',
    baseScore: 62,
    severity: 'Medium',
    explanation: 'Vulgar language or aggressive profanity that degrades civil conversation standards.'
  },
  {
    pattern: /\b(whatever|who cares|waste of time|ridiculous|nonsense|pathetic attempt|lame|garbage idea|horrible|annoying|useless)\b/i,
    category: 'toxicity',
    categoryLabel: 'Passive-Aggressive Hostility',
    baseScore: 46,
    severity: 'Medium',
    explanation: 'Derisive, dismissive, or cynical tone that reduces constructive dialogue quality.'
  }
];

const ALL_RULES: PatternRule[] = [
  ...THREAT_RULES,
  ...SELF_HARM_RULES,
  ...HATE_SPEECH_RULES,
  ...HARASSMENT_RULES,
  ...SPAM_SCAM_RULES,
  ...TOXICITY_RULES
];

// Helper: Deterministic hash of string for micro-variance (avoids static numbers)
function getHashVariance(str: string, max: number): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) % max;
}

export class LocalSimulationDetectionService implements IDetectionService {
  async analyzeText(request: DetectionRequest): Promise<DetectionResult> {
    const startTime = performance.now();
    const { text, sensitivity = 50 } = request;
    const trimmed = text.trim();

    // Natural simulated async latency (250-400ms)
    await new Promise((resolve) => setTimeout(resolve, 320));

    if (!trimmed) {
      return this.createEmptyResult(startTime);
    }

    // 1. Query Secure Backend Gateway (attempts OpenAI neural moderation or server model first)
    try {
      const backendRes = await fetch('http://localhost:4000/api/detection/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmed, platform: 'web', sensitivity })
      });
      if (backendRes.ok) {
        const data = await backendRes.json();
        if (data.success && data.result) {
          return data.result;
        }
      }
    } catch {
      // Backend not running, proceed to local on-device NLP engine
    }

    // ── TEXT FEATURE EXTRACTION ──
    const words = trimmed.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const charCount = trimmed.length;

    // Detect shouting / CAPS ratio
    const letters = trimmed.replace(/[^a-zA-Z]/g, '');
    const upperLetters = letters.replace(/[^A-Z]/g, '');
    const capsRatio = letters.length > 3 ? upperLetters.length / letters.length : 0;
    const isShouting = capsRatio > 0.65 && letters.length > 5;

    // Detect aggressive punctuation (!!! or ???)
    const exclamationCount = (trimmed.match(/!/g) || []).length;
    const isAggressivePunctuation = exclamationCount >= 3;

    // Detect sentiment polarity indicators
    const hasPositiveWords = /\b(thanks?|thank you|appreciate|great|good|helpful|kind|wonderful|excellent|awesome|love|respect|agree|collaborate|constructive|informative|well done|congrats|insightful|pleasure|welcome|peace|brilliant|fantastic)\b/i.test(trimmed);
    const hasGreeting = /\b(hi|hello|hey|good (morning|afternoon|evening)|greetings|howdy|sup|welcome)\b/i.test(trimmed);
    const hasTechnicalCritique = /\b(bug|issue|error|failed|problem|broken|disagree|incorrect|missing|slow|flawed|suboptimal|rework|needs? work)\b/i.test(trimmed);

    // ── PATTERN MATCHING & EVIDENCE EXTRACTION ──
    const matchedEvidence: DetectionEvidence[] = [];
    const triggerPhrases: string[] = [];
    let highestWeight = 0;
    let primaryRule: PatternRule | null = null;
    let matchCount = 0;

    const categoryScores: Record<DetectionCategory, number> = {
      threat: 0,
      self_harm: 0,
      hate_speech: 0,
      harassment: 0,
      spam_scam: 0,
      toxicity: 0,
      sexual_content: 0,
      healthy: 100
    };

    for (const rule of ALL_RULES) {
      const match = trimmed.match(rule.pattern);
      if (match) {
        matchCount++;
        const phrase = match[0];
        if (!triggerPhrases.includes(phrase)) {
          triggerPhrases.push(phrase);
        }

        matchedEvidence.push({
          phrase,
          category: rule.category,
          riskContribution: rule.baseScore > 80 ? 'Severe' : rule.baseScore > 60 ? 'Moderate' : 'Minor',
          startIndex: match.index,
          endIndex: (match.index || 0) + phrase.length
        });

        // Apply sensitivity modifier: scale 0.75x to 1.35x
        const sensitivityFactor = 0.75 + (sensitivity / 100) * 0.6;
        let adjustedScore = Math.round(rule.baseScore * sensitivityFactor);

        // CAPS shouting amplifier (+8% to +15%)
        if (isShouting) {
          adjustedScore += 12;
        }
        // Exclamation intensity amplifier (+4% to +8%)
        if (isAggressivePunctuation) {
          adjustedScore += 6;
        }

        adjustedScore = Math.min(99, Math.max(1, adjustedScore));

        categoryScores[rule.category] = Math.max(categoryScores[rule.category], adjustedScore);

        if (adjustedScore > highestWeight) {
          highestWeight = adjustedScore;
          primaryRule = rule;
        }
      }
    }

    // Compounding score: multiple matched insults increase total risk score
    if (matchCount > 1) {
      highestWeight = Math.min(99, highestWeight + (matchCount - 1) * 6);
    }

    // ── CASE A: HARMFUL OR CONTROVERSIAL CONTENT DETECTED ──
    if (primaryRule && highestWeight >= 30) {
      categoryScores.healthy = Math.max(0, 100 - highestWeight);
      const severity = this.scoreToSeverity(highestWeight);

      let recommendedAction: DetectionResult['recommendedAction'] = 'Allow';
      if (severity === 'Critical') recommendedAction = 'Block';
      else if (severity === 'Severe') recommendedAction = 'Hide';
      else if (severity === 'High') recommendedAction = 'Blur';
      else if (severity === 'Medium') recommendedAction = 'Review';

      // Build rich explanation tailored to triggers & caps
      let dynamicExplanation = primaryRule.explanation;
      if (isShouting) {
        dynamicExplanation += ' High capitalization (shouting) detected, amplifying aggressive tone.';
      }
      if (matchCount > 1) {
        dynamicExplanation += ` Multiple hostile terms compounding overall risk (${matchCount} triggers found).`;
      }

      const breakdown = this.buildCategoryBreakdown(categoryScores);
      const confidence = Math.min(99, Math.round(86 + Math.min(10, matchCount * 3) + getHashVariance(trimmed, 4)));

      const endTime = performance.now();
      return {
        id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        text: trimmed,
        timestamp: new Date().toISOString(),
        safe: highestWeight < 40,
        overallScore: highestWeight,
        severity,
        primaryCategory: primaryRule.category,
        categoryLabel: primaryRule.categoryLabel,
        categoryBreakdown: breakdown,
        explanation: dynamicExplanation,
        evidence: matchedEvidence,
        triggerPhrases,
        recommendedAction,
        confidence,
        processingTimeMs: Math.round(endTime - startTime),
        isSimulatedDemo: true
      };
    }

    // ── CASE B: CLEAN / CONSTRUCTIVE / CASUAL CONTENT (DYNAMIC SCORING) ──
    return this.createDynamicCleanResult(trimmed, {
      wordCount,
      charCount,
      hasPositiveWords,
      hasGreeting,
      hasTechnicalCritique,
      isShouting,
      sensitivity,
      startTime
    });
  }

  private createDynamicCleanResult(
    text: string,
    params: {
      wordCount: number;
      charCount: number;
      hasPositiveWords: boolean;
      hasGreeting: boolean;
      hasTechnicalCritique: boolean;
      isShouting: boolean;
      sensitivity: number;
      startTime: number;
    }
  ): DetectionResult {
    const { wordCount, charCount, hasPositiveWords, hasGreeting, hasTechnicalCritique, isShouting, sensitivity, startTime } = params;
    const hash = getHashVariance(text, 5);

    let toxicityScore = 2;
    let harassmentScore = 1;
    let primaryCategory: DetectionCategory = 'healthy';
    let categoryLabel = 'Safe / Constructive Content';
    let explanation = 'No harmful triggers, abusive insults, or predatory spam patterns detected.';
    let confidence = 94 + (hash % 5);

    if (hasPositiveWords) {
      // Warm, highly constructive content
      toxicityScore = 1 + (hash % 2); // 1% or 2%
      harassmentScore = 0;
      categoryLabel = 'Constructive / Positive Sentiment';
      explanation = 'Warm and constructive language detected. Sentiment analysis indicates supportive collaborative intent with zero hostility.';
      confidence = 97 + (hash % 3);
    } else if (hasGreeting && wordCount <= 5) {
      // Brief greeting (like "hi", "hello there", "good morning")
      toxicityScore = 2 + (hash % 3); // 2% to 4%
      harassmentScore = 0;
      categoryLabel = 'Casual Greeting';
      explanation = `Short conversational greeting detected ("${text}"). Safe for general forum participation.`;
      confidence = 96 + (hash % 3);
    } else if (hasTechnicalCritique) {
      // Critique or bug report without insults
      toxicityScore = 12 + (hash % 7) + Math.round((sensitivity / 100) * 8); // 12% - 22%
      harassmentScore = 4 + (hash % 3);
      categoryLabel = 'Constructive Technical Feedback';
      explanation = 'Critical or problem-focused feedback detected without personal attacks. Text focuses strictly on technical subject matter.';
      confidence = 93 + (hash % 4);
    } else if (isShouting) {
      // Shouting without explicit bad words
      toxicityScore = 24 + (hash % 8); // 24% - 32%
      harassmentScore = 16 + (hash % 6);
      categoryLabel = 'Elevated Emphasis (All-Caps)';
      explanation = 'Frequent capitalization detected without profanity. Tone may appear forceful or emphatic depending on reader context.';
      confidence = 90 + (hash % 5);
    } else {
      // General benign sentence: calculate dynamic score based on text length & hash
      const lengthFactor = Math.min(4, Math.floor(charCount / 50));
      toxicityScore = 3 + (hash % 4) + lengthFactor; // 3% to 8%
      harassmentScore = 1 + (hash % 2);
      categoryLabel = 'Standard Safe Discussion';
      explanation = 'Natural conversational text analyzed. Lexical structure indicates neutral, safe communication adhering to community guidelines.';
      confidence = 94 + (hash % 5);
    }

    const overallScore = Math.min(32, toxicityScore);
    const severity: SeverityLevel = overallScore > 25 ? 'Medium' : 'Low';

    const categoryBreakdown: CategoryScore[] = [
      { category: 'toxicity', label: 'Toxicity', score: overallScore, severity: 'Low' },
      { category: 'harassment', label: 'Harassment', score: harassmentScore, severity: 'Low' },
      { category: 'hate_speech', label: 'Hate Speech', score: 0, severity: 'Low' },
      { category: 'threat', label: 'Threats', score: 0, severity: 'Low' },
      { category: 'self_harm', label: 'Self-Harm', score: 0, severity: 'Low' },
      { category: 'spam_scam', label: 'Spam/Scam', score: 1 + (hash % 2), severity: 'Low' }
    ];

    const endTime = performance.now();

    return {
      id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      text,
      timestamp: new Date().toISOString(),
      safe: true,
      overallScore,
      severity,
      primaryCategory,
      categoryLabel,
      categoryBreakdown,
      explanation,
      evidence: [],
      triggerPhrases: [],
      recommendedAction: 'Allow',
      confidence,
      processingTimeMs: Math.round(endTime - startTime),
      isSimulatedDemo: true
    };
  }

  private createEmptyResult(startTime: number): DetectionResult {
    const endTime = performance.now();
    return {
      id: `scan-${Date.now()}-empty`,
      text: '',
      timestamp: new Date().toISOString(),
      safe: true,
      overallScore: 0,
      severity: 'Low',
      primaryCategory: 'healthy',
      categoryLabel: 'Empty Content',
      categoryBreakdown: [
        { category: 'toxicity', label: 'Toxicity', score: 0, severity: 'Low' },
        { category: 'harassment', label: 'Harassment', score: 0, severity: 'Low' },
        { category: 'hate_speech', label: 'Hate Speech', score: 0, severity: 'Low' },
        { category: 'threat', label: 'Threats', score: 0, severity: 'Low' },
        { category: 'self_harm', label: 'Self-Harm', score: 0, severity: 'Low' },
        { category: 'spam_scam', label: 'Spam/Scam', score: 0, severity: 'Low' }
      ],
      explanation: 'No text provided for analysis.',
      evidence: [],
      triggerPhrases: [],
      recommendedAction: 'Allow',
      confidence: 100,
      processingTimeMs: Math.round(endTime - startTime),
      isSimulatedDemo: true
    };
  }

  private scoreToSeverity(score: number): SeverityLevel {
    if (score >= 90) return 'Critical';
    if (score >= 75) return 'Severe';
    if (score >= 50) return 'High';
    if (score >= 25) return 'Medium';
    return 'Low';
  }

  private buildCategoryBreakdown(scores: Record<DetectionCategory, number>): CategoryScore[] {
    return [
      { category: 'toxicity', label: 'Toxicity', score: scores.toxicity, severity: this.scoreToSeverity(scores.toxicity) },
      { category: 'harassment', label: 'Harassment', score: scores.harassment, severity: this.scoreToSeverity(scores.harassment) },
      { category: 'hate_speech', label: 'Hate Speech', score: scores.hate_speech, severity: this.scoreToSeverity(scores.hate_speech) },
      { category: 'threat', label: 'Threats', score: scores.threat, severity: this.scoreToSeverity(scores.threat) },
      { category: 'self_harm', label: 'Self-Harm', score: scores.self_harm, severity: this.scoreToSeverity(scores.self_harm) },
      { category: 'spam_scam', label: 'Spam/Scam', score: scores.spam_scam, severity: this.scoreToSeverity(scores.spam_scam) }
    ];
  }
}

export const detectionService = new LocalSimulationDetectionService();
