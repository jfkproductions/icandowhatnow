// ==========================================
// RESTART GAME CONFIRMATION MODAL
// Allows resetting game state at any time for a fresh playthrough
// ==========================================

import React, { useState } from 'react';
import { RotateCcw, AlertTriangle, X, CheckCircle } from 'lucide-react';
import { soundEngine } from '../../services/audio';

interface RestartGameModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmRestart: (keepCharacter: boolean) => void;
}

export const RestartGameModal: React.FC<RestartGameModalProps> = ({
  isOpen,
  onClose,
  onConfirmRestart
}) => {
  const [keepCharacter, setKeepCharacter] = useState(true);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-[#1E293B] border border-rose-500/40 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5 text-rose-400">
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
              <RotateCcw className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold font-mono text-white uppercase tracking-wider">
              Restart Journey?
            </h3>
          </div>
          <button
            onClick={() => {
              soundEngine.playPop();
              onClose();
            }}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Warning Body */}
        <div className="p-3.5 rounded-xl bg-[#111827] border border-slate-800 space-y-2">
          <p className="text-xs sm:text-sm text-slate-200 font-mono leading-relaxed">
            Restarting will reset your progress across:
          </p>
          <ul className="text-xs font-mono text-slate-400 space-y-1 list-disc list-inside">
            <li>Level 1: Story Quest choices & relics</li>
            <li>Level 2: Official 60-Question assessment scores</li>
            <li>Level 3: Sorted Ikigai pillar tags & speed taps</li>
          </ul>
          <p className="text-[11px] text-amber-300 font-mono pt-1">
            You will be returned to the Command Hub ready to begin a fresh playthrough.
          </p>
        </div>

        {/* Keep Character Option */}
        <label className="flex items-center gap-2.5 p-2 rounded-lg bg-[#111827]/70 border border-slate-800 text-xs font-mono text-slate-300 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={keepCharacter}
            onChange={(e) => setKeepCharacter(e.target.checked)}
            className="rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500"
          />
          <span>Preserve my current player persona & character name</span>
        </label>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={() => {
              soundEngine.playPop();
              onClose();
            }}
            className="px-4 py-2 rounded-xl text-xs font-mono font-bold text-slate-300 hover:text-white bg-[#111827] border border-slate-700 hover:border-slate-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              soundEngine.playSuccess();
              onClose();
              onConfirmRestart(keepCharacter);
            }}
            className="px-5 py-2 rounded-xl text-xs font-mono font-bold text-white bg-rose-600 hover:bg-rose-500 shadow-lg shadow-rose-600/30 transition-all flex items-center gap-1.5 uppercase"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Confirm & Restart</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default RestartGameModal;
