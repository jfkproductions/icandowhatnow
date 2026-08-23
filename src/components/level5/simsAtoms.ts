import { atom } from 'jotai';

export type SimsZone = 'HOME' | 'CAREER' | 'HOBBY' | 'COMMUNITY' | 'KIOSK';

export const playerPosAtom = atom<[number, number]>([2, 2]);

export const activeZoneAtom = atom<SimsZone>('HOME');

export const walkingAtom = atom<boolean>(false);
