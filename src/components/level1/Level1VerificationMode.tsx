// ==========================================
// LEVEL 1: VERIFICATION MODE
// Official 60-question 16Personalities Likert test
// Source: MBTI-in-Thoughts official test + plot.py
// ==========================================

import React, { useState, useEffect, useRef } from 'react';
import { UserGameState, GameLevel } from '../../types';
import { soundEngine } from '../../services/audio';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  Sparkles,
  CheckCircle,
  RotateCcw,
  Compass,
  Zap,
  Shield,
  Award,
  Volume2,
  VolumeX,
  Undo2,
  Eye,
  BookOpen,
  Brain,
  Bot,
  Loader2,
  ExternalLink,
  ChevronRight,
  Sliders,
  Layers,
  ListChecks,
  Star,
  Crosshair,
  Check,
  ArrowRight,
  FileText,
  Download,
  Save
} from 'lucide-react';
import {
  LIKERT_LEVELS,
  LIKERT_TO_SCORE,
  scoreOfficialMBTI,
  determineMBTIType,
  createVerificationResult,
  MBTIVerificationResult,
  OfficialMBTIScores
} from '../../services/mbtiOfficialScoring';
import { OFFICIAL_MBTI_QUESTIONS } from '../../data/mbtiOfficialQuestions';
import { CognitivePrimingCard } from './CognitivePrimingCard';
import { TraitStabilityGauge } from './TraitStabilityGauge';
import { PersonalityDossierModal } from '../common/PersonalityDossierModal';
import {
  buildPersonalityDossier,
  buildPersonalityDossierRequest,
  DossierCareer,
  PersonalityDossier
} from '../../services/personalityDossier';
import { sanitizeAiConfigForServer, sanitizeGameStateForServer } from '../../services/aiConfig';

interface VerificationModeProps {
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
  onSelectLevel: (lvl: GameLevel) => void;
  onBeforeContinueToLevel3?: () => void;
  onBackToModeSelect: () => void;
  onOpenHelp?: () => void;
  onOpenCharacterModal?: () => void;
}

const DOSSIER_STORAGE_KEY = 'LEVEL2_PERSONALITY_DOSSIER_V1';

const escapeReportHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const Level1VerificationMode: React.FC<VerificationModeProps> = ({
  state,
  onUpdateState,
  onSelectLevel,
  onBeforeContinueToLevel3,
  onBackToModeSelect,
  onOpenHelp,
  onOpenCharacterModal
}) => {
  const characterProfile = state.characterProfile;
  const playerName = characterProfile?.name || 'Seeker';

  const totalQuestions = OFFICIAL_MBTI_QUESTIONS.length; // 60

  const [answers, setAnswers] = useState<number[]>(() => state.level1LikertAnswers || []);
  const [currentIndex, setCurrentIndex] = useState(() => {
    const answered = state.level1LikertAnswers || [];
    const firstUnanswered = answered.findIndex((a) => a === undefined || a === null);
    return firstUnanswered === -1 ? 0 : firstUnanswered;
  });

  const [verificationResult, setVerificationResult] = useState<MBTIVerificationResult | null>(
    () => state.level1VerificationResult || null
  );

  const [showVerificationInput, setShowVerificationInput] = useState(false);
  const [officialTypeInput, setOfficialTypeInput] = useState('');
  const [officialScoresInput, setOfficialScoresInput] = useState<OfficialMBTIScores>({
    energy: 50, mind: 50, nature: 50, tactics: 50, identity: 50
  });
  const [isVerifying, setIsVerifying] = useState(false);
  const [showResults, setShowResults] = useState(() => !!(state.level1VerificationResult));
  const [personalityDossier, setPersonalityDossier] = useState<PersonalityDossier | null>(null);
  const [isDossierOpen, setIsDossierOpen] = useState(false);
  const [careersAiStatus, setCareersAiStatus] = useState<'live' | 'offline' | 'loading' | undefined>();
  const [careersAiError, setCareersAiError] = useState<string | null>(null);
  const [dossierStatus, setDossierStatus] = useState<string | null>(null);
  const preparedDossierKeyRef = useRef<string | null>(null);

  const isFinished = answers.length >= totalQuestions &&
    answers.every((a) => a !== undefined && a !== null);

  const currentQuestion = OFFICIAL_MBTI_QUESTIONS[currentIndex];
  const progressPercent = Math.round((answers.filter((a) => a !== undefined && a !== null).length / totalQuestions) * 100);

  // Auto-save answers
  useEffect(() => {
    onUpdateState((prev) => ({
      ...prev,
      level1LikertAnswers: answers,
      level1Mode: 'verification'
    }));
  }, [answers]);

  useEffect(() => {
    if (!showResults || !verificationResult) return;
    const dossierKey = `${verificationResult.type}:${answers.length}:${characterProfile?.name || 'Seeker'}`;
    if (preparedDossierKeyRef.current === dossierKey) return;

    const dossierState: UserGameState = {
      ...state,
      level2Completed: true,
      level2AssessmentData: {
        ...(state.level2AssessmentData || {}),
        likertAnswers: answers,
        verificationResult,
        primingStyle: state.level2AssessmentData?.primingStyle || 'implicit'
      },
      level1VerificationResult: verificationResult,
      personality: {
        ...state.personality,
        resolvedType: verificationResult.type
      }
    };
    const prepared = buildPersonalityDossier(buildPersonalityDossierRequest(dossierState));
    setPersonalityDossier(prepared);
    saveDossier(prepared);
    preparedDossierKeyRef.current = dossierKey;
  }, [showResults, verificationResult, answers.length, characterProfile?.name]);

  // Handle Likert answer selection
  const handleAnswer = (score: number) => {
    soundEngine.playPop();
    const newAnswers = [...answers];
    newAnswers[currentIndex] = score;
    setAnswers(newAnswers);

    if (currentIndex < totalQuestions - 1) {
      setTimeout(() => setCurrentIndex(currentIndex + 1), 150);
    } else {
      // All answered - compute local result
      handleComputeLocal(newAnswers);
    }
  };

  // Compute local 5D scoring
  const handleComputeLocal = (finalAnswers: number[]) => {
    soundEngine.playVictory();
    const localScores = scoreOfficialMBTI(finalAnswers);
    const result = createVerificationResult(localScores, undefined, 'local');
    setVerificationResult(result);
    setShowResults(true);

    // Save to global state
    onUpdateState((prev) => {
      const { code } = determineMBTIType(localScores);
      return {
        ...prev,
        level2Completed: true,
        level2AssessmentData: {
          likertAnswers: finalAnswers,
          verificationResult: result,
          primingStyle: 'implicit',
          completedAt: new Date().toISOString()
        },
        level1VerificationResult: result,
        personality: {
          ...prev.personality,
          scores: {
            E: localScores.energy,
            I: 100 - localScores.energy,
            N: localScores.mind,
            S: 100 - localScores.mind,
            T: localScores.nature,
            F: 100 - localScores.nature,
            J: localScores.tactics,
            P: 100 - localScores.tactics
          },
          resolvedType: code
        }
      };
    });

    try {
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
    } catch {}
  };

  // Submit official 16Personalities results for cross-verification
  const handleSubmitOfficial = () => {
    setIsVerifying(true);
    try {
      const localScores = scoreOfficialMBTI(answers);
      const result = createVerificationResult(localScores, officialScoresInput, 'hybrid');
      setVerificationResult(result);
      setShowResults(true);

      onUpdateState((prev) => ({
        ...prev,
        level1VerificationResult: result,
        personality: {
          ...prev.personality,
          resolvedType: result.type
        }
      }));

      setShowVerificationInput(false);
      soundEngine.playVictory();
    } catch (err) {
      console.error('Verification failed:', err);
    } finally {
      setIsVerifying(false);
    }
  };

  // Parse official type string (e.g., "INTJ-A" or "INTJ")
  const parseOfficialType = (typeStr: string): OfficialMBTIScores | null => {
    const match = typeStr.trim().toUpperCase().match(/^([EI])([NS])([TF])([JP])-?([AT])?$/);
    if (!match) return null;
    return {
      energy: match[1] === 'E' ? 70 : 30,
      mind: match[2] === 'N' ? 70 : 30,
      nature: match[3] === 'T' ? 70 : 30,
      tactics: match[4] === 'J' ? 70 : 30,
      identity: match[5] === 'A' ? 70 : 30
    };
  };

  const handleOfficialTypeChange = (value: string) => {
    setOfficialTypeInput(value);
    const parsed = parseOfficialType(value);
    if (parsed) setOfficialScoresInput(parsed);
  };

  const buildCurrentDossierState = (): UserGameState | null => {
    if (!verificationResult) return;
    return {
      ...state,
      level2Completed: true,
      level2AssessmentData: {
        ...(state.level2AssessmentData || {}),
        likertAnswers: answers,
        verificationResult,
        primingStyle: state.level2AssessmentData?.primingStyle || 'implicit'
      },
      level1VerificationResult: verificationResult,
      personality: {
        ...state.personality,
        resolvedType: verificationResult.type
      }
    };
  };

  const saveDossier = (dossier: PersonalityDossier | null = personalityDossier) => {
    if (!dossier) return;
    try {
      localStorage.setItem(DOSSIER_STORAGE_KEY, JSON.stringify(dossier));
      setDossierStatus('Report saved. You can reopen it from this result screen.');
    } catch {
      setDossierStatus('Could not save the report in this browser.');
    }
  };

  const loadSavedDossier = (): PersonalityDossier | null => {
    try {
      const raw = localStorage.getItem(DOSSIER_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const applyCareersToDossier = (dossier: PersonalityDossier, careers: DossierCareer[]) => {
    return {
      ...dossier,
      fallbackCareers: careers,
      pages: dossier.pages.map((page) =>
        page.id === 'careers'
          ? {
              ...page,
              body: careers.map((career) => `${career.title} - ${career.description}`)
            }
          : page
      )
    };
  };

  const handleOpenDossier = async () => {
    const dossierState = buildCurrentDossierState();
    if (!dossierState) return;
    soundEngine.playPop();

    const initialDossier = buildPersonalityDossier(buildPersonalityDossierRequest(dossierState));
    setPersonalityDossier(initialDossier);
    setIsDossierOpen(true);
    saveDossier(initialDossier);
    setCareersAiStatus('loading');
    setCareersAiError(null);

    try {
      const res = await fetch('/api/personality-dossier-careers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile: sanitizeGameStateForServer(dossierState),
          aiConfig: sanitizeAiConfigForServer(state.aiConfig)
        })
      });
      const data = await res.json();
      if (!res.ok || !data?.success || !Array.isArray(data.careers)) {
        throw new Error(data?.error || 'Could not create career report.');
      }

      const nextDossier = applyCareersToDossier(initialDossier, data.careers);
      setPersonalityDossier(nextDossier);
      saveDossier(nextDossier);
      setCareersAiStatus(data.aiStatus === 'live' ? 'live' : 'offline');
      setCareersAiError(data.aiError || null);
    } catch (err: any) {
      setCareersAiStatus('offline');
      setCareersAiError(err?.message || 'AI was unavailable or out of credits.');
    }
  };

  const handleReopenSavedDossier = () => {
    const saved = loadSavedDossier();
    if (!saved) {
      setDossierStatus('No saved report found yet. Open the dossier once to create it.');
      return;
    }
    soundEngine.playPop();
    setPersonalityDossier(saved);
    setCareersAiStatus(undefined);
    setCareersAiError(null);
    setIsDossierOpen(true);
  };

  const handleDownloadDossier = (dossier: PersonalityDossier | null = personalityDossier) => {
    const report = dossier || loadSavedDossier();
    if (!report) {
      setDossierStatus('No report is ready to download yet.');
      return;
    }

    const sections = report.pages
      .map((page) => `<section><h2>${escapeReportHtml(page.title)}</h2><p><strong>${escapeReportHtml(page.eyebrow)}</strong></p>${page.body.map((line) => `<p>${escapeReportHtml(line)}</p>`).join('')}</section>`)
      .join('');
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeReportHtml(report.playerName)} ${escapeReportHtml(report.personalityType)} Report</title><style>body{font-family:Georgia,serif;background:#111827;color:#1f2937;margin:0;padding:24px}.page{max-width:760px;margin:0 auto;background:#f8f3df;padding:34px;border:1px solid #8b7355}h1,h2{font-family:monospace;text-transform:uppercase}.classified{color:#b91c1c;font-family:monospace;font-weight:900;letter-spacing:.2em}section{page-break-after:always;border-top:2px solid #991b1b;margin-top:24px;padding-top:18px}a{color:#92400e}</style></head><body><main class="page"><div class="classified">CLASSIFIED</div><h1>${escapeReportHtml(report.playerName)} - ${escapeReportHtml(report.personalityType)} / ${escapeReportHtml(report.personalityRole)}</h1><p>${escapeReportHtml(report.playerTitle)} / ${escapeReportHtml(report.avatarLabel)}</p><p>Source: <a href="${escapeReportHtml(report.sourceUrl)}">${escapeReportHtml(report.sourceUrl)}</a></p>${sections}</main></body></html>`;
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${report.playerName.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase() || 'personality'}-${report.personalityType.toLowerCase()}-dossier.html`;
    link.click();
    URL.revokeObjectURL(url);
    setDossierStatus('Report downloaded as an HTML file.');
  };

  // Restart
  const handleRestart = () => {
    soundEngine.playPop();
    setAnswers([]);
    setCurrentIndex(0);
    setVerificationResult(null);
    setShowResults(false);
    onUpdateState((prev) => ({
      ...prev,
      level1Completed: false,
      level1LikertAnswers: [],
      level1VerificationResult: null,
      personality: {
        scores: { E: 0, I: 0, N: 0, S: 0, T: 0, F: 0, J: 0, P: 0 },
        resolvedType: '',
        answers: {}
      }
    }));
  };

  // Keyboard shortcuts for Likert
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (showResults || showVerificationInput) return;
      const idx = LIKERT_LEVELS.length; // 7 levels
      const keyNum = parseInt(e.key);
      if (!isNaN(keyNum) && keyNum >= 1 && keyNum <= 7) {
        // Map 1-7 to agree-disagree
        const scoreMap = [-3, -2, -1, 0, 1, 2, 3];
        handleAnswer(scoreMap[keyNum - 1]);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [currentIndex, answers, showResults]);

  // ==========================================
  // RENDER: RESULTS VIEW
  // ==========================================
  if (showResults && verificationResult) {
    const localType = determineMBTIType(verificationResult.local);
    const officialType = verificationResult.official ? determineMBTIType(verificationResult.official) : null;
    // When the assessment has been officially verified, use that result as the
    // canonical display type. The local score remains available in the matrix.
    const displayType = officialType || localType;

    return (
      <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-4 space-y-4">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1E293B] border border-slate-800 px-4 py-2.5 rounded-xl shadow-lg">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                soundEngine.playPop();
                onBackToModeSelect();
              }}
              className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-slate-300 hover:text-white bg-[#111827] px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Mode Select</span>
            </button>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111827] border border-indigo-500/40 text-indigo-300 text-xs font-mono font-bold uppercase">
              <Crosshair className="w-3.5 h-3.5 text-indigo-400" />
              <span>Level 1: Official MBTI Verification</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleRestart}
              className="p-1.5 rounded-lg bg-[#111827] text-slate-400 hover:text-white border border-slate-700 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Results Card */}
        <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-6 sm:p-10 shadow-2xl space-y-8 animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#111827] border border-emerald-500/40 text-emerald-400 text-xs font-mono uppercase font-bold">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>Official Assessment Complete</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tight font-mono">
                {displayType.code}
              </h2>
              <p className="text-indigo-300 font-mono text-xs italic">
                "{displayType.role}"
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {!verificationResult.isVerified && (
                <button
                  onClick={() => setShowVerificationInput(true)}
                  className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-amber-500/10 border border-amber-500/40 text-amber-300 hover:bg-amber-500/20 transition-all flex items-center gap-1.5 uppercase"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Verify with 16personalities.com</span>
                </button>
              )}
              <button
                onClick={handleOpenDossier}
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5 uppercase"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Open Personality Dossier</span>
              </button>
              <button
                onClick={handleReopenSavedDossier}
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-[#111827] border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/10 transition-all flex items-center gap-1.5 uppercase"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Reopen Saved Report</span>
              </button>
              <button
                onClick={() => handleDownloadDossier()}
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-[#111827] border border-indigo-500/40 text-indigo-300 hover:bg-indigo-500/10 transition-all flex items-center gap-1.5 uppercase"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Report</span>
              </button>
              <button
                onClick={() => {
                  soundEngine.playPop();
                  if (onBeforeContinueToLevel3) {
                    onBeforeContinueToLevel3();
                    return;
                  }
                  onSelectLevel('LEVEL3_IKIGAI');
                }}
                className="px-5 py-2 rounded-xl text-xs font-mono font-bold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 transition-all flex items-center gap-1.5 uppercase"
              >
                <span>Continue to Level 3: Ikigai Matrix</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {dossierStatus && (
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-3 font-mono text-xs text-emerald-200">
              {dossierStatus}
            </div>
          )}

          {/* 5D Trait Stability & Polarity Matrix (ETH Zurich MiT) */}
          <TraitStabilityGauge
            scores={verificationResult.local}
            resolvedType={displayType.code}
          />

          {/* Interactive 3-Style Cognitive Priming (MBTI-in-Thoughts) */}
          <CognitivePrimingCard
            resolvedType={displayType.code}
            allowSwitching={true}
          />

          {/* Verification Status */}
          {verificationResult.isVerified && verificationResult.official && (
            <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
                <Check className="w-4 h-4" />
                <span>Cross-Verified with 16personalities.com</span>
              </div>
              <p className="text-sm text-slate-200 font-mono">
                Local: <span className="text-amber-300 font-bold">{localType.code}</span> |
                Official: <span className="text-amber-300 font-bold">{officialType?.code}</span> |
                Confidence: <span className="text-emerald-400 font-bold">{Math.round(verificationResult.confidence || 0)}%</span>
              </p>
              {Math.round(verificationResult.confidence || 0) >= 80 && (
                <p className="text-xs text-emerald-300 font-mono">✓ High agreement — your local assessment matches the official test.</p>
              )}
            </div>
          )}

          {/* Verification Input */}
          {showVerificationInput && (
            <div className="p-4 rounded-xl bg-[#111827] border border-amber-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  <ExternalLink className="w-4 h-4" />
                  Verify Your 16personalities.com Result
                </span>
                <button onClick={() => setShowVerificationInput(false)} className="text-slate-400 hover:text-white">
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400 uppercase">Your Type (e.g., INTJ-A, ENFP-T)</label>
                  <input
                    type="text"
                    value={officialTypeInput}
                    onChange={(e) => handleOfficialTypeChange(e.target.value)}
                    placeholder="INTJ-A"
                    className="w-full bg-[#1E293B] border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {(['energy', 'mind', 'nature', 'tactics', 'identity'] as const).map((dim) => (
                    <div key={dim}>
                      <label className="text-[10px] font-mono text-slate-400 uppercase">{dim.slice(0, 3)}</label>
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={officialScoresInput[dim]}
                        onChange={(e) => setOfficialScoresInput((prev) => ({ ...prev, [dim]: parseInt(e.target.value) || 50 }))}
                        className="w-full bg-[#1E293B] border border-slate-700 rounded px-2 py-1 text-xs text-white font-mono text-center"
                      />
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
                  <ExternalLink className="w-3 h-3" />
                  <a
                    href="https://www.16personalities.com/free-personality-test"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-400 hover:underline"
                  >
                    Take the official test →
                  </a>
                </div>

                <button
                  onClick={handleSubmitOfficial}
                  disabled={isVerifying}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-black uppercase text-sm shadow-xl transition-all flex items-center justify-center gap-2"
                >
                  {isVerifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                  <span>Cross-Verify Results</span>
                </button>
              </div>
            </div>
          )}
        </div>

        <PersonalityDossierModal
          dossier={isDossierOpen ? personalityDossier : null}
          careersAiStatus={careersAiStatus}
          careersAiError={careersAiError}
          onSave={() => saveDossier()}
          onDownload={() => handleDownloadDossier()}
          onClose={() => setIsDossierOpen(false)}
        />
      </div>
    );
  }

  // ==========================================
  // RENDER: QUESTION FLOW
  // ==========================================
  return (
    <div className="w-full max-w-3xl mx-auto px-2 sm:px-4 py-4 space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#1E293B] border border-slate-800 px-4 py-2.5 rounded-xl shadow-lg">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundEngine.playPop();
              onBackToModeSelect();
            }}
            className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-slate-300 hover:text-white bg-[#111827] px-3 py-1.5 rounded-lg border border-slate-700 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Mode Select</span>
          </button>
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111827] border border-indigo-500/40 text-indigo-300 text-xs font-mono font-bold uppercase">
            <Crosshair className="w-3.5 h-3.5 text-indigo-400" />
            <span>Official MBTI Assessment ({currentIndex + 1}/{totalQuestions})</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleRestart}
            className="p-1.5 rounded-lg bg-[#111827] text-slate-400 hover:text-white border border-slate-700 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-[#1E293B] border border-slate-800 rounded-xl p-4">
        <div className="flex justify-between text-xs font-mono text-slate-400 mb-2">
          <span>Progress</span>
          <span className="text-amber-400 font-bold">{progressPercent}%</span>
        </div>
        <div className="w-full h-2 bg-[#111827] rounded-full overflow-hidden">
          <div className="h-full bg-amber-500 transition-all duration-300" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      {/* Question Card */}
      {currentQuestion && (
        <div className="bg-[#1E293B] border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6 animate-fadeIn">
          <div className="space-y-1">
            <div className="text-[10px] font-mono font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>Question {currentIndex + 1} of {totalQuestions}</span>
              <span className="text-slate-600">•</span>
              <span className="text-amber-400">{currentQuestion.axis} Axis</span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-white font-mono leading-relaxed">
              {currentQuestion.text}
            </h2>
          </div>

          {/* Likert Scale */}
          <div className="space-y-2">
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider text-center">
              Select your level of agreement
            </div>
            <div className="grid grid-cols-1 gap-2">
              {LIKERT_LEVELS.map((level, idx) => {
                const score = LIKERT_TO_SCORE[level];
                const isSelected = answers[currentIndex] === score;
                const isAgree = score < 0;
                const isNeutral = score === 0;
                return (
                  <button
                    key={level}
                    onClick={() => handleAnswer(score)}
                    className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between group ${
                      isSelected
                        ? 'bg-[#111827] border-amber-500 shadow-md shadow-amber-500/10'
                        : 'bg-[#111827]/60 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    <span className="text-sm font-mono text-white group-hover:text-amber-300 transition-colors">
                      {level.charAt(0).toUpperCase() + level.slice(1)}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-mono font-bold uppercase ${
                        isAgree ? 'text-emerald-400' : isNeutral ? 'text-slate-500' : 'text-rose-400'
                      }`}>
                        {score < 0 ? 'Agree' : score === 0 ? 'Neutral' : 'Disagree'}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 px-1.5 py-0.5 rounded bg-[#1E293B] border border-slate-800">
                        {idx + 1}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between pt-2">
            <button
              onClick={() => {
                if (currentIndex > 0) {
                  soundEngine.playPop();
                  setCurrentIndex(currentIndex - 1);
                }
              }}
              disabled={currentIndex === 0}
              className="px-3 py-2 rounded-lg bg-[#111827] border border-slate-700 text-slate-300 hover:text-white disabled:opacity-40 disabled:pointer-events-none text-xs font-mono flex items-center gap-1 transition-colors"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Previous</span>
            </button>

            <div className="text-[10px] font-mono text-slate-500">
              Keys [1-7] for quick select
            </div>

            {currentIndex < totalQuestions - 1 ? (
              <button
                onClick={() => {
                  if (answers[currentIndex] !== undefined) {
                    soundEngine.playPop();
                    setCurrentIndex(currentIndex + 1);
                  }
                }}
                disabled={answers[currentIndex] === undefined}
                className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold uppercase flex items-center gap-1 transition-all disabled:opacity-50"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                onClick={() => handleComputeLocal(answers)}
                disabled={!isFinished}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-mono font-black uppercase flex items-center gap-1 transition-all disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Reveal Type</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// Score bar component
function ScoreBar({ label, left, right, leftPct, rightPct }: {
  label: string;
  left: string;
  right: string;
  leftPct: number;
  rightPct: number;
}) {
  return (
    <div className="bg-[#111827] border border-slate-800 p-4 rounded-xl space-y-2">
      <div className="flex justify-between text-xs font-bold">
        <span className={leftPct >= rightPct ? 'text-indigo-400' : 'text-slate-500'}>{left} ({leftPct}%)</span>
        <span className={rightPct > leftPct ? 'text-indigo-400' : 'text-slate-500'}>{right} ({rightPct}%)</span>
      </div>
      <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden flex">
        <div className="h-full bg-indigo-500" style={{ width: `${leftPct}%` }} />
        <div className="h-full bg-indigo-300" style={{ width: `${rightPct}%` }} />
      </div>
      <p className="text-[11px] text-slate-400">{label}</p>
    </div>
  );
}
