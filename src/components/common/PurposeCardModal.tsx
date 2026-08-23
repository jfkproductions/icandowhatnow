import React, { useRef, useState } from 'react';
import { UserGameState } from '../../types';
import { resolvePersonalityType, calculateTopCareers } from '../../services/scorer';
import { soundEngine } from '../../services/audio';
import { useTextToSpeech } from '../../hooks/useTextToSpeech';
import { AudioDownloader } from './AudioDownloader';
import { getEventLog } from '../../services/eventRecorder';
import {
  X,
  Download,
  Copy,
  Check,
  Award,
  Sparkles,
  Compass,
  Heart,
  Globe,
  Briefcase,
  Volume2,
  VolumeX
} from 'lucide-react';

interface PurposeCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: UserGameState;
}

export const PurposeCardModal: React.FC<PurposeCardModalProps> = ({
  isOpen,
  onClose,
  state
}) => {
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const { code: resolvedMbti, info: personalityInfo } = resolvePersonalityType(
    state.personality.scores
  );
  const topCareers = calculateTopCareers(state);

  const shareText = `🌟 My Ikigai Quest & Career Pivot Report 🌟

🧠 Cognitive Archetype: ${resolvedMbti} - ${personalityInfo.title}
✨ Superpower: ${personalityInfo.coreSuperpower}

🎯 My 4-Pillar Ikigai Core:
- What I Love: ${(state.ikigai.loveTags || []).slice(0, 3).join(', ') || 'Exploring'}
- What I'm Good At: ${(state.ikigai.goodAtTags || []).slice(0, 3).join(', ') || 'Building'}
- What Pays: ${(state.ikigai.paysTags || []).slice(0, 3).join(', ') || 'High Impact'}
- What World Needs: ${(state.ikigai.worldNeedsTags || []).slice(0, 3).join(', ') || 'Positive Change'}

⛔ Anti-Ikigai Dealbreakers (What I Avoid):
${(state.ikigai.hateAvoidTags || []).slice(0, 3).map((t) => `• Avoid: ${t}`).join('\n') || '• Toxic micromanagement & unclear goals'}

🚀 Top Matched Pivot Roles:
${topCareers.slice(0, 3).map((c, i) => `${i + 1}. ${c.title} (${c.matchScore}% match)`).join('\n')}

Discovered with Ikigai Quest Game.`;

  const { speak, stop, isSpeaking: isTtsSpeaking, isSupported: isTtsSupported } = useTextToSpeech({
    text: shareText
  });

  if (!isOpen) return null;

  const handleCopyText = async () => {
    soundEngine.playPop();
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleDownloadCanvas = () => {
    soundEngine.playVictory();
    // Render a high-res canvas programmatically
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 675;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background gradient
    const bgGradient = ctx.createLinearGradient(0, 0, 1200, 675);
    bgGradient.addColorStop(0, '#090d16');
    bgGradient.addColorStop(0.5, '#0f172a');
    bgGradient.addColorStop(1, '#020617');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, 1200, 675);

    // Decorative Borders
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, 1140, 615);

    // Header Tag
    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('IKIGAI QUEST • PURPOSE & CAREER CARD', 70, 85);

    // Title
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px sans-serif';
    ctx.fillText(`${resolvedMbti}: ${personalityInfo.title}`, 70, 145);

    // Tagline
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'italic 22px sans-serif';
    ctx.fillText(`"${personalityInfo.tagline}"`, 70, 185);

    // Pillars Section
    ctx.fillStyle = '#f43f5e';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('❤️ LOVE:', 70, 245);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '18px sans-serif';
    ctx.fillText(state.ikigai.loveTags.slice(0, 3).join(', ') || 'Exploring passions', 220, 245);

    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('⭐ GOOD AT:', 70, 290);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '18px sans-serif';
    ctx.fillText(state.ikigai.goodAtTags.slice(0, 3).join(', ') || 'Building systems', 220, 290);

    ctx.fillStyle = '#f59e0b';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('💼 PAID FOR:', 70, 335);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '18px sans-serif';
    ctx.fillText(state.ikigai.paysTags.slice(0, 3).join(', ') || 'High value market roles', 220, 335);

    ctx.fillStyle = '#6366f1';
    ctx.font = 'bold 20px sans-serif';
    ctx.fillText('🌍 WORLD NEEDS:', 70, 380);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '18px sans-serif';
    ctx.fillText(state.ikigai.worldNeedsTags.slice(0, 3).join(', ') || 'Positive societal impact', 250, 380);

    // Right Column: Top Careers
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 24px sans-serif';
    ctx.fillText('🚀 Top Matched Pivot Roles:', 680, 245);

    topCareers.slice(0, 3).forEach((c, idx) => {
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(`${idx + 1}. ${c.title}`, 680, 295 + idx * 45);

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(`(${c.matchScore}% Match)`, 1040, 295 + idx * 45);
    });

    // Footer Watermark
    ctx.fillStyle = '#64748b';
    ctx.font = '16px sans-serif';
    ctx.fillText('Synthesized with open-source MBTI + Ikigai Compass Logic', 70, 595);

    // Download trigger
    const link = document.createElement('a');
    link.download = `Ikigai-Purpose-Card-${resolvedMbti}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-[#1E293B] border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-lg bg-[#111827] text-slate-400 hover:text-white hover:bg-slate-800 transition-colors border border-slate-800"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#111827] border border-slate-700 text-amber-300 text-xs font-mono font-bold uppercase">
            <Award className="w-3.5 h-3.5" />
            <span>Official Purpose Card</span>
          </div>
          <h2 className="text-2xl font-black text-white uppercase tracking-tight">Self-Discovery Certificate</h2>
        </div>

        {/* Visual Card Preview */}
        <div
          ref={cardRef}
          className="p-6 rounded-xl bg-[#111827] border border-slate-800 space-y-5 shadow-inner"
        >
          <div className="flex items-start justify-between">
            <div>
              <div className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                Cognitive Archetype
              </div>
              <h3 className="text-2xl font-black text-white uppercase tracking-tight font-mono">
                [{resolvedMbti}] {personalityInfo.title}
              </h3>
              <p className="text-xs text-indigo-300 italic mt-0.5">
                "{personalityInfo.tagline}"
              </p>
            </div>
            <div className="w-12 h-12 rounded-xl bg-[#1E293B] border border-slate-700 flex items-center justify-center text-amber-400">
              <div className="w-5 h-5 border-2 border-amber-400 rotate-45" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-[#1E293B]/70 border border-slate-800 space-y-1">
              <div className="font-mono font-bold text-rose-400 flex items-center gap-1 uppercase">
                <Heart className="w-3.5 h-3.5" />
                <span>Love</span>
              </div>
              <p className="text-slate-300 line-clamp-2 font-mono">
                {state.ikigai.loveTags.slice(0, 3).join(', ') || 'Exploring'}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#1E293B]/70 border border-slate-800 space-y-1">
              <div className="font-mono font-bold text-emerald-400 flex items-center gap-1 uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Good At</span>
              </div>
              <p className="text-slate-300 line-clamp-2 font-mono">
                {state.ikigai.goodAtTags.slice(0, 3).join(', ') || 'Building'}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#1E293B]/70 border border-slate-800 space-y-1">
              <div className="font-mono font-bold text-amber-400 flex items-center gap-1 uppercase">
                <Briefcase className="w-3.5 h-3.5" />
                <span>Paid For</span>
              </div>
              <p className="text-slate-300 line-clamp-2 font-mono">
                {state.ikigai.paysTags.slice(0, 3).join(', ') || 'High value'}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#1E293B]/70 border border-slate-800 space-y-1">
              <div className="font-mono font-bold text-indigo-400 flex items-center gap-1 uppercase">
                <Globe className="w-3.5 h-3.5" />
                <span>World Needs</span>
              </div>
              <p className="text-slate-300 line-clamp-2 font-mono">
                {state.ikigai.worldNeedsTags.slice(0, 3).join(', ') || 'Impact'}
              </p>
            </div>
          </div>

          {/* Anti-Ikigai Repulsion Shield Section */}
          {(state.ikigai.hateAvoidTags || []).length > 0 && (
            <div className="p-3 rounded-xl bg-red-950/25 border border-red-500/30 space-y-1.5">
              <div className="text-[10px] font-mono font-bold text-red-400 uppercase flex items-center gap-1">
                <span>⛔ Protected Dealbreakers (Anti-Ikigai):</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {state.ikigai.hateAvoidTags.slice(0, 4).map((t, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-red-900/40 text-red-300 border border-red-500/30">
                    Avoid: {t}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="border-t border-slate-800 pt-3">
            <div className="text-[11px] font-mono font-bold text-slate-400 uppercase mb-1.5">
              Top Matched Pivot Careers:
            </div>
            <div className="flex flex-wrap gap-2">
              {topCareers.slice(0, 3).map((c) => (
                <span
                  key={c.id}
                  className="px-2.5 py-1 rounded text-xs font-mono bg-[#1E293B] text-indigo-200 border border-indigo-500/30"
                >
                  {c.title} ({c.matchScore}%)
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-2">
          {/* Listen (Live Speech) */}
          {isTtsSupported && (
            <button
              onClick={() => { isTtsSpeaking ? stop() : speak(); soundEngine.playPop(); }}
              className={`w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-2 border ${
                isTtsSpeaking
                  ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-300'
                  : 'bg-[#111827] hover:bg-slate-800 text-slate-200 border-slate-700'
              }`}
            >
              {isTtsSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span>{isTtsSpeaking ? 'Stop' : 'Listen'}</span>
            </button>
          )}

          {/* Download MP3 */}
          <AudioDownloader text={shareText} filename="ikigai-purpose-card" />

          <button
            onClick={handleCopyText}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase bg-[#111827] hover:bg-slate-800 text-slate-200 transition-colors flex items-center justify-center gap-2 border border-slate-700"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied!' : 'Copy Summary Text'}</span>
          </button>

          <button
            onClick={handleDownloadCanvas}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-mono font-bold uppercase bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-lg shadow-amber-500/20 transition-all flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download Certificate</span>
          </button>

          <button
            onClick={() => {
              const payload = {
                exportedAt: new Date().toISOString(),
                profile: {
                  mbti: state.personality.resolvedType,
                  ikigai: state.ikigai
                },
                levels: {
                  l1Story: state.level1StoryData,
                  l2Assessment: state.level2AssessmentData,
                  l3Ikigai: state.level3IkigaiData,
                  l4Arcade: state.level4ArcadeData,
                  l5Sims: state.level5SimsData,
                  l6World: state.level6WorldData,
                  l7Reforge: state.level7ReforgeData
                },
                eventLog: getEventLog()
              };
              const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
              const link = document.createElement('a');
              link.href = URL.createObjectURL(blob);
              link.download = `journey-${Date.now()}.json`;
              link.click();
              URL.revokeObjectURL(link.href);
            }}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-mono font-bold uppercase bg-[#111827] hover:bg-slate-800 text-violet-300 border border-slate-700 transition-colors flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Export Journey JSON</span>
          </button>
        </div>
      </div>
    </div>
  );
};
