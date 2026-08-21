import React, { useEffect, useRef, useState } from 'react';
import { TalkingHead } from '../../vendor/talkinghead/talkinghead.mjs';
import { TalkingHeadPersona } from '../../services/talkingHeadEngine';

interface TalkingHead3DAvatarProps {
  persona: TalkingHeadPersona;
  isSpeaking: boolean;
  isAiLoading: boolean;
  lastMessageText?: string;
}

/**
 * 3D Talking Head Avatar powered by the TalkingHead3D engine
 * (met4citizen/TalkingHead). Loads a Ready Player Me GLB model and
 * renders a real 3D avatar with idle animation, gaze tracking and
 * lip-sync driven by the engine's viseme generator.
 *
 * The engine is created once on mount; the GLB model is (re)loaded
 * whenever the selected persona's `modelUrl` changes, so each AI coach
 * from the dropdown gets its own 3D avatar.
 *
 * NOTE: Audio is produced externally (Web Speech API in the parent
 * pipeline). This component only drives the 3D lip-sync animation via
 * `speakText(..., { avatarMute: true })`.
 */
export const TalkingHead3DAvatar: React.FC<TalkingHead3DAvatarProps> = ({
  persona,
  isSpeaking,
  isAiLoading,
  lastMessageText
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const headRef = useRef<TalkingHead | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Create the engine once on mount; dispose on unmount
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const head = new TalkingHead(container, {
      cameraView: 'head',
      cameraRotateEnable: false,
      avatarMood: 'neutral',
      lipsyncLang: 'en',
      ttsLang: 'en-US'
    });
    headRef.current = head;

    return () => {
      try {
        head.stop();
        const renderer = (head as any).renderer;
        if (renderer && typeof renderer.dispose === 'function') {
          renderer.dispose();
        }
        const canvas = (head as any).renderer?.domElement;
        if (canvas && canvas.parentNode) {
          canvas.parentNode.removeChild(canvas);
        }
      } catch {}
      headRef.current = null;
    };
  }, []);

  // Load / reload the avatar model whenever the persona's modelUrl changes
  useEffect(() => {
    const head = headRef.current;
    if (!head) return;

    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);

    const load = async () => {
      try {
        await (head as any).showAvatar(
          {
            url: persona.modelUrl,
            body: persona.modelBody || 'F',
            avatarMood: 'neutral',
            lipsyncLang: 'en'
          },
          () => {}
        );
        if (cancelled) return;
        setIsLoading(false);
        setIsReady(true);
      } catch (err) {
        console.error('TalkingHead3D avatar load error:', err);
        if (cancelled) return;
        setIsLoading(false);
        setLoadError(err instanceof Error ? err.message : String(err));
      }
    };

    load();

    return () => {
      cancelled = true;
    };
  }, [persona.modelUrl, persona.modelBody]);

  // Drive lip-sync when the parent starts speaking; stop when it ends.
  useEffect(() => {
    const head = headRef.current;
    if (!head || !isReady) return;

    if (isSpeaking && lastMessageText) {
      head.speakText(lastMessageText, {
        avatarMute: true,
        lipsyncLang: 'en',
        avatarMood: persona.id === 'aria' ? 'happy' : 'neutral'
      });
    } else if (!isSpeaking) {
      try {
        head.stopSpeaking();
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSpeaking, isReady]);

  return (
    <div className="relative w-full aspect-square flex items-center justify-center overflow-hidden rounded-2xl bg-[#0F172A]">
      {/* 3D render target */}
      <div
        ref={containerRef}
        className="absolute inset-0 w-full h-full"
        style={{ pointerEvents: 'none' }}
      />

      {/* Loading / Error overlay */}
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center flex-col gap-2 text-center p-4">
          <div className="w-8 h-8 rounded-full border-2 border-indigo-400 border-t-transparent animate-spin" />
          <span className="text-xs font-mono text-indigo-300">Loading {persona.name} 3D Avatar...</span>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 flex items-center justify-center p-4 text-center">
          <div className="text-xs font-mono text-rose-300 bg-rose-950/40 border border-rose-500/40 rounded-lg p-3">
            <span className="font-bold block mb-1">3D Avatar failed to load</span>
            {loadError}
          </div>
        </div>
      )}

      {/* State badge */}
      {!isLoading && !loadError && (
        <div className="absolute top-2 right-2">
          {isAiLoading ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-purple-950/80 border border-purple-500/50 text-purple-300 animate-pulse flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-ping" />
              Thinking...
            </span>
          ) : isSpeaking ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-950/80 border border-cyan-500/50 text-cyan-300 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              Speaking (3D Lip-Sync)
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-slate-900/80 border border-slate-800 text-slate-400">
              Idle
            </span>
          )}
        </div>
      )}
    </div>
  );
};
