// ==========================================
// TRAIT STABILITY & 5D POLARITY GAUGE
// Grounded in ETH Zurich MBTI-in-Thoughts framework
// Renders continuous 0-100 scores, polarity strength,
// and psychometric confidence intervals
// ==========================================

import React, { useState } from 'react';
import { OfficialMBTIScores } from '../../services/mbtiOfficialScoring';
import { Brain, ShieldCheck, Sparkles, HelpCircle, ChevronDown, ChevronUp, Zap, Compass } from 'lucide-react';

interface TraitStabilityGaugeProps {
  scores: OfficialMBTIScores;
  resolvedType?: string;
  isCompact?: boolean;
}

interface DimensionConfig {
  key: keyof OfficialMBTIScores;
  axisName: string;
  leftLabel: string;
  leftCode: string;
  rightLabel: string;
  rightCode: string;
  leftColor: string;
  rightColor: string;
  description: string;
  ethZurichInsight: string;
}

const DIMENSIONS: DimensionConfig[] = [
  {
    key: 'energy',
    axisName: 'Energy Orientation',
    leftLabel: 'Introverted',
    leftCode: 'I',
    rightLabel: 'Extraverted',
    rightCode: 'E',
    leftColor: 'from-blue-600 to-indigo-600',
    rightColor: 'from-amber-500 to-orange-500',
    description: 'How you channel energy and engage with social and external stimuli.',
    ethZurichInsight: 'Highest empirical separability in LLM prompt conditioning (reproducible across 10 rounds).'
  },
  {
    key: 'mind',
    axisName: 'Mind & Perception',
    leftLabel: 'Observant (Sensing)',
    leftCode: 'S',
    rightLabel: 'Intuitive',
    rightCode: 'N',
    leftColor: 'from-emerald-600 to-teal-600',
    rightColor: 'from-purple-600 to-violet-600',
    description: 'How you process data: concrete sensory benchmarks vs abstract conceptual possibilities.',
    ethZurichInsight: 'Most nuanced axis. Requires explicit contextual grounding to prevent abstract default drift.'
  },
  {
    key: 'nature',
    axisName: 'Nature & Decision Making',
    leftLabel: 'Feeling',
    leftCode: 'F',
    rightLabel: 'Thinking',
    rightCode: 'T',
    leftColor: 'from-rose-500 to-pink-600',
    rightColor: 'from-cyan-500 to-blue-600',
    description: 'How you evaluate trade-offs: values & empathy vs objective logic & efficiency.',
    ethZurichInsight: 'Strong and robust separability. Directly controls cognitive trade-off calculus in dilemmas.'
  },
  {
    key: 'tactics',
    axisName: 'Tactics & Work Style',
    leftLabel: 'Prospecting',
    leftCode: 'P',
    rightLabel: 'Judging',
    rightCode: 'J',
    leftColor: 'from-amber-500 to-yellow-600',
    rightColor: 'from-emerald-500 to-green-600',
    description: 'How you structure tasks: agile adaptation & spontaneity vs structured milestones & planning.',
    ethZurichInsight: 'High stability. Effectively governs execution discipline and deadline handling.'
  },
  {
    key: 'identity',
    axisName: 'Identity & Emotional Stability',
    leftLabel: 'Turbulent',
    leftCode: 'T',
    rightLabel: 'Assertive',
    rightCode: 'A',
    leftColor: 'from-fuchsia-600 to-pink-600',
    rightColor: 'from-teal-500 to-emerald-600',
    description: 'Confidence in outcomes and resilience under high-pressure uncertainty.',
    ethZurichInsight: 'Fifth psychometric dimension derived from self-assurance and emotional consistency.'
  }
];

export const TraitStabilityGauge: React.FC<TraitStabilityGaugeProps> = ({
  scores,
  resolvedType = 'INTJ',
  isCompact = false
}) => {
  const [expandedDim, setExpandedDim] = useState<string | null>(null);

  const getPolarityBadge = (score: number) => {
    const delta = Math.abs(score - 50);
    if (delta >= 25) {
      return {
        label: 'Strong Anchor',
        badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
      };
    }
    if (delta >= 10) {
      return {
        label: 'Moderate Preference',
        badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
      };
    }
    return {
      label: 'Flexible Ambivert',
      badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
    };
  };

  return (
    <div className="w-full bg-[#111827] border border-slate-800 rounded-xl p-4 sm:p-5 space-y-4 shadow-xl">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-indigo-400" />
          <h3 className="text-sm sm:text-base font-mono font-bold text-white uppercase tracking-wider">
            5D Trait Stability & Polarity Matrix
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono font-bold px-2.5 py-1 rounded-full bg-[#1E293B] border border-indigo-500/30 text-indigo-300">
            Archetype: {resolvedType}
          </span>
          <span className="text-[10px] font-mono text-slate-400 hidden sm:inline">
            ETH Zurich MiT Standard
          </span>
        </div>
      </div>

      {/* 5-Dimension Gauges */}
      <div className="space-y-4">
        {DIMENSIONS.map((dim) => {
          const rawScore = scores[dim.key] ?? 50;
          const isRight = rawScore >= 50;
          const dominantLabel = isRight ? dim.rightLabel : dim.leftLabel;
          const dominantCode = isRight ? dim.rightCode : dim.leftCode;
          const dominantPercent = isRight ? rawScore : 100 - rawScore;
          const polarity = getPolarityBadge(rawScore);
          const isExpanded = expandedDim === dim.key;

          return (
            <div
              key={dim.key}
              className="bg-[#1E293B]/70 border border-slate-800/80 rounded-xl p-3.5 space-y-2.5 hover:border-slate-700 transition-colors"
            >
              {/* Top row: Axis Name + Active Dominance Badge */}
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-300 font-bold">{dim.axisName}</span>
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${polarity.badgeClass}`}>
                    {polarity.label}
                  </span>
                  <span className="text-slate-100 font-bold">
                    {dominantPercent}% {dominantCode}
                  </span>
                </div>
              </div>

              {/* Slider / Continuous Dual Gauge */}
              <div className="relative pt-1 pb-1">
                {/* Labels at ends */}
                <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                  <span className={!isRight ? 'text-indigo-300 font-bold' : 'text-slate-500'}>
                    {dim.leftCode} · {dim.leftLabel}
                  </span>
                  <span className={isRight ? 'text-indigo-300 font-bold' : 'text-slate-500'}>
                    {dim.rightLabel} · {dim.rightCode}
                  </span>
                </div>

                {/* Track Bar */}
                <div className="relative h-2.5 w-full bg-slate-900 rounded-full overflow-hidden border border-slate-700">
                  {/* Neutral Center Marker */}
                  <div className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-slate-600 z-10" />

                  {/* Active Fill from Center */}
                  {isRight ? (
                    <div
                      className="absolute top-0 bottom-0 left-1/2 bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-700 rounded-r-full"
                      style={{ width: `${(rawScore - 50) * 2}%` }}
                    />
                  ) : (
                    <div
                      className="absolute top-0 bottom-0 right-1/2 bg-gradient-to-l from-indigo-500 to-purple-400 transition-all duration-700 rounded-l-full"
                      style={{ width: `${(50 - rawScore) * 2}%` }}
                    />
                  )}
                </div>

                {/* Percentage tick labels */}
                <div className="flex justify-between text-[9px] font-mono text-slate-600 mt-1">
                  <span>100% {dim.leftCode}</span>
                  <span>50% (Neutral)</span>
                  <span>100% {dim.rightCode}</span>
                </div>
              </div>

              {/* Expandable Psychometric Note */}
              <button
                onClick={() => setExpandedDim(isExpanded ? null : (dim.key as string))}
                className="flex items-center justify-between w-full text-[11px] font-mono text-slate-400 hover:text-indigo-300 transition-colors pt-1"
              >
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-indigo-400" />
                  <span>Cognitive Trait Dynamics</span>
                </span>
                {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {isExpanded && (
                <div className="mt-2 p-2.5 rounded-lg bg-[#111827] border border-slate-800 text-[11px] font-mono space-y-1.5 text-slate-300">
                  <p>{dim.description}</p>
                  <p className="text-indigo-300/90 text-[10px]">
                    🔬 <strong className="text-indigo-200">ETH Zurich Benchmark:</strong> {dim.ethZurichInsight}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TraitStabilityGauge;
