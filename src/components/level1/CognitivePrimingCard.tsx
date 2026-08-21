// ==========================================
// COGNITIVE PRIMING CARD (MBTI-in-Thoughts)
// Shows the resolved type's cognitive priming profile.
// Rendered by both Level 1 paths (Story + Verification) so they
// visibly converge on the same MBTI-in-Thoughts framing.
// ==========================================

import React from 'react';
import { Brain, Sparkles } from 'lucide-react';
import { getPrimingProfile, PrimingStyle } from '../../data/mbtiPrimingProfiles';

interface CognitivePrimingCardProps {
  resolvedType: string;
  style?: PrimingStyle;
}

export const CognitivePrimingCard: React.FC<CognitivePrimingCardProps> = ({
  resolvedType,
  style
}) => {
  if (!resolvedType) return null;

  const primingStyle: PrimingStyle = style ?? 'implicit';
  const profile = getPrimingProfile(resolvedType, primingStyle);
  const accent =
    primingStyle === 'explicit'
      ? 'border-amber-500/40 text-amber-300'
      : primingStyle === 'minimal'
      ? 'border-slate-700 text-slate-300'
      : 'border-indigo-500/40 text-indigo-300';

  return (
    <div className={`p-4 rounded-xl bg-[#111827] border ${accent} space-y-3`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider">
          <Brain className="w-4 h-4" />
          <span>Cognitive Priming · MBTI-in-Thoughts</span>
        </div>
        <span className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#1E293B] border ${accent}`}>
          {profile.type} — {profile.role}
        </span>
      </div>

      <p className="text-sm text-slate-200 font-mono leading-relaxed">
        {profile[primingStyle]}
      </p>

      <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
        <Sparkles className="w-3 h-3" />
        <span>This priming shapes how your AI Career Coach thinks alongside you.</span>
      </div>
    </div>
  );
};

export default CognitivePrimingCard;
