import React, { useState } from 'react';
import { UserGameState, IkigaiPillar, IkigaiQuadrant, IkigaiTag } from '../../types';
import { IKIGAI_TAGS } from '../../data/ikigaiTags';
import { soundEngine } from '../../services/audio';
import {
  Heart,
  Award,
  DollarSign,
  Globe,
  Ban,
  Search,
  Filter,
  Check,
  Plus,
  Compass,
  Sparkles,
  Layers,
  Flame,
  Briefcase,
  Target,
  Sun,
  ShieldAlert
} from 'lucide-react';

interface CompassMatrixProps {
  state: UserGameState;
  onUpdateState: (updater: (prev: UserGameState) => UserGameState) => void;
  activePillar: IkigaiPillar;
  onSelectPillar: (pillar: IkigaiPillar) => void;
}

type MatrixViewMode = 'PILLARS' | 'QUADRANTS';

export const IkigaiCompassMatrix: React.FC<CompassMatrixProps> = ({
  state,
  onUpdateState,
  activePillar,
  onSelectPillar
}) => {
  const [matrixView, setMatrixView] = useState<MatrixViewMode>('PILLARS');
  const [activeQuadrant, setActiveQuadrant] = useState<IkigaiQuadrant>('PASSION');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [customInput, setCustomInput] = useState('');

  // 4 Core Pillars + Anti-Ikigai Pillar Meta
  const PILLAR_CONFIG: Record<
    IkigaiPillar,
    { label: string; sub: string; icon: any; color: string; bgBadge: string; key: keyof UserGameState['ikigai'] }
  > = {
    LOVE: {
      label: 'What You Love',
      sub: 'Passions, flow states & energy sources',
      icon: Heart,
      color: 'text-amber-400',
      bgBadge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      key: 'loveTags'
    },
    GOOD_AT: {
      label: 'What You Are Good At',
      sub: 'Craft, superpowers, hard/soft competencies',
      icon: Award,
      color: 'text-emerald-400',
      bgBadge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      key: 'goodAtTags'
    },
    PAID_FOR: {
      label: 'What Can Be Paid For',
      sub: 'High-income roles, consulting & economic engine',
      icon: DollarSign,
      color: 'text-cyan-400',
      bgBadge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
      key: 'paysTags'
    },
    WORLD_NEEDS: {
      label: 'What The World Needs',
      sub: 'Societal equity, sustainability & mission impact',
      icon: Globe,
      color: 'text-rose-400',
      bgBadge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      key: 'worldNeedsTags'
    },
    HATE_AVOID: {
      label: 'What I Hate & Avoid',
      sub: 'Anti-Ikigai dealbreakers, toxic environments & vampires',
      icon: Ban,
      color: 'text-red-400',
      bgBadge: 'bg-red-500/20 text-red-300 border-red-500/40',
      key: 'hateAvoidTags'
    }
  };

  // Quadrant Matrix Meta (davettt/ikigai-compass structure)
  const QUADRANT_CONFIG: Record<
    IkigaiQuadrant,
    {
      title: string;
      pillars: [IkigaiPillar, IkigaiPillar] | IkigaiPillar[];
      description: string;
      icon: any;
      color: string;
      bgBadge: string;
      psychologicalInsight: string;
    }
  > = {
    PASSION: {
      title: 'Passion Quadrant',
      pillars: ['LOVE', 'GOOD_AT'],
      description: 'Intersection of What You Love + What You Are Good At',
      icon: Flame,
      color: 'text-amber-400',
      bgBadge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
      psychologicalInsight: 'Brings intense joy and immersion, but risks poverty unless commercialized.'
    },
    PROFESSION: {
      title: 'Profession Quadrant',
      pillars: ['GOOD_AT', 'PAID_FOR'],
      description: 'Intersection of What You Are Good At + What Can Be Paid For',
      icon: Briefcase,
      color: 'text-emerald-400',
      bgBadge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
      psychologicalInsight: 'Provides financial security and mastery, but risks emptiness without personal purpose.'
    },
    VOCATION: {
      title: 'Vocation Quadrant',
      pillars: ['PAID_FOR', 'WORLD_NEEDS'],
      description: 'Intersection of What Can Be Paid For + What The World Needs',
      icon: Target,
      color: 'text-cyan-400',
      bgBadge: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
      psychologicalInsight: 'Generates societal utility and steady income, but requires deep craft competence to sustain.'
    },
    MISSION: {
      title: 'Mission Quadrant',
      pillars: ['LOVE', 'WORLD_NEEDS'],
      description: 'Intersection of What You Love + What The World Needs',
      icon: Sun,
      color: 'text-rose-400',
      bgBadge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
      psychologicalInsight: 'Brings immense moral fulfillment and idealism, but risks burnout without sustainable revenue.'
    },
    IKIGAI_NEXUS: {
      title: 'Ikigai Core Nexus',
      pillars: ['LOVE', 'GOOD_AT', 'PAID_FOR', 'WORLD_NEEDS'],
      description: 'Harmonious Convergence of All 4 Realms',
      icon: Sparkles,
      color: 'text-purple-400',
      bgBadge: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
      psychologicalInsight: 'The sweet spot of full vitality, economic freedom, craft mastery, and global purpose.'
    }
  };

  // Extract all tag pools
  const loveList = state.ikigai.loveTags || [];
  const goodAtList = state.ikigai.goodAtTags || [];
  const paysList = state.ikigai.paysTags || [];
  const worldNeedsList = state.ikigai.worldNeedsTags || [];
  const hateList = state.ikigai.hateAvoidTags || [];

  // Determine tags to show depending on active mode
  let baseTags: IkigaiTag[] = [];

  if (matrixView === 'PILLARS') {
    baseTags = IKIGAI_TAGS.filter((t) => t.pillar === activePillar);
  } else {
    // Quadrant Matrix filtering
    if (activeQuadrant === 'PASSION') {
      baseTags = IKIGAI_TAGS.filter((t) => t.pillar === 'LOVE' || t.pillar === 'GOOD_AT');
    } else if (activeQuadrant === 'PROFESSION') {
      baseTags = IKIGAI_TAGS.filter((t) => t.pillar === 'GOOD_AT' || t.pillar === 'PAID_FOR');
    } else if (activeQuadrant === 'VOCATION') {
      baseTags = IKIGAI_TAGS.filter((t) => t.pillar === 'PAID_FOR' || t.pillar === 'WORLD_NEEDS');
    } else if (activeQuadrant === 'MISSION') {
      baseTags = IKIGAI_TAGS.filter((t) => t.pillar === 'LOVE' || t.pillar === 'WORLD_NEEDS');
    } else {
      baseTags = IKIGAI_TAGS.filter((t) => t.pillar !== 'HATE_AVOID');
    }
  }

  // Categories for current tag subset
  const uniqueCategories = ['ALL', ...Array.from(new Set(baseTags.map((t) => t.category)))];

  // Apply filters and search
  const filteredTags = baseTags.filter((t) => {
    const matchesCategory = categoryFilter === 'ALL' || t.category === categoryFilter;
    const matchesSearch =
      !searchQuery.trim() ||
      t.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleToggleTag = (tagLabel: string, targetPillar?: IkigaiPillar) => {
    soundEngine.playPop();
    const pillarToUse = targetPillar || activePillar;

    onUpdateState((prev) => {
      const keyMap: Record<IkigaiPillar, keyof UserGameState['ikigai']> = {
        LOVE: 'loveTags',
        GOOD_AT: 'goodAtTags',
        PAID_FOR: 'paysTags',
        WORLD_NEEDS: 'worldNeedsTags',
        HATE_AVOID: 'hateAvoidTags'
      };

      const pillarKey = keyMap[pillarToUse];
      const currentList = (prev.ikigai[pillarKey] as string[]) || [];
      const exists = currentList.includes(tagLabel);
      const nextList = exists
        ? currentList.filter((t) => t !== tagLabel)
        : [...currentList, tagLabel];

      const nextIkigai = {
        ...prev.ikigai,
        [pillarKey]: nextList
      };

      const hasMinTags =
        (nextIkigai.loveTags?.length || 0) > 0 &&
        (nextIkigai.goodAtTags?.length || 0) > 0 &&
        (nextIkigai.paysTags?.length || 0) > 0 &&
        (nextIkigai.worldNeedsTags?.length || 0) > 0;

      return {
        ...prev,
        level2Completed: hasMinTags ? true : prev.level2Completed,
        ikigai: nextIkigai
      };
    });
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const clean = customInput.trim();
    soundEngine.playPop();

    onUpdateState((prev) => {
      const keyMap: Record<IkigaiPillar, keyof UserGameState['ikigai']> = {
        LOVE: 'loveTags',
        GOOD_AT: 'goodAtTags',
        PAID_FOR: 'paysTags',
        WORLD_NEEDS: 'worldNeedsTags',
        HATE_AVOID: 'hateAvoidTags'
      };

      const pillarKey = keyMap[activePillar];
      const currentList = (prev.ikigai[pillarKey] as string[]) || [];
      const currentCustom = prev.customInputs[activePillar] || [];

      return {
        ...prev,
        ikigai: {
          ...prev.ikigai,
          [pillarKey]: [...new Set([...currentList, clean])]
        },
        customInputs: {
          ...prev.customInputs,
          [activePillar]: [...new Set([...currentCustom, clean])]
        }
      };
    });

    setCustomInput('');
  };

  return (
    <div className="space-y-6">
      {/* Matrix Mode Switcher: 5 Pillars vs 4 Quadrants Matrix */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-[#111827] border border-slate-800">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-indigo-400" />
          <div>
            <h3 className="text-sm font-mono font-bold uppercase text-white tracking-wider">
              Multi-Category Ikigai Compass Matrix
            </h3>
            <span className="text-xs text-slate-400">
              davettt/ikigai-compass taxonomy: browse by core pillars or multi-pillar quadrant intersections.
            </span>
          </div>
        </div>

        {/* View Switcher Toggle */}
        <div className="flex items-center p-1 rounded-lg bg-slate-900 border border-slate-800 self-start sm:self-auto">
          <button
            id="matrix-view-pillars"
            onClick={() => {
              soundEngine.playPop();
              setMatrixView('PILLARS');
              setCategoryFilter('ALL');
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold uppercase transition-all ${
              matrixView === 'PILLARS'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            5 Core Pillars
          </button>
          <button
            id="matrix-view-quadrants"
            onClick={() => {
              soundEngine.playPop();
              setMatrixView('QUADRANTS');
              setCategoryFilter('ALL');
            }}
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold uppercase transition-all flex items-center gap-1.5 ${
              matrixView === 'QUADRANTS'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>4 Quadrants Matrix</span>
          </button>
        </div>
      </div>

      {/* MATRIX VIEW A: 5 Core Pillars */}
      {matrixView === 'PILLARS' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {(['LOVE', 'GOOD_AT', 'PAID_FOR', 'WORLD_NEEDS', 'HATE_AVOID'] as IkigaiPillar[]).map((pillarKey, idx) => {
            const config = PILLAR_CONFIG[pillarKey];
            const Icon = config.icon;
            const count = (state.ikigai[config.key] as string[])?.length || 0;
            const isActive = activePillar === pillarKey;
            const isAnti = pillarKey === 'HATE_AVOID';

            return (
              <button
                key={pillarKey}
                id={`matrix-pillar-${pillarKey.toLowerCase()}`}
                onClick={() => {
                  soundEngine.playPop();
                  onSelectPillar(pillarKey);
                  setCategoryFilter('ALL');
                }}
                className={`relative p-3.5 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between gap-2.5 ${
                  isActive
                    ? isAnti
                      ? 'bg-red-950/40 border-red-500 ring-1 ring-red-500/40 shadow-md'
                      : 'bg-[#111827] border-indigo-500 ring-1 ring-indigo-500/40 shadow-md'
                    : 'bg-[#111827]/40 border-slate-800 hover:border-slate-700 hover:bg-[#111827]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className={`p-2 rounded-lg bg-slate-900 border border-slate-800 ${config.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${config.bgBadge}`}>
                    {count} Selected
                  </span>
                </div>
                <div>
                  <span className="text-[9px] font-mono uppercase text-slate-500 block">
                    {isAnti ? 'Perimeter' : `Pillar 0${idx + 1}`}
                  </span>
                  <span className={`text-xs sm:text-sm font-bold uppercase tracking-tight block ${isActive ? 'text-white' : 'text-slate-300'}`}>
                    {config.label}
                  </span>
                  <span className="text-[10px] text-slate-400 line-clamp-1 mt-0.5 block">
                    {config.sub}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* MATRIX VIEW B: 4 Quadrants & Center Nexus (davettt/ikigai-compass) */}
      {matrixView === 'QUADRANTS' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {(['PASSION', 'PROFESSION', 'VOCATION', 'MISSION', 'IKIGAI_NEXUS'] as IkigaiQuadrant[]).map((quadKey) => {
            const config = QUADRANT_CONFIG[quadKey];
            const Icon = config.icon;
            const isActive = activeQuadrant === quadKey;

            return (
              <button
                key={quadKey}
                id={`matrix-quad-${quadKey.toLowerCase()}`}
                onClick={() => {
                  soundEngine.playPop();
                  setActiveQuadrant(quadKey);
                  setCategoryFilter('ALL');
                }}
                className={`relative p-3.5 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between gap-2.5 ${
                  isActive
                    ? 'bg-[#111827] border-indigo-500 ring-1 ring-indigo-500/40 shadow-md'
                    : 'bg-[#111827]/40 border-slate-800 hover:border-slate-700 hover:bg-[#111827]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className={`p-2 rounded-lg bg-slate-900 border border-slate-800 ${config.color}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${config.bgBadge}`}>
                    Quadrant
                  </span>
                </div>
                <div>
                  <span className={`text-xs sm:text-sm font-bold uppercase tracking-tight block ${isActive ? 'text-white' : 'text-slate-300'}`}>
                    {config.title}
                  </span>
                  <span className="text-[10px] text-slate-400 line-clamp-2 mt-0.5 block">
                    {config.description}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Quadrant Insight Banner if in Quadrants View */}
      {matrixView === 'QUADRANTS' && (
        <div className="p-3.5 rounded-xl bg-indigo-950/30 border border-indigo-500/30 flex items-start gap-3 animate-fadeIn">
          <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300">
            <span className="font-mono font-bold text-indigo-300 uppercase block mb-0.5">
              {QUADRANT_CONFIG[activeQuadrant].title} Breakdown:
            </span>
            <p>{QUADRANT_CONFIG[activeQuadrant].psychologicalInsight}</p>
          </div>
        </div>
      )}

      {/* Search, Filter & Custom Adder Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-y border-slate-800 py-3">
        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search keywords..."
            className="w-full bg-[#111827] border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Categories scroll */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none flex-1 max-w-md">
          {uniqueCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                soundEngine.playPop();
                setCategoryFilter(cat);
              }}
              className={`px-2.5 py-1 rounded text-xs font-mono uppercase whitespace-nowrap transition-all ${
                categoryFilter === cat
                  ? 'bg-slate-800 text-white font-bold border border-slate-600'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Add custom tag */}
        <form onSubmit={handleAddCustom} className="flex items-center gap-2 shrink-0">
          <input
            type="text"
            value={customInput}
            onChange={(e) => setCustomInput(e.target.value)}
            placeholder="Custom keyword..."
            className="bg-[#111827] border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 w-36 sm:w-44"
          />
          <button
            type="submit"
            className="p-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs transition-colors"
            title="Add Custom Item"
          >
            <Plus className="w-4 h-4" />
          </button>
        </form>
      </div>

      {/* MATRIX ITEMS GRID */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono text-slate-400">
          <span>Showing {filteredTags.length} items</span>
          <span>Click to toggle assignment</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 max-h-[420px] overflow-y-auto p-1 pr-2 scrollbar-thin">
          {filteredTags.map((tag) => {
            const isLove = loveList.includes(tag.label);
            const isGoodAt = goodAtList.includes(tag.label);
            const isPaid = paysList.includes(tag.label);
            const isWorldNeeds = worldNeedsList.includes(tag.label);
            const isHate = hateList.includes(tag.label);

            const isSelectedInActive =
              activePillar === 'LOVE'
                ? isLove
                : activePillar === 'GOOD_AT'
                ? isGoodAt
                : activePillar === 'PAID_FOR'
                ? isPaid
                : activePillar === 'WORLD_NEEDS'
                ? isWorldNeeds
                : isHate;

            return (
              <div
                key={tag.id}
                className={`p-3.5 rounded-xl border transition-all duration-150 flex flex-col justify-between gap-2.5 ${
                  isSelectedInActive
                    ? activePillar === 'HATE_AVOID'
                      ? 'bg-red-950/40 border-red-500 shadow-md ring-1 ring-red-500/30'
                      : 'bg-[#111827] border-indigo-500/80 shadow-md ring-1 ring-indigo-500/30'
                    : 'bg-[#111827]/40 border-slate-800 hover:border-slate-700 hover:bg-[#111827]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-wider">
                      {tag.category}
                    </span>
                    <button
                      onClick={() => handleToggleTag(tag.label)}
                      className={`w-5 h-5 rounded flex items-center justify-center transition-colors ${
                        isSelectedInActive
                          ? activePillar === 'HATE_AVOID'
                            ? 'bg-red-500 text-white'
                            : 'bg-indigo-600 text-white'
                          : 'bg-slate-900 border border-slate-800 text-transparent hover:text-slate-600'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </button>
                  </div>
                  <span
                    onClick={() => handleToggleTag(tag.label)}
                    className={`text-xs font-semibold leading-snug block cursor-pointer ${
                      isSelectedInActive ? 'text-white font-bold' : 'text-slate-300'
                    }`}
                  >
                    {tag.label}
                  </span>
                </div>

                {/* Quick Pillar Toggles */}
                <div className="flex items-center gap-1 pt-2 border-t border-slate-800/60">
                  <button
                    onClick={() => handleToggleTag(tag.label, 'LOVE')}
                    title="Toggle Love"
                    className={`p-1 rounded text-[10px] transition-colors ${
                      isLove ? 'bg-amber-500/30 text-amber-300 font-bold' : 'text-slate-600 hover:text-slate-400'
                    }`}
                  >
                    <Heart className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleToggleTag(tag.label, 'GOOD_AT')}
                    title="Toggle Good At"
                    className={`p-1 rounded text-[10px] transition-colors ${
                      isGoodAt ? 'bg-emerald-500/30 text-emerald-300 font-bold' : 'text-slate-600 hover:text-slate-400'
                    }`}
                  >
                    <Award className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleToggleTag(tag.label, 'PAID_FOR')}
                    title="Toggle Paid For"
                    className={`p-1 rounded text-[10px] transition-colors ${
                      isPaid ? 'bg-cyan-500/30 text-cyan-300 font-bold' : 'text-slate-600 hover:text-slate-400'
                    }`}
                  >
                    <DollarSign className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleToggleTag(tag.label, 'WORLD_NEEDS')}
                    title="Toggle World Needs"
                    className={`p-1 rounded text-[10px] transition-colors ${
                      isWorldNeeds ? 'bg-rose-500/30 text-rose-300 font-bold' : 'text-slate-600 hover:text-slate-400'
                    }`}
                  >
                    <Globe className="w-3 h-3" />
                  </button>
                  <button
                    onClick={() => handleToggleTag(tag.label, 'HATE_AVOID')}
                    title="Toggle Dealbreaker Avoid"
                    className={`p-1 rounded text-[10px] transition-colors ${
                      isHate ? 'bg-red-500/30 text-red-300 font-bold' : 'text-slate-600 hover:text-slate-400'
                    }`}
                  >
                    <Ban className="w-3 h-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
