import React, { useState } from 'react';
import { UserGameState, PivotCareer, GameLevel } from '../../types';
import { calculateIkigaiSynergies } from '../../services/scorer';
import { soundEngine } from '../../services/audio';
import {
  Sparkles,
  Flame,
  Briefcase,
  Target,
  Sun,
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Compass,
  DollarSign
} from 'lucide-react';

interface IkigAiProps {
  state: UserGameState;
  onSelectLevel: (lvl: GameLevel) => void;
}

export const IkigAiCareerRecommendations: React.FC<IkigAiProps> = ({
  state,
  onSelectLevel
}) => {
  const [selectedCareerModal, setSelectedCareerModal] = useState<PivotCareer | null>(null);

  // Compute live 4-pillar overlap synergies & recommendations (ZackBradshaw/ikigAI logic)
  const report = calculateIkigaiSynergies(state);

  const { passion, profession, vocation, mission, overallIkigaiScore, recommendedCareers, dealbreakersTriggered } = report;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner: ikigAI Overlap Engine Overview */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-950/60 via-slate-900 to-[#1E293B] border border-indigo-500/40 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-600/20 border border-indigo-500/40 flex items-center justify-center text-indigo-400 shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-white uppercase font-sans">
                ikigAI 4-Pillar Overlap Recommendation Engine
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
                Dynamic Synergy
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Automated career path generation powered by mathematical overlaps between Love, Mastery, Monetization, and Global Need.
            </p>
          </div>
        </div>

        {/* Global Alignment Gauge */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-[#111827] border border-slate-800 shrink-0">
          <div>
            <span className="text-[9px] font-mono text-slate-400 uppercase block">Ikigai Alignment</span>
            <span className="text-lg font-mono font-bold text-indigo-400">{overallIkigaiScore}%</span>
          </div>
          <div className="w-10 h-10 rounded-full border-2 border-indigo-500/40 flex items-center justify-center text-xs font-mono font-bold text-white bg-indigo-500/10">
            {recommendedCareers.length} Paths
          </div>
        </div>
      </div>

      {/* SECTION 1: 4 Quadrant Overlap Synergy Badges (ikigAI Intersections) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Passion Synergy */}
        <div className="p-4 rounded-xl bg-[#111827] border border-amber-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-amber-400">
              <Flame className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase">Passion (Love ∩ Skill)</span>
            </div>
            <span className="text-xs font-mono font-bold text-amber-400">{passion.synergyScore}%</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">{passion.psychologicalState}</p>
          {passion.overlappingTags.length > 0 ? (
            <div className="flex flex-wrap gap-1 pt-1">
              {passion.overlappingTags.slice(0, 3).map((t, idx) => (
                <span key={idx} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/20">
                  {t}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[10px] font-mono text-slate-600 italic">No direct token overlap yet</span>
          )}
        </div>

        {/* Profession Synergy */}
        <div className="p-4 rounded-xl bg-[#111827] border border-emerald-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-400">
              <Briefcase className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase">Profession (Skill ∩ Market)</span>
            </div>
            <span className="text-xs font-mono font-bold text-emerald-400">{profession.synergyScore}%</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">{profession.psychologicalState}</p>
          {profession.overlappingTags.length > 0 ? (
            <div className="flex flex-wrap gap-1 pt-1">
              {profession.overlappingTags.slice(0, 3).map((t, idx) => (
                <span key={idx} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                  {t}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[10px] font-mono text-slate-600 italic">No direct token overlap yet</span>
          )}
        </div>

        {/* Vocation Synergy */}
        <div className="p-4 rounded-xl bg-[#111827] border border-cyan-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-cyan-400">
              <Target className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase">Vocation (Market ∩ Need)</span>
            </div>
            <span className="text-xs font-mono font-bold text-cyan-400">{vocation.synergyScore}%</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">{vocation.psychologicalState}</p>
          {vocation.overlappingTags.length > 0 ? (
            <div className="flex flex-wrap gap-1 pt-1">
              {vocation.overlappingTags.slice(0, 3).map((t, idx) => (
                <span key={idx} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                  {t}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[10px] font-mono text-slate-600 italic">No direct token overlap yet</span>
          )}
        </div>

        {/* Mission Synergy */}
        <div className="p-4 rounded-xl bg-[#111827] border border-rose-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-rose-400">
              <Sun className="w-4 h-4" />
              <span className="text-xs font-mono font-bold uppercase">Mission (Love ∩ Need)</span>
            </div>
            <span className="text-xs font-mono font-bold text-rose-400">{mission.synergyScore}%</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">{mission.psychologicalState}</p>
          {mission.overlappingTags.length > 0 ? (
            <div className="flex flex-wrap gap-1 pt-1">
              {mission.overlappingTags.slice(0, 3).map((t, idx) => (
                <span key={idx} className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20">
                  {t}
                </span>
              ))}
            </div>
          ) : (
            <span className="text-[10px] font-mono text-slate-600 italic">No direct token overlap yet</span>
          )}
        </div>
      </div>

      {/* SECTION 2: Automated Career Path Recommendations */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-mono font-bold uppercase text-white tracking-wider">
              Emergent Career Paths from Your Overlapping Vectors
            </h4>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Click any career to inspect transition roadmap
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recommendedCareers.map((career) => {
            const hasDealbreakerClash = dealbreakersTriggered.some((d) =>
              career.requiredTags.concat(career.passionTags).some((t) => t.toLowerCase().includes(d.toLowerCase()))
            );

            return (
              <div
                key={career.id}
                onClick={() => {
                  soundEngine.playPop();
                  setSelectedCareerModal(career);
                }}
                className="p-5 rounded-2xl bg-[#1E293B] border border-slate-800 hover:border-indigo-500/60 transition-all duration-200 cursor-pointer flex flex-col justify-between gap-4 shadow-lg hover:shadow-indigo-500/10 group"
              >
                <div>
                  {/* Card Header: Category & Match Score */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-400 uppercase">
                      {career.category || 'Career Vector'}
                    </span>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                      {career.matchScore}% Match
                    </span>
                  </div>

                  <h5 className="text-base font-bold text-white group-hover:text-indigo-300 transition-colors font-sans">
                    {career.title}
                  </h5>

                  <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                    {career.whyFits}
                  </p>

                  {/* Overlap Rationale */}
                  <div className="mt-3 p-2.5 rounded-lg bg-[#111827] border border-slate-800 text-[11px] font-mono text-slate-300 space-y-1">
                    <div className="text-[9px] font-bold text-indigo-400 uppercase">Ikigai Synergy Catalyst:</div>
                    <div className="line-clamp-2 text-slate-400">{career.overlapReason}</div>
                  </div>
                </div>

                <div>
                  {/* Salary & Dealbreaker alert */}
                  <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs font-mono">
                    <div className="flex items-center gap-1 text-slate-300 font-bold">
                      <DollarSign className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{career.salaryRange}</span>
                    </div>

                    {hasDealbreakerClash ? (
                      <span className="flex items-center gap-1 text-[10px] text-red-400 font-bold">
                        <AlertTriangle className="w-3 h-3" />
                        <span>Dealbreaker Clash</span>
                      </span>
                    ) : (
                      <span className="text-indigo-400 text-xs font-bold group-hover:translate-x-0.5 transition-transform">
                        Explore Roadmap →
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Career Details Modal */}
      {selectedCareerModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="relative w-full max-w-xl bg-[#1E293B] border border-indigo-500/40 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl overflow-y-auto max-h-[90vh]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-mono font-bold uppercase text-indigo-400 block mb-1">
                  {selectedCareerModal.category}
                </span>
                <h3 className="text-xl font-bold text-white font-sans">{selectedCareerModal.title}</h3>
                <span className="text-xs font-mono text-cyan-400 font-bold block mt-1">
                  Estimated Compensation: {selectedCareerModal.salaryRange}
                </span>
              </div>
              <button
                onClick={() => setSelectedCareerModal(null)}
                className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white text-xs font-mono"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-mono font-bold text-slate-300 uppercase">Why This Fits Your Ikigai</span>
              <p className="text-xs text-slate-400 leading-relaxed bg-[#111827] p-3.5 rounded-xl border border-slate-800">
                {selectedCareerModal.whyFits}
              </p>
            </div>

            <div className="space-y-3">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase">
                3-Step Transition Roadmap
              </span>
              <div className="space-y-2">
                {selectedCareerModal.roadmap?.map((step, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-[#111827] border border-slate-800">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                      {idx + 1}
                    </span>
                    <p className="text-xs text-slate-300">{step}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button
                onClick={() => setSelectedCareerModal(null)}
                className="px-4 py-2 rounded-xl text-xs font-mono text-slate-400 hover:text-white"
              >
                Back to List
              </button>
              <button
                onClick={() => {
                  soundEngine.playPop();
                  setSelectedCareerModal(null);
                  onSelectLevel('LEVEL3_SYNTHESIS');
                }}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-mono font-bold text-xs uppercase flex items-center gap-1.5 shadow-lg shadow-amber-500/20"
              >
                <span>Launch Full Synthesis</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
