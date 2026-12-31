import { atom } from 'jotai';
import type ShortFeed from '@/types/models/ShortFeed';

export const unreadFeedsAtom = atom<ShortFeed[]>([]);
