import React, { useState } from 'react';
import {
  TalkingHeadPersona,
  TALKING_HEAD_PERSONAS,
  AvatarPersonaId,
  talkingHeadVoiceEngine,
  voiceRecognitionEngine
} from '../../services/talkingHeadEngine';
import { TalkingHead3DAvatar } from './TalkingHead3DAvatar';
import { soundEngine } from '../../services/audio';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Sparkles,
  RefreshCw,
  Cpu,
  ChevronDown
} from 'lucide-react';

interface TalkingHeadProps {
  currentPersonaId: AvatarPersonaId;
  onSelectPersona: (id: AvatarPersonaId) => void;
  isSpeaking: boolean;
  isAiLoading: boolean;
  lastMessageText?: string;
  onVoiceTranscript: (transcript: string) => void;
  onOpenPipelineInspector?: () => void;
  voiceAudioEnabled: boolean;
  onToggleVoiceAudio: () => void;
}

export const TalkingHeadAvatar: React.FC<TalkingHeadProps> = ({
  currentPersonaId,
  onSelectPersona,
  isSpeaking,
  isAiLoading,
  lastMessageText,
  onVoiceTranscript,
  onOpenPipelineInspector,
  voiceAudioEnabled,
  onToggleVoiceAudio
}) => {
  const [isListening, setIsListening] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState(false);

  const persona: TalkingHeadPersona = TALKING_HEAD_PERSONAS[currentPersonaId] || TALKING_HEAD_PERSONAS.sora;


  // Voice Recognition Handler (Talk to AI)
  const handleToggleListening = () => {
    if (isListening) {
      voiceRecognitionEngine.stopListening();
      setIsListening(false);
      soundEngine.playPop();
    } else {
      if (!voiceRecognitionEngine.isSupported()) {
        alert("Speech Recognition is not natively supported in this browser environment. You can type in the prompt box!");
        return;
      }

      soundEngine.playPop();
      setIsListening(true);
      setVoiceTranscript('');

      voiceRecognitionEngine.startListening({
        onResult: (transcript, isFinal) => {
          setVoiceTranscript(transcript);
          if (isFinal && transcript.trim()) {
            setIsListening(false);
            onVoiceTranscript(transcript.trim());
            soundEngine.playChime();
          }
        },
        onEnd: () => {
          setIsListening(false);
        },
        onError: (err) => {
          console.warn("Speech recognition error:", err);
          setIsListening(false);
        }
      });
    }
  };

  // Replay speech
  const handleReplayVoice = () => {
    if (lastMessageText) {
      soundEngine.playPop();
      talkingHeadVoiceEngine.speak(lastMessageText, persona);
    }
  };

  return (
    <div className="rounded-2xl bg-[#0F172A] border border-slate-800 p-4 sm:p-5 shadow-2xl relative overflow-hidden flex flex-col items-center justify-between space-y-4">
      {/* Top Controls Bar */}
      <div className="w-full flex items-center justify-between border-b border-slate-800/80 pb-3">
        {/* Persona Selector Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setIsPersonaMenuOpen(!isPersonaMenuOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#1E293B] border border-slate-700 hover:border-slate-600 text-xs font-mono font-bold text-white transition-all shadow-sm"
          >
            <span className="text-base">{persona.avatarIcon}</span>
            <div className="text-left">
              <div className="text-white font-bold">{persona.name}</div>
              <div className="text-[9px] text-slate-400 font-normal">{persona.title}</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 ml-1" />
          </button>

          {isPersonaMenuOpen && (
            <div className="absolute left-0 top-full mt-2 w-64 rounded-xl bg-[#1E293B] border border-slate-700 p-2 shadow-2xl z-30 space-y-1">
              <div className="text-[10px] font-mono font-bold text-slate-400 px-2 py-1 uppercase">
                Select AI Talking Coach
              </div>
              {(Object.keys(TALKING_HEAD_PERSONAS) as AvatarPersonaId[]).map((pid) => {
                const p = TALKING_HEAD_PERSONAS[pid];
                const isSelected = p.id === currentPersonaId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectPersona(p.id);
                      setIsPersonaMenuOpen(false);
                      soundEngine.playPop();
                      talkingHeadVoiceEngine.speak(p.greeting, p);
                    }}
                    className={`w-full flex items-start gap-2.5 p-2 rounded-lg text-left text-xs transition-all ${
                      isSelected
                        ? 'bg-slate-800 text-white border border-slate-600'
                        : 'hover:bg-slate-800/50 text-slate-300'
                    }`}
                  >
                    <span className="text-lg">{p.avatarIcon}</span>
                    <div>
                      <div className="font-bold flex items-center gap-1.5" style={{ color: p.accentColor }}>
                        {p.name}
                      </div>
                      <div className="text-[10px] text-slate-400 leading-tight">{p.specialty}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          {/* Pipeline Inspector Button */}
          {onOpenPipelineInspector && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                onOpenPipelineInspector();
              }}
              title="Inspect RAG Embeddings, Tool Chaining, & Gatekeeper"
              className="p-2 rounded-xl bg-[#1E293B] border border-slate-700 text-indigo-400 hover:text-indigo-300 hover:border-indigo-500/50 transition-all text-xs flex items-center gap-1 font-mono"
            >
              <Cpu className="w-4 h-4" />
              <span className="hidden sm:inline text-[10px] font-bold uppercase">Pipeline</span>
            </button>
          )}

          {/* Voice Audio Toggle */}
          <button
            type="button"
            onClick={onToggleVoiceAudio}
            title={voiceAudioEnabled ? 'Mute AI Voice' : 'Unmute AI Voice'}
            className={`p-2 rounded-xl border transition-all ${
              voiceAudioEnabled
                ? 'bg-indigo-600/20 text-indigo-300 border-indigo-500/40'
                : 'bg-[#1E293B] text-slate-500 border-slate-800'
            }`}
          >
            {voiceAudioEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 3D Talking Head Avatar */}
      <div className="relative w-full max-w-[280px] aspect-square">
        <TalkingHead3DAvatar
          persona={persona}
          isSpeaking={isSpeaking}
          isAiLoading={isAiLoading}
          lastMessageText={lastMessageText}
        />
      </div>

      {/* Voice Recognition Live Stream / Action Bar */}
      <div className="w-full space-y-2">
        {isListening && (
          <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-xs font-mono text-emerald-300 flex items-center gap-2 animate-fadeIn">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
            <div className="truncate">
              <span className="font-bold">Heard: </span>
              <span>{voiceTranscript || 'Speak now...'}</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-2">
          {/* Push to Talk Microphone Button */}
          <button
            type="button"
            onClick={handleToggleListening}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-mono font-bold uppercase transition-all flex items-center justify-center gap-2 shadow-lg ${
              isListening
                ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/30 animate-pulse'
                : 'bg-[#1E293B] hover:bg-slate-700 text-white border border-slate-700'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-emerald-400" />}
            <span>{isListening ? 'Stop Listening' : 'Talk with Voice'}</span>
          </button>

          {/* Replay Spoken Text */}
          {lastMessageText && (
            <button
              type="button"
              onClick={handleReplayVoice}
              disabled={isSpeaking}
              title="Replay Voice Speech"
              className="p-2.5 rounded-xl bg-[#1E293B] hover:bg-slate-700 text-slate-300 border border-slate-700 transition-all disabled:opacity-40"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
