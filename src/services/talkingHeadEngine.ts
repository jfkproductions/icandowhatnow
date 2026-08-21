// Talking Head Engine inspired by met4citizen/talkinghead
// Handles 3D/2.5D Canvas Avatar Rendering, Viseme Mapping, Web Speech TTS, and Voice Recognition

export type AvatarPersonaId = 'sora' | 'kenji' | 'valen' | 'aria';

export interface TalkingHeadPersona {
  id: AvatarPersonaId;
  name: string;
  title: string;
  theme: string;
  avatarIcon: string;
  accentColor: string;
  glowColor: string;
  voiceGender: 'male' | 'female';
  preferredVoiceLang: string;
  speechRate: number;
  speechPitch: number;
  greeting: string;
  specialty: string;
  systemPromptAddition: string;
  modelUrl: string;
  modelBody?: 'M' | 'F';
}

export const TALKING_HEAD_PERSONAS: Record<AvatarPersonaId, TalkingHeadPersona> = {
  sora: {
    id: 'sora',
    name: 'Sora',
    title: 'Cybernetic Ikigai Architect',
    theme: 'Neon Cyan & Indigo',
    avatarIcon: '⚡',
    accentColor: '#38BDF8',
    glowColor: 'rgba(56, 189, 248, 0.4)',
    voiceGender: 'female',
    preferredVoiceLang: 'en-US',
    speechRate: 1.05,
    speechPitch: 1.1,
    greeting: "Systems initialized. I am Sora, your Ikigai Architect. Let's engineer your next career vector with mathematical precision.",
    specialty: 'AI Engineering, Systems Strategy, Tech Transitions & High-Leverage Pivots',
    systemPromptAddition: 'Speak with sharp clarity, strategic precision, and techno-optimist momentum. Structure advice with systemic leverage.',
    modelUrl: '/avatars/sora.glb',
    modelBody: 'F'
  },
  kenji: {
    id: 'kenji',
    name: 'Master Kenji',
    title: 'Zen Career Sensei',
    theme: 'Golden Amber & Bamboo Green',
    avatarIcon: '🎋',
    accentColor: '#F59E0B',
    glowColor: 'rgba(245, 158, 11, 0.4)',
    voiceGender: 'male',
    preferredVoiceLang: 'en-US',
    speechRate: 0.92,
    speechPitch: 0.9,
    greeting: "Welcome, seeker. I am Kenji. In the stillness between your talents and the world's needs, your true purpose awakens.",
    specialty: 'Mindful Transitions, Sustainable Flow, Anti-Burnout & Long-term Fulfillment',
    systemPromptAddition: 'Speak with calm philosophical wisdom, grounding metaphors, and compassionate clarity. Emphasize harmony, intrinsic flow, and boundary protection.',
    modelUrl: '/avatars/kenji.glb',
    modelBody: 'M'
  },
  valen: {
    id: 'valen',
    name: 'Dr. Valen',
    title: 'Cognitive Neuro-Strategist',
    theme: 'Electric Purple & Prismatic Violet',
    avatarIcon: '🧠',
    accentColor: '#A855F7',
    glowColor: 'rgba(168, 85, 247, 0.4)',
    voiceGender: 'male',
    preferredVoiceLang: 'en-US',
    speechRate: 1.0,
    speechPitch: 0.95,
    greeting: "Diagnostics ready. I am Dr. Valen. We will deconstruct your cognitive functions, market leverage, and execution blindspots.",
    specialty: 'Cognitive Science, MBTI-in-Thoughts Analysis, Proof-of-Work Portfolios & ROI',
    systemPromptAddition: 'Speak as an astute polymath diagnostic expert. Cite cognitive tradeoffs, empirical frameworks, and high-ROI market positioning.',
    modelUrl: '/avatars/valen.glb',
    modelBody: 'M'
  },
  aria: {
    id: 'aria',
    name: 'Aria',
    title: 'Empathic Resonance Mentor',
    theme: 'Emerald Spring & Rose Quartz',
    avatarIcon: '🌸',
    accentColor: '#10B981',
    glowColor: 'rgba(16, 185, 129, 0.4)',
    voiceGender: 'female',
    preferredVoiceLang: 'en-US',
    speechRate: 1.02,
    speechPitch: 1.15,
    greeting: "Hello my friend! I am Aria. Whatever pivot you are dreaming of, we will turn your authentic story into an unstoppable magnet.",
    specialty: 'Narrative Framing, Human-Centric Careers, Emotional Resilience & Networking',
    systemPromptAddition: 'Speak with warm encouragement, active empathy, narrative flair, and actionable confidence boosters.',
    modelUrl: '/avatars/aria.glb',
    modelBody: 'F'
  }
};

// Viseme Types
export type VisemeCode =
  | 'viseme_sil' // Silence / closed
  | 'viseme_aa'  // Open mouth (A, AH)
  | 'viseme_E'   // Wide smile (E, EE)
  | 'viseme_I'   // Medium open (I, IH)
  | 'viseme_O'   // Round (O, OH)
  | 'viseme_U'   // Pursed round (U, OO)
  | 'viseme_PP'  // Lips pressed (P, B, M)
  | 'viseme_SS'  // Teeth close (S, Z, T)
  | 'viseme_TH'; // Tongue out (TH)

export interface VisemeFrame {
  viseme: VisemeCode;
  mouthOpen: number; // 0.0 - 1.0
  mouthWidth: number; // 0.0 - 1.0
  mouthRound: number; // 0.0 - 1.0
}

export const VISEME_MAP: Record<VisemeCode, VisemeFrame> = {
  viseme_sil: { viseme: 'viseme_sil', mouthOpen: 0.05, mouthWidth: 0.4, mouthRound: 0.1 },
  viseme_aa:  { viseme: 'viseme_aa',  mouthOpen: 0.85, mouthWidth: 0.6, mouthRound: 0.3 },
  viseme_E:   { viseme: 'viseme_E',   mouthOpen: 0.45, mouthWidth: 0.9, mouthRound: 0.0 },
  viseme_I:   { viseme: 'viseme_I',   mouthOpen: 0.55, mouthWidth: 0.75, mouthRound: 0.1 },
  viseme_O:   { viseme: 'viseme_O',   mouthOpen: 0.75, mouthWidth: 0.35, mouthRound: 0.85 },
  viseme_U:   { viseme: 'viseme_U',   mouthOpen: 0.35, mouthWidth: 0.25, mouthRound: 0.95 },
  viseme_PP:  { viseme: 'viseme_PP',  mouthOpen: 0.02, mouthWidth: 0.45, mouthRound: 0.1 },
  viseme_SS:  { viseme: 'viseme_SS',  mouthOpen: 0.25, mouthWidth: 0.7, mouthRound: 0.0 },
  viseme_TH:  { viseme: 'viseme_TH',  mouthOpen: 0.35, mouthWidth: 0.6, mouthRound: 0.2 }
};

// ----------------------------------------------------
// Text-to-Speech with Phoneme / Viseme Timing Generator
// ----------------------------------------------------
class TalkingHeadVoiceEngine {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeaking = false;
  private onVisemeChangeCallback: ((viseme: VisemeFrame) => void) | null = null;
  private onSpeakingStateChangeCallback: ((isSpeaking: boolean) => void) | null = null;
  private visemeTimer: any = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public setVisemeCallback(cb: (viseme: VisemeFrame) => void) {
    this.onVisemeChangeCallback = cb;
  }

  public setSpeakingCallback(cb: (isSpeaking: boolean) => void) {
    this.onSpeakingStateChangeCallback = cb;
  }

  public stop() {
    if (this.synth) {
      this.synth.cancel();
    }
    if (this.visemeTimer) {
      clearInterval(this.visemeTimer);
      this.visemeTimer = null;
    }
    this.isSpeaking = false;
    this.onSpeakingStateChangeCallback?.(false);
    this.onVisemeChangeCallback?.(VISEME_MAP.viseme_sil);
  }

  public speak(
    text: string,
    persona: TalkingHeadPersona = TALKING_HEAD_PERSONAS.sora,
    onComplete?: () => void
  ) {
    if (!this.synth) {
      onComplete?.();
      return;
    }

    this.stop();

    // Clean markdown formatting out of spoken text
    const cleanSpokenText = text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/#+\s/g, '')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1')
      .replace(/[•\-_]/g, ' ')
      .replace(/\n+/g, '. ');

    const utterance = new SpeechSynthesisUtterance(cleanSpokenText);
    this.currentUtterance = utterance;

    // Pick appropriate voice
    const voices = this.synth.getVoices();
    const matchedVoice = voices.find((v) => {
      const isLang = v.lang.startsWith('en');
      if (persona.voiceGender === 'female') {
        return isLang && (v.name.includes('Female') || v.name.includes('Samantha') || v.name.includes('Zira') || v.name.includes('Google US English'));
      } else {
        return isLang && (v.name.includes('Male') || v.name.includes('David') || v.name.includes('Google UK English Male'));
      }
    }) || voices.find((v) => v.lang.startsWith('en')) || voices[0];

    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.rate = persona.speechRate;
    utterance.pitch = persona.speechPitch;
    utterance.volume = 1.0;

    // Simulate real-time viseme sequence during speech
    const visemePool: VisemeCode[] = [
      'viseme_aa', 'viseme_E', 'viseme_I', 'viseme_O', 'viseme_U',
      'viseme_PP', 'viseme_SS', 'viseme_TH', 'viseme_aa', 'viseme_sil'
    ];

    utterance.onstart = () => {
      this.isSpeaking = true;
      this.onSpeakingStateChangeCallback?.(true);

      let step = 0;
      this.visemeTimer = setInterval(() => {
        if (!this.isSpeaking) {
          clearInterval(this.visemeTimer);
          return;
        }
        step++;
        // Cycle visemes with random variance for natural lip sync
        const nextCode = visemePool[Math.floor(Math.random() * visemePool.length)];
        const frame = VISEME_MAP[nextCode] || VISEME_MAP.viseme_aa;
        this.onVisemeChangeCallback?.(frame);
      }, 120);
    };

    utterance.onend = () => {
      this.stop();
      onComplete?.();
    };

    utterance.onerror = () => {
      this.stop();
      onComplete?.();
    };

    this.synth.speak(utterance);
  }
}

export const talkingHeadVoiceEngine = new TalkingHeadVoiceEngine();

// ----------------------------------------------------
// Speech-to-Text (Voice Recognition) Engine
// ----------------------------------------------------
export class VoiceRecognitionEngine {
  private recognition: any = null;
  private isListening = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
      }
    }
  }

  public isSupported(): boolean {
    return Boolean(this.recognition);
  }

  public startListening({
    onResult,
    onEnd,
    onError
  }: {
    onResult: (transcript: string, isFinal: boolean) => void;
    onEnd: () => void;
    onError: (err: any) => void;
  }) {
    if (!this.recognition) {
      onError(new Error('Speech recognition not supported in this browser.'));
      return;
    }

    if (this.isListening) {
      this.stopListening();
    }

    this.isListening = true;

    this.recognition.onresult = (event: any) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }

      onResult(final || interim, Boolean(final));
    };

    this.recognition.onerror = (event: any) => {
      this.isListening = false;
      onError(event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      onEnd();
    };

    try {
      this.recognition.start();
    } catch (e) {
      console.warn('Speech recognition start error:', e);
    }
  }

  public stopListening() {
    if (this.recognition && this.isListening) {
      this.isListening = false;
      try {
        this.recognition.stop();
      } catch (e) {
        // ignore
      }
    }
  }
}

export const voiceRecognitionEngine = new VoiceRecognitionEngine();
