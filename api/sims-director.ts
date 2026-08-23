import type { Express } from 'express';
import {
  computeTrialParams, validateCareerTrials, validateConflictScenario, validateKioskBrief, validateWorldNeedsCards,
  validateReforgeVerdicts, buildEvidenceSummary,
  FALLBACK_CAREER_TRIALS, FALLBACK_CONFLICTS, FALLBACK_KIOSK, FALLBACK_WORLD_CARDS
} from '../src/services/simsDirectorContracts';

type ExecuteAiGenerationFn = (opts: {
  provider?: 'google' | 'openai' | 'custom';
  apiKey?: string;
  customBaseUrl?: string;
  customModel?: string;
  googleModel?: string;
  systemPrompt?: string;
  userPrompt: string;
}) => Promise<string>;

type GetDefaultAiClientFn = () => { models: { generateContent: (args: any) => Promise<{ text?: string }> } } | null;

type FetchHeadlinesFn = (topicQuery: string) => Promise<Array<{ id: string; headline: string; source: string; hotJob?: string }>>;

export interface SimsDirectorDeps {
  executeAiGeneration: ExecuteAiGenerationFn;
  getDefaultAiClient: GetDefaultAiClientFn;
  fetchLiveHeadlines: FetchHeadlinesFn;
}

// ---- Sims Director: cached live news (Google News RSS) ----
interface NewsCacheEntry { at: number; headlines: Array<{ id: string; headline: string; source: string; hotJob?: string }>; }
let simsNewsCache: NewsCacheEntry | null = null;
const SIMS_NEWS_TTL_MS = 30 * 60 * 1000;

export async function fetchLiveHeadlines(topicQuery: string): Promise<Array<{ id: string; headline: string; source: string; hotJob?: string }>> {
  if (simsNewsCache && Date.now() - simsNewsCache.at < SIMS_NEWS_TTL_MS) return simsNewsCache.headlines;
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(topicQuery)}&hl=en-US&gl=US&ceid=US:en`;
  const xml = await (await fetch(url, { signal: AbortSignal.timeout(8000) })).text();
  const items = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, 8).map((m, i) => {
    const pick = (tag: string) => { const r = m[1].match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`)); return r ? r[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : ''; };
    return { id: `live-${i}-${Date.now()}`, headline: pick('title').slice(0, 160), source: pick('source') || 'Google News' };
  }).filter((n) => n.headline);
  if (items.length === 0) throw new Error('no headlines parsed');
  simsNewsCache = { at: Date.now(), headlines: items };
  return items;
}

export function registerSimsDirectorRoute(app: Express, deps: SimsDirectorDeps): void {
  const { executeAiGeneration, getDefaultAiClient, fetchLiveHeadlines } = deps;

  app.post("/api/sims-director", async (req, res) => {
    const { action, userProfile, aiConfig, conflictSeverity = 1, evidenceSummary } = req.body || {};
    const asArr = (v: unknown): string[] => Array.isArray(v) ? v.map((x) => String(x)) : [];
    const ikigai = userProfile?.ikigai || {};
    const resolvedType = userProfile?.personality?.resolvedType || 'UNSPECIFIED';
    const profileLine = `MBTI ${resolvedType}; Love: ${asArr(ikigai.loveTags).join(', ') || '?'}; GoodAt: ${asArr(ikigai.goodAtTags).join(', ') || '?'}; PaidFor: ${asArr(ikigai.paysTags).join(', ') || '?'}; WorldNeeds: ${asArr(ikigai.worldNeedsTags).join(', ') || '?'}; Avoid: ${asArr(ikigai.hateAvoidTags).join(', ') || '?'}`;
    const severityCandidate = Math.min(2, Math.max(0, Number(conflictSeverity) - 1));
    const severity = Number.isFinite(severityCandidate) ? severityCandidate : 0;

    // Deterministic parameters ("code interpreter" equivalent for non-Google providers)
    const params = computeTrialParams({ goodAt: asArr(ikigai.goodAtTags), pays: asArr(ikigai.paysTags) });

    let headlines: Array<{ id: string; headline: string; source: string; hotJob?: string }> = [];
    try {
      const focus = encodeURIComponent(`${asArr(ikigai.worldNeedsTags)[0] || 'technology'} OR jobs`);
      headlines = await fetchLiveHeadlines(focus);
    } catch { headlines = []; }

    const jsonContract = (schemaHint: string) => `Return ONLY valid minified JSON matching this schema: ${schemaHint}. No markdown fences, no commentary.`;

    const prompts: Record<string, { system: string; user: string }> = {
      career_trials: {
        system: 'You are a career simulation game director. You design short interactive job trials.',
        user: `Player profile: ${profileLine}. Computed trial params: ${JSON.stringify(params)}. Live market headlines: ${headlines.slice(0, 4).map((h) => h.headline).join(' | ') || 'none'}. Generate 5 personalized career trial scenarios across DIFFERENT industries, each with exactly 3 task steps and each task having exactly 3 options where exactly one is correct. ${jsonContract('[{"id":"t1","careerTitle":"...","category":"...","briefing":"<=280 chars","tasks":[{"prompt":"...","options":[{"label":"...","correct":true},{"label":"...","correct":false},{"label":"...","correct":false}],"timeLimitSec":45}],"salaryRange":"$X-$Y","marketNote":"<=140 chars"}]')}`
      },
      conflict: {
        system: 'You are a workplace drama writer for a serious game about conflict styles.',
        user: `Player profile: ${profileLine}. Severity ${conflictSeverity} of 3 (1=peer friction, 2=team failure, 3=ethical dilemma). Create ONE branching dialogue: 2 nodes, each node exactly 3 choices whose "style" values differ (pick from COMPETING/COLLABORATING/COMPROMISING/AVOIDING/ACCOMMODATING). ${jsonContract('{"id":"c1","title":"...","severity":1,"setup":"<=200 chars","npcName":"...","nodes":[{"id":"n1","prompt":"...","choices":[{"id":"ch1","label":"...","style":"COLLABORATING","outcome":"<=120 chars"}]}]}')}`
      },
      kiosk: {
        system: 'You are a news analyst for a life-simulation game kiosk.',
        user: `Real headlines fetched now: ${JSON.stringify(headlines.slice(0, 6))}. Player profile: ${profileLine}. Curate 4 most relevant headlines and 4 rising jobs matched to this profile. ${jsonContract('{"generatedAt":"ISO","headlines":[{"id":"h1","headline":"...","source":"..."}],"hotJobs":[{"id":"j1","headline":"job title - why it fits this profile","source":"market","hotJob":"Job Title"}],"isOffline":false}')}`
      },
      world_cards: {
        system: 'You are an impact-sector analyst for a game about what the world needs.',
        user: `Headlines now: ${headlines.slice(0, 6).map((h) => h.headline).join(' | ') || 'none'}. Player WorldNeeds tags: ${asArr(ikigai.worldNeedsTags).join(', ')}. Avoid tags: ${asArr(ikigai.hateAvoidTags).join(', ')}. Generate 6 real-world cause cards grounded in those headlines when possible. ${jsonContract('[{"id":"w1","causeTitle":"...","summary":"<=180 chars","sourceHeadline":"optional matching headline","alignedTags":["..."]}]')}`
      },
      reforge_audit: {
        system: 'You are an ikigai auditor reviewing gameplay evidence.',
        user: `Evidence summary: ${String(evidenceSummary || 'no evidence provided').slice(0, 2000)}. Profile: ${profileLine}. For EACH pillar (LOVE, GOOD_AT, PAID_FOR, WORLD_NEEDS, HATE_AVOID) return verdict CONFIRMED/ADJUSTED/CHALLENGED with confidence 0-1, reasoning <=160 chars citing evidence, suggestedTags (0-4 new tags). ${jsonContract('[{"pillar":"LOVE","verdict":"CONFIRMED","confidence":0.8,"reasoning":"...","suggestedTags":["..."]}]')}`
      }
    };

    const selected = prompts[action];
    if (!selected) return res.status(400).json({ ok: false, error: 'unknown action' });

    const fallbackFor = () => {
      switch (action) {
        case 'career_trials': return { data: FALLBACK_CAREER_TRIALS, validate: validateCareerTrials };
        case 'conflict': return { data: FALLBACK_CONFLICTS[severity], validate: validateConflictScenario };
        case 'kiosk': return { data: FALLBACK_KIOSK, validate: validateKioskBrief };
        case 'reforge_audit': {
          const tags = { LOVE: asArr(ikigai.loveTags), GOOD_AT: asArr(ikigai.goodAtTags), PAID_FOR: asArr(ikigai.paysTags), WORLD_NEEDS: asArr(ikigai.worldNeedsTags), HATE_AVOID: asArr(ikigai.hateAvoidTags) };
          const fb = (['LOVE', 'GOOD_AT', 'PAID_FOR', 'WORLD_NEEDS', 'HATE_AVOID'] as const).map((pillar) => ({
            pillar, verdict: 'CONFIRMED', confidence: 0.5,
            reasoning: 'Deterministic offline audit - connect an AI key for evidence-based reasoning.',
            suggestedTags: tags[pillar].slice(0, 2)
          }));
          return { data: fb, validate: validateReforgeVerdicts };
        }
        default: return { data: FALLBACK_WORLD_CARDS, validate: validateWorldNeedsCards };
      }
    };

    try {
      let rawText: string | undefined;
      if ((aiConfig?.provider ?? 'google') === 'google') {
        // Native tools path: Google Search grounding + Code Execution
        try {
          const client = getDefaultAiClient();
          if (!client) throw new Error('no gemini key');
          const resp = await client.models.generateContent({
            model: aiConfig?.googleModel || 'gemini-3.6-flash',
            contents: [{ role: 'user', parts: [{ text: `${selected.system}\n\n${selected.user}` }] }],
            config: { tools: [{ googleSearch: {} }, { codeExecution: {} }] as any }
          });
          rawText = resp.text || '';
        } catch { /* fall through to dispatcher */ }
      }
      if (!rawText) {
        rawText = await executeAiGeneration({
          provider: aiConfig?.provider || 'google',
          apiKey: aiConfig?.apiKey,
          customBaseUrl: aiConfig?.customBaseUrl,
          customModel: aiConfig?.customModel,
          googleModel: aiConfig?.googleModel,
          systemPrompt: selected.system,
          userPrompt: selected.user
        });
      }

      const match = String(rawText).match(/\[[\s\S]*\]|\{[\s\S]*\}/);
      const parsed = JSON.parse(match ? match[0] : String(rawText));
      let data: unknown;
      if (action === 'career_trials') data = validateCareerTrials(parsed);
      else if (action === 'conflict') data = validateConflictScenario(parsed);
      else if (action === 'kiosk') data = validateKioskBrief(parsed);
      else if (action === 'reforge_audit') data = validateReforgeVerdicts(parsed);
      else data = validateWorldNeedsCards(parsed);
      return res.json({ ok: true, data, isFallback: false });
    } catch (err: any) {
      console.warn(`sims-director fallback (${action}):`, err?.message);
      const fb = fallbackFor();
      return res.json({ ok: true, data: fb.data, isFallback: true });
    }
  });
}
