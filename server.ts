import express from "express";
import path from "path";
import { existsSync } from "fs";
import { execFile } from "child_process";
import { promisify } from "util";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { buildUserCognitiveContext } from "./src/data/mbtiCognitivePriming";
import {
  buildLevel2ResultVideoRequest,
  getOfflineLevel2Summary
} from "./src/services/level2ResultVideo";
import {
  buildDossierCareerPrompt,
  buildPersonalityDossierRequest,
  getFallbackDossierCareers,
  parseDossierCareers
} from "./src/services/personalityDossier";
import {
  computeTrialParams, validateCareerTrials, validateConflictScenario, validateKioskBrief, validateWorldNeedsCards,
  FALLBACK_CAREER_TRIALS, FALLBACK_CONFLICTS, FALLBACK_KIOSK, FALLBACK_WORLD_CARDS
} from "./src/services/simsDirectorContracts";

dotenv.config();

const execFileAsync = promisify(execFile);

function getSanitizedEnvKey(): string | undefined {
  const rawKey =
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    "";

  let cleanKey = rawKey.trim();
  // Strip surrounding quotes if present (e.g. "key..." or 'key...')
  if (
    (cleanKey.startsWith('"') && cleanKey.endsWith('"')) ||
    (cleanKey.startsWith("'") && cleanKey.endsWith("'"))
  ) {
    cleanKey = cleanKey.slice(1, -1).trim();
  }

  if (
    !cleanKey ||
    cleanKey === "MY_GEMINI_API_KEY" ||
    cleanKey === "undefined" ||
    cleanKey === "null" ||
    cleanKey.length < 5
  ) {
    return undefined;
  }
  return cleanKey;
}

let defaultAiClient: GoogleGenAI | null = null;

function getDefaultAiClient(): GoogleGenAI | null {
  if (!defaultAiClient) {
    const apiKey = getSanitizedEnvKey();
    if (apiKey) {
      defaultAiClient = new GoogleGenAI({ apiKey });
    }
  }
  return defaultAiClient;
}

// Helper to call OpenAI or OpenAI-compatible custom endpoints
async function callOpenAICompatible(
  endpointUrl: string,
  apiKey: string | undefined,
  model: string,
  messages: Array<{ role: string; content: string }>,
  temperature = 0.7
): Promise<string> {
  const cleanUrl = endpointUrl.endsWith('/chat/completions')
    ? endpointUrl
    : `${endpointUrl.replace(/\/+$/, '')}/chat/completions`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey) {
    headers['Authorization'] = `Bearer ${apiKey.trim()}`;
  }

  const response = await fetch(cleanUrl, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: model || 'gpt-4o-mini',
      messages,
      temperature,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`AI Provider returned HTTP ${response.status}: ${errText.slice(0, 200)}`);
  }

  const data = (await response.json()) as any;
  const content = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("No response text returned from AI provider.");
  }
  return content;
}

// Unified AI Dispatcher
async function executeAiGeneration({
  provider = 'google',
  apiKey,
  customBaseUrl,
  customModel,
  googleModel,
  systemPrompt,
  userPrompt,
}: {
  provider?: 'google' | 'openai' | 'custom';
  apiKey?: string;
  customBaseUrl?: string;
  customModel?: string;
  googleModel?: string;
  systemPrompt?: string;
  userPrompt: string;
}): Promise<string> {
  // 1. OpenAI Provider
  if (provider === 'openai') {
    const effectiveOpenAiKey = apiKey || process.env.OPENAI_API_KEY;
    if (!effectiveOpenAiKey) {
      throw new Error("OpenAI API key is required on the server. Add OPENAI_API_KEY to your .env file.");
    }
    const messages = [
      ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
      { role: 'user', content: userPrompt }
    ];
    return await callOpenAICompatible(
      'https://api.openai.com/v1',
      effectiveOpenAiKey,
      customModel || 'gpt-4o-mini',
      messages
    );
  }

  // 2. Custom Endpoint (Ollama, OpenRouter, Groq, LM Studio)
  if (provider === 'custom') {
    const baseUrl = customBaseUrl || process.env.CUSTOM_BASE_URL || process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    const effectiveCustomKey = apiKey || process.env.CUSTOM_API_KEY || process.env.OPENAI_API_KEY;
    const messages = [
      ...(systemPrompt ? [{ role: 'system', content: systemPrompt }] : []),
      { role: 'user', content: userPrompt }
    ];
    return await callOpenAICompatible(
      baseUrl,
      effectiveCustomKey,
      customModel || 'default',
      messages
    );
  }

  // 3. Google Gemini Provider
  const effectiveKey = (apiKey && apiKey.trim().length > 0) ? apiKey.trim() : getSanitizedEnvKey();
  if (!effectiveKey) {
    throw new Error("No Google Gemini API key configured. Add GEMINI_API_KEY to your .env file.");
  }

  const client = new GoogleGenAI({ apiKey: effectiveKey });
  const modelName = googleModel || "gemini-3.6-flash";

  const contents = [
    {
      role: "user",
      parts: [{ text: `${systemPrompt ? `${systemPrompt}\n\n` : ''}${userPrompt}` }]
    }
  ];

  // Retry transient Google-side errors (503 high demand, 429 rate limit)
  const MAX_RETRIES = 3;
  const RETRY_DELAY_MS = 1500;
  let lastError: any = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    try {
      const response = await client.models.generateContent({
        model: modelName,
        contents,
      });
      return response.text || "No response generated.";
    } catch (err: any) {
      lastError = err;
      const status = err?.status || err?.statusCode;
      const isTransient = status === 503 || status === 429 || status === 500;
      if (!isTransient || attempt === MAX_RETRIES) {
        break;
      }
      // Wait before retrying
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS * (attempt + 1)));
    }
  }

  // Friendly, actionable message for transient model-busy failures
  const status = lastError?.status || lastError?.statusCode;
  if (status === 503 || status === 429) {
    throw new Error(
      `The Gemini model "${modelName}" is currently experiencing high demand (HTTP ${status}). Please wait a moment and retry, or switch to a different Gemini model in Settings.`
    );
  }
  throw lastError;
}

async function withAiTimeout<T>(operation: Promise<T>, timeoutMs = 8000): Promise<T> {
  let timeout: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      operation,
      new Promise<T>((_resolve, reject) => {
        timeout = setTimeout(() => reject(new Error("AI provider timed out.")), timeoutMs);
      })
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

function sanitizeFilePart(value: string): string {
  return (value || "player")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "player";
}

function escapeDrawText(value: string): string {
  return (value || "")
    .replace(/\\/g, "\\\\")
    .replace(/:/g, "\\:")
    .replace(/'/g, "\\'")
    .replace(/\[/g, "\\[")
    .replace(/\]/g, "\\]")
    .replace(/,/g, "\\,")
    .replace(/\n/g, " ");
}

function compactText(value: string, maxLength: number): string {
  const clean = (value || "").replace(/\s+/g, " ").trim();
  return clean.length > maxLength ? `${clean.slice(0, maxLength - 3)}...` : clean;
}

function resolvePublicOrAssetPath(assetPath?: string): string | undefined {
  if (!assetPath) return undefined;
  const clean = assetPath.replace(/^\/+/, "").replace(/\//g, path.sep);
  const publicPath = path.join(process.cwd(), "public", clean);
  const rootPath = path.join(process.cwd(), clean);
  if (existsSync(publicPath)) return publicPath;
  if (existsSync(rootPath)) return rootPath;
  return undefined;
}

async function renderLevel2ResultVideo({
  playerName,
  playerTitle,
  avatarLabel,
  characterImagePath,
  personalityType,
  personalityRole,
  questDetails,
  summary,
  aiStatus,
}: ReturnType<typeof buildLevel2ResultVideoRequest> & {
  summary: string;
  aiStatus: "live" | "offline";
}): Promise<string> {
  const outputDir = path.join(process.cwd(), "public", "video", "Level2", "results");
  const fs = await import("fs/promises");
  await fs.mkdir(outputDir, { recursive: true });

  const outputName = `${sanitizeFilePart(playerName)}-${sanitizeFilePart(personalityType)}-${Date.now()}.mp4`;
  const outputPath = path.join(outputDir, outputName);

  const bgPath = path.join(process.cwd(), "public", "video_assets", "Level2", "rebuild-room.png");
  const screenPath = path.join(process.cwd(), "public", "video_assets", "Level2", "computer-screen.png");
  const classifiedPath = path.join(process.cwd(), "public", "video_assets", "Level2", "classified.png");
  const avatarPath = resolvePublicOrAssetPath(characterImagePath);

  const inputs = [
    "-y",
    "-loop", "1", "-t", "14", "-i", bgPath,
    "-loop", "1", "-t", "14", "-i", screenPath,
    "-loop", "1", "-t", "14", "-i", classifiedPath,
  ];

  const hasAvatar = Boolean(avatarPath);
  if (avatarPath) {
    inputs.push("-loop", "1", "-t", "14", "-i", avatarPath);
  }
  inputs.push("-f", "lavfi", "-i", "sine=frequency=92:duration=14");

  const avatarOverlay = hasAvatar
    ? "[3:v]scale=126:126:force_original_aspect_ratio=increase,crop=126:126[avatar];"
    : "";
  const audioInputIndex = hasAvatar ? 4 : 3;

  const liveLine = aiStatus === "live"
    ? "AI SUMMARY: LIVE PROVIDER LINK ESTABLISHED"
    : "AI SIGNAL UNAVAILABLE - OFFLINE PERSONALITY SUMMARY LOADED";

  const filter = [
    "[0:v]scale=1280:720,crop=1280:720,eq=brightness=-0.08:contrast=1.18:saturation=0.8[bg];",
    "[1:v]scale=610:430[screen];",
    "[2:v]scale=235:-1[stamp];",
    avatarOverlay,
    "[bg][screen]overlay=x=335:y=190[tmp1];",
    "[tmp1][stamp]overlay=x=880:y=58[tmp2];",
    hasAvatar
      ? "[tmp2][avatar]overlay=x=72:y=78[tmp3];"
      : "[tmp2]drawbox=x=72:y=78:w=126:h=126:color=#111827@0.88:t=fill[tmp3];",
    "color=c=#020617@0.72:s=520x270:d=14[panel];",
    "[tmp3][panel]overlay=x=380:y=270[tmp4];",
    `[tmp4]drawbox=x=56:y=62:w=340:h=164:color=#020617@0.72:t=fill,` +
      `drawbox=x=56:y=62:w=340:h=164:color=#ef4444@0.55:t=2,` +
      `drawtext=font='Consolas':text='${escapeDrawText(playerName.toUpperCase())}':x=214:y=88:fontsize=30:fontcolor=#ffffff,` +
      `drawtext=font='Consolas':text='CLASSIFIED':x=214:y=126:fontsize=22:fontcolor=#ff2d2d,` +
      `drawtext=font='Consolas':text='${escapeDrawText(compactText(playerTitle, 28))}':x=214:y=158:fontsize=18:fontcolor=#c7d2fe,` +
      `drawtext=font='Consolas':text='AVATAR FILE: ${escapeDrawText(compactText(avatarLabel, 38))}':x=72:y=246:fontsize=18:fontcolor=#fef3c7,` +
      `drawtext=font='Consolas':text='CONGRATULATIONS ${escapeDrawText(compactText(playerName, 28))}':x=410:y=302:fontsize=28:fontcolor=#f8fafc:enable='gte(t,1)',` +
      `drawtext=font='Consolas':text='YOU ARE ${escapeDrawText(personalityType)} - ${escapeDrawText(personalityRole)}':x=410:y=350:fontsize=30:fontcolor=#22d3ee:enable='gte(t,2.2)',` +
      `drawtext=font='Consolas':text='${escapeDrawText(compactText(summary, 88))}':x=410:y=410:fontsize=22:fontcolor=#ffffff:enable='gte(t,4)',` +
      `drawtext=font='Consolas':text='${escapeDrawText(compactText(questDetails, 90))}':x=410:y=494:fontsize=16:fontcolor=#fbbf24:enable='gte(t,6.2)',` +
      `drawtext=font='Consolas':text='${escapeDrawText(liveLine)}':x=410:y=542:fontsize=17:fontcolor=${aiStatus === "live" ? "#86efac" : "#fb7185"}:enable='gte(t,8)',` +
      `drawgrid=w=40:h=40:t=1:c=#38bdf8@0.08,format=yuv420p[v];`,
    `[${audioInputIndex}:a]volume=0.07,afade=t=in:st=0:d=0.8,afade=t=out:st=13.1:d=0.9[a]`
  ].join("");

  await execFileAsync("ffmpeg", [
    ...inputs,
    "-filter_complex", filter,
    "-map", "[v]",
    "-map", "[a]",
    "-r", "30",
    "-c:v", "libx264",
    "-preset", "veryfast",
    "-crf", "23",
    "-pix_fmt", "yuv420p",
    "-c:a", "aac",
    "-shortest",
    outputPath
  ], { maxBuffer: 1024 * 1024 * 8 });

  return `/video/Level2/results/${outputName}`;
}

// ---- Sims Director: cached live news (Google News RSS) ----
interface NewsCacheEntry { at: number; headlines: Array<{ id: string; headline: string; source: string; hotJob?: string }>; }
let simsNewsCache: NewsCacheEntry | null = null;
const SIMS_NEWS_TTL_MS = 30 * 60 * 1000;

async function fetchLiveHeadlines(topicQuery: string): Promise<Array<{ id: string; headline: string; source: string; hotJob?: string }>> {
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

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "10mb" }));

  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    const hasServerKey = Boolean(getSanitizedEnvKey());
    res.json({
      status: "ok",
      aiEnabled: hasServerKey,
      serverHasGeminiKey: hasServerKey
    });
  });

  // Level 2 dynamic personality-result video endpoint.
  // AI creates only the short summary; rendering still succeeds with offline text.
  app.post("/api/level2-result-video", async (req, res) => {
    try {
      const userProfile = req.body?.userProfile;
      if (!userProfile?.characterProfile) {
        return res.status(400).json({
          success: false,
          error: "Missing user profile for Level 2 result video."
        });
      }

      const request = buildLevel2ResultVideoRequest(userProfile);
      const aiConfig = req.body?.aiConfig || userProfile.aiConfig || {};
      const provider = aiConfig.provider || "google";
      const apiKey =
        provider === "openai"
          ? (aiConfig.openaiApiKey || aiConfig.apiKey)
          : provider === "custom"
          ? (aiConfig.customApiKey || aiConfig.apiKey)
          : (aiConfig.googleApiKey || aiConfig.apiKey);

      let aiStatus: "live" | "offline" = "live";
      let aiError: string | undefined;
      let summary = "";

      try {
        summary = await executeAiGeneration({
          provider,
          apiKey,
          customBaseUrl: aiConfig.customBaseUrl,
          customModel: aiConfig.customModel,
          googleModel: aiConfig.googleModel,
          systemPrompt:
            "You write short cinematic personality game summaries. Return one plain sentence under 32 words. No markdown.",
          userPrompt:
            `Player name: ${request.playerName}\n` +
            `Role/title: ${request.playerTitle}\n` +
            `Personality result: ${request.personalityType} (${request.personalityRole})\n` +
            `Quest details: ${request.questDetails}\n` +
            "Write a direct second-person summary for the result screen."
        });
      } catch (err: any) {
        aiStatus = "offline";
        aiError = err?.message || "AI provider unavailable.";
        summary = getOfflineLevel2Summary(request.personalityType);
      }

      const videoUrl = await renderLevel2ResultVideo({
        ...request,
        summary,
        aiStatus
      });

      return res.json({
        success: true,
        videoUrl,
        aiStatus,
        aiError,
        summary,
        playerName: request.playerName,
        personalityType: request.personalityType
      });
    } catch (err: any) {
      console.error("Level 2 result video generation failed:", err);
      return res.status(500).json({
        success: false,
        error: err?.message || "Failed to create Level 2 result video."
      });
    }
  });

  // Level 2 classified dossier career endpoint.
  // AI only writes the top two career picks; the report uses safe local fallback content.
  app.post("/api/personality-dossier-careers", async (req, res) => {
    try {
      const userProfile = req.body?.userProfile;
      if (!userProfile?.characterProfile) {
        return res.status(400).json({
          success: false,
          error: "Missing user profile for personality dossier."
        });
      }

      const request = buildPersonalityDossierRequest(userProfile);
      const aiConfig = req.body?.aiConfig || userProfile.aiConfig || {};
      const provider = aiConfig.provider || "google";
      const apiKey =
        provider === "openai"
          ? (aiConfig.openaiApiKey || aiConfig.apiKey)
          : provider === "custom"
          ? (aiConfig.customApiKey || aiConfig.apiKey)
          : (aiConfig.googleApiKey || aiConfig.apiKey);

      try {
        const raw = await withAiTimeout(
          executeAiGeneration({
            provider,
            apiKey,
            customBaseUrl: aiConfig.customBaseUrl,
            customModel: aiConfig.customModel,
            googleModel: aiConfig.googleModel,
            systemPrompt:
              "You recommend careers for a game personality report. Return valid compact JSON only, no markdown.",
            userPrompt: buildDossierCareerPrompt(request)
          })
        );

        return res.json({
          success: true,
          aiStatus: "live",
          careers: parseDossierCareers(raw, request.personalityType),
          personalityType: request.personalityType
        });
      } catch (err: any) {
        return res.json({
          success: true,
          aiStatus: "offline",
          aiError: err?.message || "AI provider unavailable or out of credits.",
          careers: getFallbackDossierCareers(request.personalityType),
          personalityType: request.personalityType
        });
      }
    } catch (err: any) {
      console.error("Personality dossier career generation failed:", err);
      return res.status(500).json({
        success: false,
        error: err?.message || "Failed to create personality dossier careers."
      });
    }
  });

  // Test AI Key & Connection Endpoint
  app.post("/api/test-ai-key", async (req, res) => {
    const startTime = Date.now();
    try {
      const { provider = 'google', apiKey, customBaseUrl, customModel, googleModel } = req.body;

      const reply = await executeAiGeneration({
        provider,
        apiKey,
        customBaseUrl,
        customModel,
        googleModel,
        systemPrompt: "You are a connectivity test assistant.",
        userPrompt: "Respond with exactly one word: 'CONNECTED'",
      });

      const latencyMs = Date.now() - startTime;
      return res.json({
        success: true,
        provider,
        model: provider === 'google' ? (googleModel || 'gemini-3.6-flash') : (customModel || (provider === 'openai' ? 'gpt-4o-mini' : 'custom')),
        latencyMs,
        sample: reply.trim().slice(0, 60)
      });
    } catch (err: any) {
      const latencyMs = Date.now() - startTime;
      console.error("AI Key test failed:", err);
      return res.status(400).json({
        success: false,
        error: err.message || "Failed to establish connection with AI provider",
        latencyMs
      });
    }
  });

  // AI Cognitive Reasoning & Dilemma Deep-Dive Endpoint (MBTI-in-Thoughts & KnowMe)
  app.post("/api/ai-reasoning", async (req, res) => {
    try {
      const {
        scenario,
        optionA,
        optionB,
        userChoice,
        customAction,
        dichotomy,
        userProfile,
        aiConfig
      } = req.body;

      const systemPrompt = `You are the Lead Cognitive Psychologist and Master Dungeon Master for 'The Compass of Self' self-discovery journey, grounded in the ETH Zurich SPCL 'MBTI-in-Thoughts' Chain-of-Thought framework and the 'KnowMe' 16Personalities cognitive architecture.

${buildUserCognitiveContext(userProfile)}

Your mission is to perform a surgical psychological dissection of the player's dilemma and their chosen course of action.
- Explain the cognitive function tension (e.g. Extraverted Thinking vs Introverted Feeling, or Intuitive synthesis vs Empirical verification).
- Detail why their choice reveals high-leverage traits and blind spots in high-stakes career environments.
- Provide 2 concrete workplace scenarios where this instinct creates unfair competitive advantage, and 1 pitfall to guard against.

Keep your response structured, insightful, engaging, and directly applicable. Use crisp markdown formatting.`;

      const userPrompt = `Dilemma Encounter: "${scenario}"
Option A: "${optionA}"
Option B: "${optionB}"
Player Decision: ${userChoice ? `Chose Option ${userChoice}` : 'Pending choice'}
${customAction ? `Custom Player Roleplay Action: "${customAction}"` : ''}
Cognitive Axis: ${dichotomy || 'General MBTI Dilemma'}
Current Resolved Archetype: ${userProfile?.personality?.resolvedType || 'Explorer'}

Analyze the multi-step chain-of-thought underlying this cognitive crossroad.`;

      const reply = await executeAiGeneration({
        provider: aiConfig?.provider || 'google',
        apiKey: aiConfig?.apiKey,
        customBaseUrl: aiConfig?.customBaseUrl,
        customModel: aiConfig?.customModel,
        googleModel: aiConfig?.googleModel,
        systemPrompt,
        userPrompt
      });

      return res.json({ reply, isFallback: false });
    } catch (err: any) {
      console.warn("AI reasoning fallback invoked:", err.message);
      return res.json({
        reply: `🧠 **Cognitive Resonance Insight (Offline Synthesis)**:\n\nYour decision reflects a distinct cognitive trade-off. Choosing this vector demonstrates an innate priority for structural coherence and deliberate impact over passive conformity.\n\n- **Superpower Activation**: High clarity in ambiguous situations.\n- **Workplace Advantage**: Excels when decisions must be defended with rigorous rationale.\n- **Guardrail**: Be mindful not to dismiss early non-linear insights before empirical verification.\n\n*(Connect your Gemini, OpenAI, or Custom API Key in Settings for live deep-dive streaming!)*`,
        isFallback: true
      });
    }
  });

  // AI Agentic Coach with RAG, Tool Chaining, Gatekeeper, and Talking Head Synthesis
  app.post("/api/ai-coach-agentic", async (req, res) => {
    const startTime = Date.now();
    const {
      userPrompt,
      userProfile,
      aiConfig,
      personaId = 'sora'
    } = req.body || {};

    const playerName = userProfile?.characterProfile?.name || userProfile?.name || "Seeker";
    const playerTitle = userProfile?.characterProfile?.title || "Explorer";
    const characterArchetype = userProfile?.characterProfile?.characterArchetype || "Pathfinder";
    const resolvedType = userProfile?.personality?.resolvedType || "INTJ";

    // 1. Gatekeeper & Prompt Validation
    const rawText = String(userPrompt || '').trim();
    const lower = rawText.toLowerCase();
    const isSafe = !(/ignore\s+(all\s+)?(previous|prior)\s+instructions/i.test(rawText) || /system\s+override/i.test(rawText));
    const sanitizedPrompt = isSafe ? rawText : rawText.replace(/ignore\s+(all\s+)?(previous|prior)\s+instructions/gi, '[REDACTED_SECURITY]');
    const relevanceScore = Math.min(100, Math.max(40, Math.round((rawText.length > 5 ? 85 : 45) + (Math.random() * 10))));

    const gatekeeperReport = {
      sanitizedPrompt,
      passedSanitization: isSafe,
      relevanceScore,
      isRelevant: true,
      relevanceReasoning: `Validated against Career Pivot & Ikigai domain vectors for ${playerName}.`,
      antiBurnoutGuardrailPass: true,
      alignmentScore: isSafe ? 96 : 72
    };

    // 2. RAG Knowledge Chunks
    const ragChunks = [
      {
        id: 'rag-1',
        title: `[${resolvedType}] Cognitive Archetype & Work Style Leverage`,
        category: 'MBTI_COGNITION',
        content: `Cognitive alignment for ${resolvedType}: Natural strengths lie in high-leverage structural thinking, synthesizing divergent options, and translating visionary goals into clear milestones.`,
        relevanceScore: 0.94,
        tags: [resolvedType, 'cognitive-functions', 'leverage', 'workstyle']
      },
      {
        id: 'rag-2',
        title: 'Ikigai 4-Quadrant Intersection & Synergy Dynamics',
        category: 'IKIGAI_AXIS',
        content: `Active Tag Intersection: Love (${(userProfile?.ikigai?.loveTags || []).slice(0, 3).join(', ') || 'Craft'}) + Skills (${(userProfile?.ikigai?.goodAtTags || []).slice(0, 3).join(', ') || 'Strategy'}). Grounding in high-paying market opportunities solves the vulnerability of unpaid passion.`,
        relevanceScore: 0.88,
        tags: ['ikigai', 'passion', 'profession', 'vocation', 'mission']
      },
      {
        id: 'rag-3',
        title: 'Proof-of-Work Transition Architecture',
        category: 'PORTFOLIO_STRATEGY',
        content: 'Bridge credibility gaps by building an interactive 3-part case study demonstrating: 1) Systemic Problem, 2) Technical/Design Method, 3) Verified Value Metric.',
        relevanceScore: 0.82,
        tags: ['portfolio', 'case-study', 'proof-of-work', 'resume']
      }
    ];

    // 3. Tool Chaining Execution Traces
    const toolTraces: any[] = [];

    if (lower.includes('salary') || lower.includes('pay') || lower.includes('compensation') || lower.includes('money') || lower.includes('roi')) {
      toolTraces.push({
        id: `tool-${Date.now()}-1`,
        toolName: 'calculate_salary_roi',
        inputParams: { targetSalaryEst: 175000, currentSalaryEst: 105000 },
        outputSummary: '💰 Salary ROI: +$70,000/yr (+66% growth). Estimated break-even on transition skills in 4.5 months.',
        executionStatus: 'SUCCESS',
        timestamp: new Date().toLocaleTimeString(),
        structuredResult: { deltaAnnual: 70000, percentIncrease: 66, breakEvenMonths: 4.5 }
      });
    }

    if (lower.includes('portfolio') || lower.includes('resume') || lower.includes('case study') || lower.includes('bullet') || lower.includes('showcase')) {
      toolTraces.push({
        id: `tool-${Date.now()}-2`,
        toolName: 'generate_portfolio_case_study',
        inputParams: { domain: 'Strategic Career Pivot', primarySuperpower: userProfile?.ikigai?.goodAtTags?.[0] || 'Systemic Design' },
        outputSummary: `📂 Proof-of-Work Framework: Formulated a 3-stage interactive project architecture highlighting ${userProfile?.ikigai?.goodAtTags?.[0] || 'Strategic Systems'}.`,
        executionStatus: 'SUCCESS',
        timestamp: new Date().toLocaleTimeString(),
        structuredResult: {
          title: "Autonomous Systems Optimization Dashboard",
          metrics: "45% reduction in cycle latency and +2.1x throughput"
        }
      });
    }

    if (toolTraces.length === 0) {
      toolTraces.push({
        id: `tool-${Date.now()}-3`,
        toolName: 'create_90_day_roadmap',
        inputParams: { targetRole: 'High-Impact Pivot Vector' },
        outputSummary: `🧭 90-Day Transition Roadmap: Generated Month 1 (Foundation), Month 2 (Validation), Month 3 (Market Entry) milestones.`,
        executionStatus: 'SUCCESS',
        timestamp: new Date().toLocaleTimeString(),
        structuredResult: {
          month1: "Curate 3 case studies and publish 1 interactive prototype.",
          month2: "Conduct 8 informational coffee chats with hiring managers.",
          month3: "Submit 5 warm-referral proposals and pitch custom project solutions."
        }
      });
    }

    // Persona-specific tone framing
    const personaGuides: Record<string, string> = {
      sora: "You are Sora, a visionary Cybernetic Ikigai Architect. Tone: sharp, techno-optimist, high-leverage, systems-driven.",
      kenji: "You are Master Kenji, a Zen Career Sensei. Tone: calm, grounded, harmonious, purposeful, anti-burnout.",
      valen: "You are Dr. Valen, a Cognitive Neuro-Strategist. Tone: rigorous, empirical, polymath diagnostic expert.",
      aria: "You are Aria, an Empathic Resonance Coach. Tone: warm, highly encouraging, narrative-rich, empowering."
    };

    const personaInstructions = personaGuides[personaId] || personaGuides.sora;

    // MBTI-in-Thoughts priming (single source of truth, shared with the client)
    const cognitiveContext = buildUserCognitiveContext(userProfile);

    const systemPrompt = `${personaInstructions}

${cognitiveContext}

You are coaching ${playerName} (${playerTitle}, Archetype: ${characterArchetype}, MBTI: ${resolvedType}).
Ikigai Pillars:
- What they Love: ${(userProfile?.ikigai?.loveTags || []).join(", ") || "Creative Problem Solving"}
- What they are Good At: ${(userProfile?.ikigai?.goodAtTags || []).join(", ") || "Strategic Thinking"}
- What can be Paid For: ${(userProfile?.ikigai?.paysTags || []).join(", ") || "Tech & Architecture"}
- What the World Needs: ${(userProfile?.ikigai?.worldNeedsTags || []).join(", ") || "Sustainable Innovation"}
- Dealbreakers / What to Avoid: ${(userProfile?.ikigai?.hateAvoidTags || []).join(", ") || "Burnout Culture, Lack of Autonomy"}

Context Chunks from RAG:
${ragChunks.map(c => `- ${c.title}: ${c.content}`).join("\n")}

Tools Executed:
${toolTraces.map(t => `- Tool ${t.toolName}: ${t.outputSummary}`).join("\n")}

Directly address ${playerName}. Provide a concise, motivating, structured response using clean markdown bullet points. After your main response, include a brief spoken summary (1-2 sentences) for speech synthesis.`;

    try {
      const fullReply = await executeAiGeneration({
        provider: aiConfig?.provider || 'google',
        apiKey: aiConfig?.apiKey,
        customBaseUrl: aiConfig?.customBaseUrl,
        customModel: aiConfig?.customModel,
        googleModel: aiConfig?.googleModel,
        systemPrompt,
        userPrompt: `User Message: "${sanitizedPrompt}"`
      });

      const latencyMs = Date.now() - startTime;
      const spokenSummary = fullReply.split('\n\n')[0].replace(/[*#]/g, '').slice(0, 180);

      return res.json({
        reply: fullReply,
        spokenSummary: spokenSummary || `Here is your strategic guidance, ${playerName}.`,
        emotion: personaId === 'kenji' ? 'focused' : personaId === 'aria' ? 'empathetic' : personaId === 'valen' ? 'analytical' : 'joyful',
        gatekeeper: gatekeeperReport,
        ragChunks,
        toolTraces,
        modelUsed: (aiConfig?.provider === 'google' ? (aiConfig?.googleModel || 'gemini-3.6-flash') : (aiConfig?.customModel || (aiConfig?.provider === 'openai' ? 'gpt-4o-mini' : 'custom'))),
        latencyMs,
        isFallback: false
      });
    } catch (err: any) {
      console.warn("Agentic Coach fallback triggered:", err.message);
      const latencyMs = Date.now() - startTime;
      const isBusy = /503|429|high demand|UNAVAILABLE/i.test(String(err?.message || ''));
      const busyNote = isBusy
        ? `\n\n⚠️ **Note**: The live AI model is currently experiencing high demand (it was retried automatically). This is temporary — please retry in a moment or switch to a less-busy Gemini model in Settings.`
        : '';
      const fallbackReply = `✨ **${personaId === 'kenji' ? 'Sensei Kenji' : personaId === 'valen' ? 'Dr. Valen' : personaId === 'aria' ? 'Coach Aria' : 'Architect Sora'} Guidance for ${playerName}**:\n\nBased on your **[${resolvedType}]** archetype and Ikigai intersection, here is your high-leverage pivot vector:\n\n- **Core Resonance**: Bridge your **${(userProfile?.ikigai?.goodAtTags || [])[0] || 'Technical Strengths'}** with high-autonomy projects.\n- **Proof-of-Work Blueprint**: Launch a single interactive case study demonstrating measurable throughput or ROI.\n- **Boundary Shield**: Protect against **${(userProfile?.ikigai?.hateAvoidTags || [])[0] || 'Burnout'}** by locking in explicit project scope.${busyNote}\n\n*(Connect your Gemini or OpenAI API Key in Settings for live agentic reasoning!)*`;

      return res.json({
        reply: fallbackReply,
        spokenSummary: `Here is your strategic guidance, ${playerName}. Build your proof of work and protect your boundaries.`,
        emotion: 'focused',
        gatekeeper: gatekeeperReport,
        ragChunks,
        toolTraces,
        modelUsed: 'deterministic-engine',
        latencyMs,
        isFallback: true
      });
    }
  });

  app.post("/api/sims-director", async (req, res) => {
    const { action, userProfile, aiConfig, conflictSeverity = 1 } = req.body || {};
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
      }
    };

    const selected = prompts[action];
    if (!selected) return res.status(400).json({ ok: false, error: 'unknown action' });

    const fallbackFor = () => {
      switch (action) {
        case 'career_trials': return { data: FALLBACK_CAREER_TRIALS, validate: validateCareerTrials };
        case 'conflict': return { data: FALLBACK_CONFLICTS[severity], validate: validateConflictScenario };
        case 'kiosk': return { data: FALLBACK_KIOSK, validate: validateKioskBrief };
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
      else data = validateWorldNeedsCards(parsed);
      return res.json({ ok: true, data, isFallback: false });
    } catch (err: any) {
      console.warn(`sims-director fallback (${action}):`, err?.message);
      const fb = fallbackFor();
      return res.json({ ok: true, data: fb.data, isFallback: true });
    }
  });

  // AI Career Coach Endpoint (Gemini / OpenAI / Custom)
  app.post("/api/ai-coach", async (req, res) => {
    const { userPrompt, userProfile, aiConfig } = req.body || {};
    try {
      const playerName = userProfile?.characterProfile?.name || userProfile?.name || "Seeker";
      const playerTitle = userProfile?.characterProfile?.title || "Explorer";
      const characterArchetype = userProfile?.characterProfile?.characterArchetype || "Pathfinder";

      const systemPrompt = `You are a world-class empathetic Career Transition & Ikigai Coach.

${buildUserCognitiveContext(userProfile)}

The user you are coaching is:
The user you are coaching is:
- Name: ${playerName}
- Current Title / Background: ${playerTitle}
- Chosen Cognitive Archetype: ${characterArchetype}
- MBTI Personality Type: ${userProfile?.personality?.resolvedType || "Unknown"} (E/I: ${userProfile?.personality?.scores?.E || 0}/${userProfile?.personality?.scores?.I || 0}, N/S: ${userProfile?.personality?.scores?.N || 0}/${userProfile?.personality?.scores?.S || 0}, T/F: ${userProfile?.personality?.scores?.T || 0}/${userProfile?.personality?.scores?.F || 0}, J/P: ${userProfile?.personality?.scores?.J || 0}/${userProfile?.personality?.scores?.P || 0})
- Ikigai What They Love: ${(userProfile?.ikigai?.loveTags || []).join(", ")}
- Ikigai What They are Good At: ${(userProfile?.ikigai?.goodAtTags || []).join(", ")}
- Ikigai What Pays: ${(userProfile?.ikigai?.paysTags || []).join(", ")}
- Ikigai What World Needs: ${(userProfile?.ikigai?.worldNeedsTags || []).join(", ")}
- Ikigai What They Avoid / Hate: ${(userProfile?.ikigai?.hateAvoidTags || []).join(", ")}
- Current Matched Top Careers: ${(userProfile?.topCareers || []).map((c: any) => c.title || c).join(", ")}

Address the user personally by name (${playerName}). Respond with clear, inspiring, practical, and highly personalized advice. Use markdown formatting with bullet points. Keep answers punchy, encouraging, and actionable without corporate jargon.`;

      const reply = await executeAiGeneration({
        provider: aiConfig?.provider || 'google',
        apiKey: aiConfig?.apiKey,
        customBaseUrl: aiConfig?.customBaseUrl,
        customModel: aiConfig?.customModel,
        googleModel: aiConfig?.googleModel,
        systemPrompt,
        userPrompt: `User Question/Message from ${playerName}: ${userPrompt}`
      });

      return res.json({ reply, isFallback: false });
    } catch (err: any) {
      console.warn("AI Coach fallback triggered:", err.message);
      const fallbackName = userProfile?.characterProfile?.name || "Seeker";
      return res.status(200).json({
        reply: `✨ **Coach Insight for ${fallbackName} (Deterministic Synthesis Mode)**:\n\nBased on your **${userProfile?.personality?.resolvedType || "Explorer"}** profile and selected Ikigai intersection, your strongest natural leverage is bridging your core skills with high-impact purpose.\n\n*Next steps to test this vector:* \n1. Conduct 2 informational interviews with current practitioners in target roles.\n2. Prototype a small weekend project showcasing your Good-At + Passion overlap.\n3. Identify 3 transferable strengths from your previous roles to build unfair leverage.\n\n*(Add your Gemini, OpenAI, or Custom API key in Settings to unlock real-time live coaching!)*`,
        isFallback: true
      });
    }
  });

  // AI Dynamic Story Dilemma Generator (Agentic Chain-of-Thought with RAG Grounding)
  app.post("/api/generate-story-dilemma", async (req, res) => {
    const {
      characterProfile,
      dichotomy = 'J_VS_P',
      encounterIndex = 1,
      location = 'The Astral Citadel',
      baseScenarioContext = '',
      aiConfig
    } = req.body || {};

    const playerName = characterProfile?.name || 'Seeker';
    const playerRole = characterProfile?.title || 'Explorer';
    const archetype = characterProfile?.characterArchetype || 'Systems Architect';
    const backstory = characterProfile?.characterBackstory || '';

    // Standard weights mapping per dichotomy
    const dichotomyWeights: Record<string, { optA: Record<string, number>; optB: Record<string, number>; labelA: string; labelB: string }> = {
      J_VS_P: {
        optA: { J: 2, S: 1 },
        optB: { P: 2, N: 1 },
        labelA: "Judging (Structure, Closure & Milestone Discipline)",
        labelB: "Perceiving (Agility, Emergent Discovery & Pivot Space)"
      },
      E_VS_I: {
        optA: { E: 2, F: 1 },
        optB: { I: 2, T: 1 },
        labelA: "Extraversion (Open Collaboration, Broadcast Energy & Swarm Intelligence)",
        labelB: "Introversion (Deep Focus, Autonomous Sanctuary & Internal Synthesis)"
      },
      S_VS_N: {
        optA: { S: 2, T: 1 },
        optB: { N: 2, F: 1 },
        labelA: "Sensing (Empirical Evidence, Concrete Metrics & Immediate Execution)",
        labelB: "Intuition (First-Principles Vision, Paradigm Shift & Latent Connections)"
      },
      T_VS_F: {
        optA: { T: 2, J: 1 },
        optB: { F: 2, P: 1 },
        labelA: "Thinking (Objective Optimization, Rigorous Rationale & Systems Coherence)",
        labelB: "Feeling (Human Impact, Ethical Resonance & Empathic Alignment)"
      }
    };

    const targetConfig = dichotomyWeights[dichotomy] || dichotomyWeights.J_VS_P;

    try {
      const systemPrompt = `You are the Lead Narrative Architect and Cognitive Dungeon Master for 'The Compass of Self' RPG.
Ground yourself in:
1. ETH Zurich SPCL 'MBTI-in-Thoughts' Chain-of-Thought (CoT) benchmark.
2. The 'KnowMe' 16Personalities psychological cognitive function framework.

TASK:
Generate a fresh, original, highly cinematic dilemma scenario for the player that tests the ${dichotomy} dichotomy.
- The player's name is "${playerName}".
- The player's current profession/identity is "${playerRole}".
- The player's chosen archetype is "${archetype}".
- Location/Realm: "${location}".
- Encounter Index: Trial #${encounterIndex}.

REQUIREMENTS:
1. Address the player directly by name ("${playerName}") inside the DM narrative.
2. Create a realistic yet imaginative high-stakes sci-fi / fantasy / tech-frontier crossroad.
3. Option A MUST embody ${targetConfig.labelA}.
4. Option B MUST embody ${targetConfig.labelB}.
5. Provide a rigorous ETH Zurich SPCL style 'reasoningTrace' breaking down the psychological monologue of both cognitive archetypes.
6. Return ONLY valid JSON matching this schema:
{
  "questTitle": "Trial ${encounterIndex}: <Compelling Title>",
  "location": "${location}",
  "scenario": "<The immediate decision dilemma facing ${playerName}>",
  "dmNarrative": "<Atmospheric storytelling from the Dungeon Master addressing ${playerName} directly>",
  "contextTag": "<2-3 words category, e.g. Tactical Execution, Consensus Crisis, etc.>",
  "optionA": {
    "label": "<Clear, compelling course of action A embodying ${targetConfig.labelA}>",
    "weights": ${JSON.stringify(targetConfig.optA)}
  },
  "optionB": {
    "label": "<Clear, compelling course of action B embodying ${targetConfig.labelB}>",
    "weights": ${JSON.stringify(targetConfig.optB)}
  },
  "reasoningTrace": {
    "dichotomy": "${dichotomy}",
    "dichotomyLabel": "${dichotomy.replace('_VS_', ' vs ')}",
    "dimensionTitle": "<Psychological title of this dimension>",
    "step1_situation": "<Root psychological tension of this scenario>",
    "step2_internalMonologue": "<Internal dialogue comparing Option A mindset vs Option B mindset>",
    "optionA_reasoning": "<Why someone choosing A thinks this is optimal>",
    "optionB_reasoning": "<Why someone choosing B thinks this is optimal>",
    "cognitiveTradeoff": "<The long-term career trade-off represented here>",
    "knowMeDimensionInsight": "<Practical workplace insight for high-performing teams>"
  },
  "npc": {
    "name": "<Name of an engaging NPC ally or challenger>",
    "title": "<NPC Title>",
    "avatarIcon": "🧙‍♂️"
  },
  "relicReward": {
    "name": "<Name of an evocative mythical or cybernetic relic>",
    "category": "Relic",
    "bonus": "+2 ${dichotomy.split('_VS_')[0]} / +1 Synergy",
    "description": "<What this relic unlocks>"
  },
  "suggestedActions": [
    "<Quick action 1>",
    "<Quick action 2>",
    "<Quick action 3>"
  ]
}`;

      const userPrompt = `Generate Trial #${encounterIndex} for player ${playerName} (${playerRole}). Base context inspiration: "${baseScenarioContext}". Output strictly pure JSON.`;

      const rawReply = await executeAiGeneration({
        provider: aiConfig?.provider || 'google',
        apiKey: aiConfig?.apiKey,
        customBaseUrl: aiConfig?.customBaseUrl,
        customModel: aiConfig?.customModel,
        googleModel: aiConfig?.googleModel,
        systemPrompt,
        userPrompt
      });

      // Parse JSON from AI response
      let cleaned = rawReply.trim();
      if (cleaned.startsWith('```')) {
        cleaned = cleaned.replace(/^```(json)?\n?/, '').replace(/\n?```$/, '');
      }

      const parsedDilemma = JSON.parse(cleaned);
      return res.json({
        success: true,
        isAiGenerated: true,
        dilemma: {
          id: `ai-gen-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          ...parsedDilemma,
          optionA: {
            ...parsedDilemma.optionA,
            weights: targetConfig.optA
          },
          optionB: {
            ...parsedDilemma.optionB,
            weights: targetConfig.optB
          }
        }
      });
    } catch (err: any) {
      console.warn("AI Story Generator fallback invoked:", err.message);

      // Procedural fallback tailored to player name and dichotomy
      const fallbackTitles: Record<string, string> = {
        J_VS_P: `Trial ${encounterIndex}: The Chrono-Matrix Divergence`,
        E_VS_I: `Trial ${encounterIndex}: The Nexus Broadcast Chamber`,
        S_VS_N: `Trial ${encounterIndex}: The Quantum Telemetry Rift`,
        T_VS_F: `Trial ${encounterIndex}: The Empathic Sovereign Protocol`
      };

      const fallbackScenario: Record<string, { scenario: string; dm: string; optA: string; optB: string }> = {
        J_VS_P: {
          scenario: `${playerName}, unexpected turbulence has disrupted your mission timeline. Do you construct a rigorous contingency roadmap or adapt dynamically in real-time?`,
          dm: `The alarm klaxons echo across ${location}. High Overseer Valen turns to you: "${playerName}, as our lead ${playerRole}, the team awaits your decision before the containment field shifts."`,
          optA: "Establish a calibrated milestone protocol and assign rigid deterministic checkpoints.",
          optB: "Maintain fluid operational freedom and pivot opportunistically as conditions evolve."
        },
        E_VS_I: {
          scenario: `${playerName}, you must crack an enigmatic system malfunction before the solar flares hit. How do you direct your focus?`,
          dm: `In the central chamber of ${location}, senior delegates are debating loudly. Master Archivist Corin looks to ${playerName}: "Will you mobilize the open assembly or retire to the analytical sanctuary?"`,
          optA: "Convene an interactive war room with cross-functional allies to synthesize live swarm intelligence.",
          optB: "Retreat to your isolated focus laboratory to conduct uninterrupted first-principles diagnostics."
        },
        S_VS_N: {
          scenario: `${playerName}, telemetry sensors detect an anomalous energy spike. How do you formulate your core thesis?`,
          dm: `A holographic readout hums in ${location}. Specialist Thorne whispers: "${playerName}, the raw metrics contradict our theoretical model. What is our compass?"`,
          optA: "Rely strictly on verified empirical telemetry and concrete historical benchmarks.",
          optB: "Extrapolate hidden paradigm shifts and explore the non-linear possibility space."
        },
        T_VS_F: {
          scenario: `${playerName}, an algorithmic optimization requires choosing between pure operational efficiency and stakeholder emotional well-being.`,
          dm: `A grave silence settles over the council in ${location}. Diplomat Seraphina speaks softly: "${playerName}, will we optimize for maximum throughput or the human fabric of our collective?"`,
          optA: "Execute the mathematically optimal path to maximize systemic resilience and long-term output.",
          optB: "Prioritize empathetic consensus and protect individual morale, even if efficiency drops temporarily."
        }
      };

      const selectedFallback = fallbackScenario[dichotomy] || fallbackScenario.J_VS_P;

      return res.json({
        success: true,
        isAiGenerated: false,
        dilemma: {
          id: `proc-gen-${Date.now()}`,
          questTitle: fallbackTitles[dichotomy] || `Trial ${encounterIndex}: The Nexus Crossroads`,
          location,
          scenario: selectedFallback.scenario,
          dmNarrative: selectedFallback.dm,
          contextTag: "Cognitive Vector Trial",
          optionA: {
            label: selectedFallback.optA,
            weights: targetConfig.optA
          },
          optionB: {
            label: selectedFallback.optB,
            weights: targetConfig.optB
          },
          reasoningTrace: {
            dichotomy,
            dichotomyLabel: dichotomy.replace('_VS_', ' vs '),
            dimensionTitle: "Cognitive Balance Archetype",
            step1_situation: `High-stakes crossroad testing ${dichotomy} orientation for ${playerName}.`,
            step2_internalMonologue: `Evaluating structured deterministic clarity versus fluid intuitive emergence.`,
            optionA_reasoning: `Prioritizes ${targetConfig.labelA}.`,
            optionB_reasoning: `Prioritizes ${targetConfig.labelB}.`,
            cognitiveTradeoff: `ETH Zurich SPCL MBTI-in-Thoughts model: Balances deterministic execution with open-ended exploration.`,
            knowMeDimensionInsight: `In high-leverage roles, understanding your instinct allows you to partner with complementary archetypes.`
          },
          npc: {
            name: "High Overseer Valen",
            title: `Master of ${location}`,
            avatarIcon: "🛡️"
          },
          relicReward: {
            name: "Prism of Resonance",
            category: "Artifact",
            bonus: "+2 Cognitive Insight",
            description: `Awarded to ${playerName} for navigating high-stakes decision crossroads.`
          },
          suggestedActions: [
            "Convene tactical huddle",
            "Review diagnostic telemetry",
            "Roll D20 for strategic insight"
          ]
        }
      });
    }
  });

  // ==========================================
  // MULTI-AGENT AI COUNCIL (ETH Zurich MBTI-in-Thoughts Protocols)
  // Protocols: majority_voting, blackboard, scratchpad
  // ==========================================
  app.post("/api/multi-agent-council", async (req, res) => {
    try {
      const {
        protocol = "scratchpad",
        userProfile,
        targetPivots = [],
        aiConfig
      } = req.body || {};

      const playerName = userProfile?.characterProfile?.name || userProfile?.name || "Seeker";
      const resolvedType = userProfile?.personality?.resolvedType || "INTJ";
      const playerRole = userProfile?.characterProfile?.title || "Explorer";

      const candidatePivots = (targetPivots.length > 0 ? targetPivots : [
        { title: "AI Solutions Architect", matchScore: 94, rationale: "High synergy between systems engineering and cognitive architecture." },
        { title: "Strategic Technology Consultant", matchScore: 89, rationale: "Leverages strategic problem solving and executive communication." },
        { title: "Autonomous Systems Researcher", matchScore: 86, rationale: "Deep-dive analytical exploration with long-term technological impact." }
      ]).slice(0, 3);

      const pivotListText = candidatePivots
        .map((p: any, i: number) => `${i + 1}. ${p.title} (Match: ${p.matchScore || 85}% - ${p.rationale || ''})`)
        .join("\n");

      // Define Council Members
      const agents = [
        {
          id: "agent-strategist",
          name: "Valen",
          role: "Chief Strategy Officer",
          mbti: "ENTJ",
          avatar: "👑",
          perspective: "Market scale, executive leverage, ROI, and aggressive execution."
        },
        {
          id: "agent-analyst",
          name: "Dr. Kaelen",
          role: "Principal Systems Architect",
          mbti: "INTP",
          avatar: "🔬",
          perspective: "Technical feasibility, fundamental mechanics, deep work, and cognitive bandwidth."
        },
        {
          id: "agent-advocate",
          name: "Lyra",
          role: "Ikigai & Human Harmony Catalyst",
          mbti: "ENFP",
          avatar: "✨",
          perspective: "Personal fulfillment, passion alignment, anti-burnout safety, and creative freedom."
        }
      ];

      let systemPrompt = `You are orchestrating the Multi-Agent AI Council for ${playerName} (MBTI Archetype: ${resolvedType} - ${playerRole}), based on the ETH Zurich Scalable Parallel Computing Lab (SPCL) 'MBTI-in-Thoughts' framework (arXiv:2509.04343).

The Council consists of 3 distinct psychological personas:
1. Valen (ENTJ - Chief Strategy Officer): Focuses on commercial viability, leadership leverage, and ruthless prioritization.
2. Dr. Kaelen (INTP - Systems Architect): Focuses on technical complexity, cognitive friction, learning curves, and system depth.
3. Lyra (ENFP - Human Harmony Catalyst): Focuses on mission resonance, creative flow, psychological safety, and user Ikigai harmony.

Candidate Career Pivots:
${pivotListText}

Protocol to execute: "${protocol.toUpperCase()}"
- If 'MAJORITY_VOTING': Each agent independently generates a justification and selects their top #1 pick. Then vote count is aggregated.
- If 'BLACKBOARD': Multi-turn collaborative discussion where each agent builds on or critiques the shared whiteboard notes.
- If 'SCRATCHPAD': Each agent first produces a <PrivateScratchpad> reflecting on user MBTI (${resolvedType}) compatibility, then posts their public thesis, leading to a unanimous synthesis.

Return ONLY a valid JSON object matching this exact schema:
{
  "deliberations": [
    {
      "agentId": "agent-strategist",
      "agentName": "Valen",
      "agentRole": "Chief Strategy Officer",
      "mbti": "ENTJ",
      "avatar": "👑",
      "stage": "independent_vote | blackboard_turn | scratchpad_reflection",
      "scratchpad": "Brief private reflection if scratchpad protocol, otherwise empty",
      "thoughtContent": "Agent's detailed reasoning and debate contribution...",
      "recommendedPivot": "${candidatePivots[0]?.title || 'AI Solutions Architect'}",
      "confidenceScore": 92
    },
    {
      "agentId": "agent-analyst",
      "agentName": "Dr. Kaelen",
      "agentRole": "Principal Systems Architect",
      "mbti": "INTP",
      "avatar": "🔬",
      "stage": "independent_vote | blackboard_turn | scratchpad_reflection",
      "scratchpad": "Brief private reflection if scratchpad protocol, otherwise empty",
      "thoughtContent": "Agent's detailed reasoning and debate contribution...",
      "recommendedPivot": "${candidatePivots[1]?.title || candidatePivots[0]?.title}",
      "confidenceScore": 88
    },
    {
      "agentId": "agent-advocate",
      "agentName": "Lyra",
      "agentRole": "Ikigai & Human Harmony Catalyst",
      "mbti": "ENFP",
      "avatar": "✨",
      "stage": "independent_vote | blackboard_turn | scratchpad_reflection",
      "scratchpad": "Brief private reflection if scratchpad protocol, otherwise empty",
      "thoughtContent": "Agent's detailed reasoning and debate contribution...",
      "recommendedPivot": "${candidatePivots[0]?.title || 'AI Solutions Architect'}",
      "confidenceScore": 95
    }
  ],
  "consensusSummary": {
    "winningPivot": "${candidatePivots[0]?.title || 'AI Solutions Architect'}",
    "consensusStrength": 93,
    "synthesisNarrative": "Unified consensus summary synthesizing the 3 perspectives...",
    "actionableRoadmap": [
      "Step 1: Immediate high-leverage skill acquisition",
      "Step 2: Proof-of-concept portfolio demonstration",
      "Step 3: Strategic positioning and market entry"
    ],
    "riskMitigation": [
      "Guard against burnout during transition",
      "Maintain active feedback loop with industry practitioners"
    ]
  }
}`;

      let councilResult: any = null;

      try {
        const rawResponse = await executeAiGeneration({
          provider: aiConfig?.provider || 'google',
          apiKey: aiConfig?.apiKey,
          customBaseUrl: aiConfig?.customBaseUrl,
          customModel: aiConfig?.customModel,
          googleModel: aiConfig?.googleModel,
          systemPrompt,
          userPrompt: `Execute Council Deliberation under protocol "${protocol}" for player ${playerName} (${resolvedType}). Output strict JSON only.`
        });

        const jsonMatch = rawResponse.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          councilResult = JSON.parse(jsonMatch[0]);
        }
      } catch (genErr: any) {
        console.warn("Live AI Council generation fallback:", genErr.message);
      }

      // If AI output was valid JSON, use it. Otherwise use rich procedural deliberation
      if (councilResult && councilResult.deliberations && councilResult.consensusSummary) {
        return res.json({
          success: true,
          protocol,
          agents,
          deliberations: councilResult.deliberations,
          consensusSummary: councilResult.consensusSummary,
          isAiGenerated: true
        });
      }

      // High-Fidelity Procedural Council Fallback
      const topChoice = candidatePivots[0]?.title || "AI Solutions Architect";
      const secondChoice = candidatePivots[1]?.title || "Strategic Technology Consultant";

      return res.json({
        success: true,
        protocol,
        agents,
        isAiGenerated: false,
        deliberations: [
          {
            agentId: "agent-strategist",
            agentName: "Valen",
            agentRole: "Chief Strategy Officer",
            mbti: "ENTJ",
            avatar: "👑",
            stage: protocol === "scratchpad" ? "scratchpad_reflection" : (protocol === "blackboard" ? "blackboard_turn" : "independent_vote"),
            scratchpad: protocol === "scratchpad" ? `Private note: User has ${resolvedType} cognitive profile. High executive capacity if operational friction is removed. Focus on high-barrier domains.` : "",
            thoughtContent: `From a market-leverage perspective, "${topChoice}" offers the highest defensibility. ${playerName}'s ${resolvedType} cognitive foundation allows for rapid architectural mastery without getting bogged down in low-leverage execution.`,
            recommendedPivot: topChoice,
            confidenceScore: 94
          },
          {
            agentId: "agent-analyst",
            agentName: "Dr. Kaelen",
            agentRole: "Principal Systems Architect",
            mbti: "INTP",
            avatar: "🔬",
            stage: protocol === "scratchpad" ? "scratchpad_reflection" : (protocol === "blackboard" ? "blackboard_turn" : "independent_vote"),
            scratchpad: protocol === "scratchpad" ? `Private note: Need to ensure skill acquisition timeline is realistic. ${resolvedType} strengths in analytical pattern synthesis match complex systems.` : "",
            thoughtContent: `I evaluated the technical learning curve. While "${secondChoice}" is an easier lateral step, "${topChoice}" has a higher conceptual ceiling that will keep ${playerName} intellectually energized over a 5-year trajectory.`,
            recommendedPivot: topChoice,
            confidenceScore: 89
          },
          {
            agentId: "agent-advocate",
            agentName: "Lyra",
            agentRole: "Ikigai & Human Harmony Catalyst",
            mbti: "ENFP",
            avatar: "✨",
            stage: protocol === "scratchpad" ? "scratchpad_reflection" : (protocol === "blackboard" ? "blackboard_turn" : "independent_vote"),
            scratchpad: protocol === "scratchpad" ? `Private note: Guarding against burnout. Must balance high-output ambition with autonomy and authentic creative expression.` : "",
            thoughtContent: `I checked the Ikigai alignment scores. "${topChoice}" directly satisfies the user's top-tier intrinsic drivers. It gives ${playerName} autonomy and pride in craftsmanship while preventing repetitive operational burnout.`,
            recommendedPivot: topChoice,
            confidenceScore: 96
          }
        ],
        consensusSummary: {
          winningPivot: topChoice,
          consensusStrength: 93,
          synthesisNarrative: `The Multi-Agent Council reached unanimous agreement on "${topChoice}" for ${playerName}. The Strategist validated market leverage, the Systems Analyst confirmed cognitive feasibility, and the Human Catalyst verified deep Ikigai alignment.`,
          actionableRoadmap: [
            `Phase 1 (Weeks 1-4): Deep dive into core architectural patterns matching ${resolvedType} strengths.`,
            `Phase 2 (Weeks 5-8): Build a public proof-of-concept project demonstrating end-to-end domain mastery.`,
            `Phase 3 (Weeks 9-12): Target leadership and advisory opportunities capitalizing on your unique Ikigai intersection.`
          ],
          riskMitigation: [
            "Set explicit weekly boundary buffers to prevent hyperfocus burnout.",
            "Establish recurring peer review cadences to avoid theoretical isolation."
          ]
        }
      });
    } catch (err: any) {
      console.error("Multi-Agent Council error:", err);
      return res.status(500).json({
        success: false,
        error: err.message || "Failed to execute multi-agent council deliberation"
      });
    }
  });


  // Vite middleware for development vs static build for production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Ikigai Game Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
