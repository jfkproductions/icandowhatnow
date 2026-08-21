declare module '../../vendor/talkinghead/talkinghead.mjs' {
  export interface Avatar {
    url: string;
    body?: string;
    lipsyncLang?: string;
    ttsLang?: string;
    ttsVoice?: string;
    ttsRate?: number;
    ttsPitch?: number;
    ttsVolume?: number;
    avatarMood?: string;
    avatarMute?: boolean;
  }

  export interface TalkingHeadOptions {
    jwtGet?: () => Promise<string> | string;
    ttsEndpoint?: string;
    ttsApikey?: string;
    ttsLang?: string;
    ttsVoice?: string;
    ttsRate?: number;
    ttsPitch?: number;
    ttsVolume?: number;
    lipsyncLang?: string;
    lipsyncModules?: string[];
    modelRoot?: string;
    cameraView?: 'full' | 'mid' | 'upper' | 'head';
    cameraRotateEnable?: boolean;
    cameraPanEnable?: boolean;
    cameraZoomEnable?: boolean;
    avatarMood?: string;
    avatarMute?: boolean;
    [key: string]: any;
  }

  export interface SpeakOptions {
    lipsyncLang?: string;
    ttsLang?: string;
    ttsVoice?: string;
    ttsRate?: number;
    ttsPitch?: number;
    ttsVolume?: number;
    avatarMood?: string;
    avatarMute?: boolean;
    [key: string]: any;
  }

  export class TalkingHead {
    constructor(node: HTMLElement, opt?: TalkingHeadOptions);
    showAvatar(avatar: Avatar, onprogress?: (ev: ProgressEvent) => void): Promise<void>;
    speakText(s: string, opt?: SpeakOptions, onsubtitles?: (node: HTMLElement) => void, excludes?: number[][]): void;
    speakAudio(audio: any, opt?: SpeakOptions, onsubtitles?: (node: HTMLElement) => void): void;
    stopSpeaking(): void;
    pauseSpeaking(): void;
    startSpeaking(force?: boolean): Promise<void>;
    stop(): void;
    start(): void;
    lookAtCamera(t?: number): void;
    lookAt(x: number, y: number, t?: number): void;
    speakWithHands(delay?: number, prob?: number): void;
    setMood(s: string): void;
    getMood(): string;
    getMoodNames(): string[];
    setView(view: string, opt?: any): void;
    getView(): string;
    getViewNames(): string[];
    setLighting(opt?: any): void;
    playAnimation(url: string, onprogress?: (ev: ProgressEvent) => void, dur?: number, ndx?: number, scale?: number): Promise<void>;
    stopAnimation(): void;
    playPose(url: string, onprogress?: (ev: ProgressEvent) => void, dur?: number, ndx?: number, scale?: number): Promise<void>;
    stopPose(): void;
    render(): void;
    onResize(): void;
    [key: string]: any;
  }
}
