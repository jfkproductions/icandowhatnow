import React, { useState } from 'react';
import { UserGameState, CharacterProfile } from '../../types';
import { PLAYABLE_CHARACTERS } from '../../data/characters';
import { soundEngine } from '../../services/audio';
import confetti from 'canvas-confetti';
import {
  Sparkles,
  User,
  Briefcase,
  Target,
  Clock,
  Check,
  Zap,
  ArrowRight,
  Shield,
  Award,
  Flame,
  X,
  Compass,
  Layers,
  ChevronRight
} from 'lucide-react';

interface CharacterCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: UserGameState;
  onSaveProfile?: (profile: CharacterProfile) => void;
  onUpdateState?: (updater: (prev: UserGameState) => UserGameState) => void;
  onNavigateToHub?: () => void;
  isInitialOnboarding?: boolean;
}

const QUICK_ROLES = [
  'Software Engineer',
  'Product Manager',
  'UI/UX Designer',
  'Data Scientist',
  'Marketing Strategist',
  'Operations Lead',
  'Creative Director',
  'Career Changer'
];

const EXPERIENCE_LEVELS = [
  'Early Career (1–3 yrs)',
  'Mid-Career Pivot (4–9 yrs)',
  'Senior Veteran (10+ yrs)',
  'Student / Career Explorer',
  'Founder / Entrepreneur'
];

const QUEST_GOALS = [
  'Find my authentic Ikigai intersection & 4-quadrant synergy',
  'Uncover my cognitive superpower & blind spots with MBTI-in-Thoughts',
  'Design an actionable 3-step career pivot roadmap',
  'Overcome burnout and filter out toxic workplace dealbreakers'
];

export const CharacterCreationModal: React.FC<CharacterCreationModalProps> = ({
  isOpen,
  onClose,
  state,
  onSaveProfile,
  onUpdateState,
  onNavigateToHub,
  isInitialOnboarding = false
}) => {
  const currentProfile = state.characterProfile;

  const [selectedCharId, setSelectedCharId] = useState<string>(
    currentProfile?.selectedCharacterId || PLAYABLE_CHARACTERS[0].id
  );
  const [name, setName] = useState(currentProfile?.name || 'Alex Morgan');
  const [title, setTitle] = useState(currentProfile?.title || 'Career Pathfinder');
  const [experience, setExperience] = useState(
    currentProfile?.yearsOfExperience || EXPERIENCE_LEVELS[1]
  );
  const [goal, setGoal] = useState(currentProfile?.primaryGoal || QUEST_GOALS[0]);
  const [step, setStep] = useState<1 | 2>(1);

  // Sync state whenever modal opens or characterProfile in gameState updates
  React.useEffect(() => {
    if (isOpen && state.characterProfile) {
      setName(state.characterProfile.name || 'Alex Morgan');
      setTitle(state.characterProfile.title || 'Career Pathfinder');
      setExperience(state.characterProfile.yearsOfExperience || EXPERIENCE_LEVELS[1]);
      setGoal(state.characterProfile.primaryGoal || QUEST_GOALS[0]);
      if (state.characterProfile.selectedCharacterId) {
        setSelectedCharId(state.characterProfile.selectedCharacterId);
      }
    }
  }, [isOpen, state.characterProfile]);

  if (!isOpen) return null;

  const selectedChar =
    PLAYABLE_CHARACTERS.find((c) => c.id === selectedCharId) || PLAYABLE_CHARACTERS[0];

  const handleSelectChar = (id: string) => {
    soundEngine.playPop();
    setSelectedCharId(id);
  };

  const handleSave = () => {
    const trimmedName = name.trim() || selectedChar.name;
    const trimmedTitle = title.trim() || selectedChar.title;

    const newProfile: CharacterProfile = {
      name: trimmedName,
      title: trimmedTitle,
      yearsOfExperience: experience,
      primaryGoal: goal,
      selectedCharacterId: selectedChar.id,
      characterAvatar: selectedChar.avatarIcon,
      characterImagePath: selectedChar.imagePath,
      characterArchetype: selectedChar.archetype,
      characterBackstory: selectedChar.backstory,
      characterBonus: selectedChar.bonus,
      isConfigured: true
    };

    soundEngine.playVictory();
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch {}

    if (onSaveProfile) {
      onSaveProfile(newProfile);
    }
    if (onUpdateState) {
      onUpdateState((prev) => ({
        ...prev,
        characterProfile: newProfile,
        currentLevel: 'HUB'
      }));
    }
    if (onNavigateToHub) {
      onNavigateToHub();
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#1E293B] border border-slate-700 rounded-3xl shadow-2xl overflow-hidden my-6 text-slate-100 flex flex-col max-h-[92vh]">
        {/* Modal Top Header */}
        <div className="p-6 bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <Compass className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-indigo-950/60 border border-indigo-500/30 text-[10px] font-mono font-bold uppercase text-indigo-300">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Player Genesis & Persona Setup</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white uppercase tracking-tight">
                {isInitialOnboarding ? 'Embark on Your Ikigai Odyssey' : 'Edit Player Character & Profile'}
              </h2>
            </div>
          </div>

          {!isInitialOnboarding && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Tab Stepper */}
        <div className="grid grid-cols-2 border-b border-slate-800 bg-[#0F172A]">
          <button
            onClick={() => setStep(1)}
            className={`py-3.5 px-4 text-xs font-mono font-bold uppercase flex items-center justify-center gap-2 border-b-2 transition-all ${
              step === 1
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-slate-800 text-[11px] flex items-center justify-center">
              1
            </span>
            <span>Choose Your Character (6 Archetypes)</span>
          </button>
          <button
            onClick={() => setStep(2)}
            className={`py-3.5 px-4 text-xs font-mono font-bold uppercase flex items-center justify-center gap-2 border-b-2 transition-all ${
              step === 2
                ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-slate-800 text-[11px] flex items-center justify-center">
              2
            </span>
            <span>Your Name & Quest Details</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* STEP 1: Choose Playable Character */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-white uppercase tracking-tight flex items-center gap-2">
                  <User className="w-4 h-4 text-indigo-400" />
                  <span>Select 1 of 6 Playable Characters</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 font-sans">
                  Each hero brings a distinct cognitive archetype, stat spread, and career superpower to your journey.
                </p>
              </div>

              {/* Character Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {PLAYABLE_CHARACTERS.map((char) => {
                  const isSelected = char.id === selectedCharId;
                  return (
                    <div
                      key={char.id}
                      onClick={() => handleSelectChar(char.id)}
                      className={`relative p-5 rounded-2xl cursor-pointer transition-all duration-200 flex flex-col justify-between border-2 ${
                        isSelected
                          ? `bg-slate-800/90 ${char.borderColor} shadow-xl shadow-indigo-500/10 ring-2 ring-indigo-500/40`
                          : 'bg-[#111827] border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center shadow">
                          <Check className="w-4 h-4 stroke-[3]" />
                        </div>
                      )}

                      <div className="space-y-3">
                         {/* Avatar & Name */}
                         <div className="flex items-center gap-3">
                           <div className="relative">
                             <div
                               className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${char.avatarBg} flex items-center justify-center text-2xl shadow-lg border border-white/20`}
                             >
                               {char.avatarIcon}
                             </div>
                             {/* Character Image */}
                             <img
                               src={char.imagePath}
                               alt={char.name}
                               className="absolute -top-2 -left-2 w-16 h-16 rounded-2xl object-cover border-2 border-slate-900/80 shadow-xl"
                               onError={(e) => {
                                 const target = e.target as HTMLImageElement;
                                 target.style.display = 'none';
                               }}
                             />
                           </div>
                           <div>
                             <h4 className="text-sm font-bold text-white leading-tight uppercase">
                               {char.name}
                             </h4>
                             <span className="text-[11px] font-mono text-slate-400 block">
                               {char.title}
                             </span>
                           </div>
                         </div>

                        {/* Archetype Tag */}
                        <div className="text-[10px] font-mono font-bold px-2.5 py-1 rounded bg-slate-900 border border-slate-700 text-slate-300">
                          {char.archetype}
                        </div>

                        {/* Backstory */}
                        <p className="text-xs text-slate-300 font-sans leading-relaxed line-clamp-3">
                          {char.backstory}
                        </p>

                        {/* Superpower Bonus */}
                        <div className="p-2.5 rounded-xl bg-slate-900/80 border border-amber-500/20 text-[11px] font-mono text-amber-300 flex items-start gap-2">
                          <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                          <span>{char.bonus}</span>
                        </div>

                        {/* Mini Stat Spread */}
                        <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[10px]">
                          <div>
                            <div className="flex justify-between text-slate-400 mb-0.5">
                              <span>Clarity</span>
                              <span className="text-white font-bold">{char.stats.clarity}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full"
                                style={{ width: `${char.stats.clarity}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-slate-400 mb-0.5">
                              <span>Adaptability</span>
                              <span className="text-white font-bold">{char.stats.adaptability}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                              <div
                                className="h-full bg-cyan-500 rounded-full"
                                style={{ width: `${char.stats.adaptability}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-slate-400 mb-0.5">
                              <span>Empathy</span>
                              <span className="text-white font-bold">{char.stats.empathy}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                              <div
                                className="h-full bg-emerald-500 rounded-full"
                                style={{ width: `${char.stats.empathy}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-slate-400 mb-0.5">
                              <span>Execution</span>
                              <span className="text-white font-bold">{char.stats.execution}%</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-slate-900 overflow-hidden">
                              <div
                                className="h-full bg-amber-500 rounded-full"
                                style={{ width: `${char.stats.execution}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800/80 text-[11px] italic text-slate-400 mt-2">
                        "{char.quote}"
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Step 1 Next Button */}
              <div className="flex justify-end pt-4 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playPop();
                    setStep(2);
                  }}
                  className="px-6 py-3 rounded-xl font-mono font-bold uppercase text-xs bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-2"
                >
                  <span>Continue with {selectedChar.name}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Name & Real Details */}
          {step === 2 && (
            <div className="space-y-6 max-w-2xl mx-auto">
              {/* Selected Character Preview Banner */}
              <div className="p-4 rounded-2xl bg-[#111827] border border-slate-800 flex items-center justify-between gap-4">
                 <div className="flex items-center gap-3">
                   <div className="relative">
                     <div
                       className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${selectedChar.avatarBg} flex items-center justify-center text-2xl shadow border border-white/20`}
                     >
                       {selectedChar.avatarIcon}
                     </div>
                     {/* Selected Character Image */}
                     <img
                       src={selectedChar.imagePath}
                       alt={selectedChar.name}
                       className="absolute -top-2 -left-2 w-16 h-16 rounded-2xl object-cover border-2 border-slate-900/80 shadow-xl"
                       onError={(e) => {
                         const target = e.target as HTMLImageElement;
                         target.style.display = 'none';
                       }}
                     />
                   </div>
                   <div>
                     <div className="text-xs font-mono font-bold text-indigo-400 uppercase">
                       Chosen Avatar: {selectedChar.name}
                     </div>
                     <div className="text-sm font-bold text-white">{selectedChar.archetype}</div>
                   </div>
                 </div>
                <button
                  onClick={() => setStep(1)}
                  className="text-xs font-mono font-bold uppercase text-slate-400 hover:text-white underline"
                >
                  Change Avatar
                </button>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                {/* 1. Name Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold text-slate-300 uppercase flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Your Real Name or Explorer Alias *</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Alex Morgan, Maya Chen, Jordan Reed..."
                    className="w-full bg-[#111827] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-indigo-500 font-sans"
                  />
                  <p className="text-[11px] text-slate-400 font-mono">
                    Used throughout quests, AI dialogues, and on your final exported Purpose Card.
                  </p>
                </div>

                {/* 2. Current Role / Title Input */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold text-slate-300 uppercase flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Your Current Role / Title</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Senior Frontend Dev, Marketing Manager, Career Explorer..."
                    className="w-full bg-[#111827] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 font-sans"
                  />

                  {/* Quick Select Roles */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {QUICK_ROLES.map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => {
                          soundEngine.playPop();
                          setTitle(r);
                        }}
                        className={`text-[10px] font-mono px-2 py-1 rounded transition-colors ${
                          title === r
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold'
                            : 'bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-700'
                        }`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3. Experience Stage */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold text-slate-300 uppercase flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Career Stage / Experience Level</span>
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {EXPERIENCE_LEVELS.map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => {
                          soundEngine.playPop();
                          setExperience(lvl);
                        }}
                        className={`p-3 rounded-xl text-left text-xs font-mono transition-all border ${
                          experience === lvl
                            ? 'bg-cyan-500/10 border-cyan-500 text-cyan-300 font-bold'
                            : 'bg-[#111827] border-slate-800 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Primary Quest Goal */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono font-bold text-slate-300 uppercase flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-amber-400" />
                    <span>Primary Goal / Quest Aspiration</span>
                  </label>
                  <div className="space-y-2">
                    {QUEST_GOALS.map((g) => (
                      <div
                        key={g}
                        onClick={() => {
                          soundEngine.playPop();
                          setGoal(g);
                        }}
                        className={`p-3 rounded-xl text-xs font-sans cursor-pointer transition-all border flex items-start gap-2.5 ${
                          goal === g
                            ? 'bg-amber-500/10 border-amber-500 text-amber-200 font-semibold'
                            : 'bg-[#111827] border-slate-800 text-slate-300 hover:border-slate-700'
                        }`}
                      >
                        <div
                          className={`w-4 h-4 rounded-full border shrink-0 mt-0.5 flex items-center justify-center ${
                            goal === g
                              ? 'border-amber-400 bg-amber-400 text-slate-950'
                              : 'border-slate-600'
                          }`}
                        >
                          {goal === g && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                        <span>{g}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-6 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 rounded-xl font-mono font-bold uppercase text-xs text-slate-400 hover:text-white"
                >
                  ← Back to Avatars
                </button>

                <button
                  type="button"
                  onClick={handleSave}
                  className="px-8 py-3.5 rounded-2xl font-mono font-black uppercase text-xs bg-gradient-to-r from-amber-500 via-amber-400 to-indigo-500 text-slate-950 shadow-xl shadow-amber-500/20 hover:opacity-95 transition-all flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Begin Quest as {name || selectedChar.name}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
