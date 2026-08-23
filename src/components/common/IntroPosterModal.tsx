import React from 'react';
import { LogOut, Play } from 'lucide-react';
import { soundEngine } from '../../services/audio';

interface IntroPosterModalProps {
  isOpen: boolean;
  onStart: () => void;
  onQuit: () => void;
}

export const IntroPosterModal: React.FC<IntroPosterModalProps> = ({ isOpen, onStart, onQuit }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="intro-poster-title"
        className="bg-[#1E293B] border border-indigo-400/40 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
      >
        <img
          src="/assets/image/Poster_intro.png"
          alt="I Can Do What Now? introduction"
          className="w-full max-h-[68vh] object-contain bg-slate-950"
        />
        <div className="p-5 sm:p-6">
          <h2 id="intro-poster-title" className="sr-only">I Can Do What Now?</h2>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
            <button
              type="button"
              onClick={() => { soundEngine.playPop(); onQuit(); }}
              className="px-5 py-3 rounded-xl text-xs font-mono font-bold text-slate-300 hover:text-white bg-[#111827] border border-slate-700 hover:border-rose-400/60 transition-colors uppercase flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Quit
            </button>
            <button
              type="button"
              onClick={() => { soundEngine.playSuccess(); onStart(); }}
              className="px-6 py-3 rounded-xl text-xs font-mono font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-lg shadow-indigo-600/30 transition-all uppercase flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4" />
              Start Game
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default IntroPosterModal;
