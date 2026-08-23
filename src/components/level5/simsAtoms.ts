import { atom } from 'jotai';

export const playerPosAtom = atom<[number, number]>([2, 2]);

export const activeZoneAtom = atom<'HOME' | 'CAREER' | 'HOBBY' | 'COMMUNITY' | 'KIOSK'>('HOME');
