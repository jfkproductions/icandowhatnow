// ==========================================
// COGNITIVE PRIMING CARD (MBTI-in-Thoughts)
// Shows the resolved type's cognitive priming profile.
// Features an interactive 3-Style Switcher (Implicit / Explicit / Minimal)
// Rendered by Level 1 paths (Story + Verification)
// ==========================================

import React, { useState } from 'react';
import { Brain, Sparkles, Layers, Sliders } from 'lucide-react';
import { getPrimingProfile, PrimingStyle } from '../../data/mbtiPrimingProfiles';

interface CognitivePrimingCardProps {
  resolvedType: string;
  style?: PrimingStyle;
  onStyleChange?: (newStyle: PrimingStyle) => void;
  allowSwitching?: boolean;
}

export const CognitivePrimingCard: React.FC<CognitivePrimingCardProps> = ({
  resolvedType,
  style = 'implicit',
  onStyleChange,
  allowSwitching = true
}) => {
  const [activeStyle, setActiveStyle] = useState<PrimingStyle>(style);

  if (!resolvedType) return null;

  const currentStyle = activeStyle;
  const profile = getPrimingProfile(resolvedType, currentStyle);

  const handleSelectStyle = (newStyle: PrimingStyle) => {
    setActiveStyle(newStyle);
    if (onStyleChange) {
      onStyleChange(newStyle);
    }
  };

  const accent =
    currentStyle === 'explicit'
      ? 'border-amber-500/40 text-amber-300'
      : currentStyle === 'minimal'
      ? 'border-slate-700 text-slate-300'
      : 'border-indigo-500/40 text-indigo-300';

  return (
    <div className={`p-4 sm:p-5 rounded-xl bg-[#111827] border ${accent} space-y-4 shadow-xl transition-all`}>
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-slate-200">
          <Brain className="w-4 h-4 text-indigo-400" />
          <span>Cognitive Priming · ETH Zurich MiT</span>
        </div>
        <span className={`text-[11px] font-mono font-bold px-2.5 py-1 rounded bg-[#1E293B] border ${accent}`}>
          {profile.type} — {profile.role}
        </span>
      </div>

      {/* 3-Style Priming Switcher */}
      {allowSwitching && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <span className="flex items-center gap-1">
              <Sliders className="w-3 h-3 text-indigo-400" />
              <span>Priming Style Condition:</span>
            </span>
            <span className="text-[10px] text-slate-500">
              {currentStyle === 'implicit' ? 'Rich Behavioral (No MBTI)' : currentStyle === 'explicit' ? 'Direct MBTI Roleplay' : 'Minimal Archetype Tag'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 bg-[#1E293B] p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => handleSelectStyle('implicit')}
              className={`py-1.5 px-2 rounded text-[11px] font-mono font-bold transition-all text-center ${
                currentStyle === 'implicit'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              1. Implicit
            </button>
            <button
              onClick={() => handleSelectStyle('explicit')}
              className={`py-1.5 px-2 rounded text-[11px] font-mono font-bold transition-all text-center ${
                currentStyle === 'explicit'
                  ? 'bg-amber-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              2. Explicit
            </button>
            <button
              onClick={() => handleSelectStyle('minimal')}
              className={`py-1.5 px-2 rounded text-[11px] font-mono font-bold transition-all text-center ${
                currentStyle === 'minimal'
                  ? 'bg-slate-700 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              3. Minimal
            </button>
          </div>
        </div>
      )}

      {/* Priming Content Body */}
      <div className="p-3.5 rounded-lg bg-[#1E293B]/80 border border-slate-800">
        <p className="text-xs sm:text-sm text-slate-200 font-mono leading-relaxed">
          {profile[currentStyle]}
        </p>
      </div>

      <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500">
        <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
        <span>This conditioning frames how your AI Coach and Multi-Agent Council reason alongside you.</span>
      </div>
    </div>
  );
};

export default CognitivePrimingCard;
