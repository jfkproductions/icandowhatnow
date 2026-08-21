import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { soundEngine } from '../../services/audio';

export interface StoryVideo {
  title: string;
  eyebrow: string;
  src: string;
  description: string;
}

interface StoryVideoModalProps {
  video: StoryVideo | null;
  isLastVideo?: boolean;
  onNext: () => void;
  onClose: () => void;
}

export const StoryVideoModal: React.FC<StoryVideoModalProps> = ({
  video,
  isLastVideo = true,
  onNext,
  onClose
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasVideoError, setHasVideoError] = useState(false);

  useEffect(() => {
    setHasVideoError(false);
  }, [video?.src]);

  if (!video) return null;

  const handleNext = () => {
    soundEngine.playPop();
    onNext();
  };

  const handleClose = () => {
    soundEngine.playPop();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-6 bg-slate-950/85 backdrop-blur-md animate-fadeIn">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-video-title"
        className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl border border-indigo-500/40 bg-[#111827] shadow-2xl shadow-black/60"
      >
        <button
          type="button"
          aria-label="Close story video"
          onClick={handleClose}
          className="absolute right-3 top-3 z-10 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700 bg-[#1E293B]/95 text-slate-300 transition-colors hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid gap-4 p-4 sm:p-6">
          <div className="flex flex-col gap-3 pr-12 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-indigo-300">
                {video.eyebrow}
              </p>
              <h2
                id="story-video-title"
                className="mt-1 font-mono text-xl font-black uppercase tracking-tight text-white sm:text-3xl"
              >
                {video.title}
              </h2>
            </div>
            <div className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2 font-mono text-[10px] font-bold uppercase text-indigo-200">
              Story Signal
            </div>
          </div>

          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-slate-700 bg-slate-950">
            {!hasVideoError && (
              <video
                ref={videoRef}
                src={video.src}
                className="h-full w-full object-contain"
                autoPlay
                playsInline
                controls
                onError={() => setHasVideoError(true)}
                onEnded={handleNext}
              />
            )}
            {hasVideoError && (
              <div className="flex h-full w-full items-center justify-center font-mono text-2xl font-black uppercase text-indigo-200 sm:text-5xl">
                (video here)
              </div>
            )}
          </div>

          <p className="font-mono text-xs leading-relaxed text-slate-300 sm:text-sm">
            {video.description}
          </p>

          <div className="sticky bottom-0 -mx-4 -mb-4 border-t border-slate-800 bg-[#111827]/95 p-4 sm:-mx-6 sm:-mb-6 sm:p-6">
            <button
              type="button"
              onClick={handleNext}
              className="flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 font-mono text-xs font-black uppercase tracking-wider text-white shadow-lg shadow-indigo-600/25 transition-all hover:bg-indigo-500"
            >
              {isLastVideo ? 'Skip Video / Continue' : 'Skip Video / Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

