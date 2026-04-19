import { create } from 'zustand';
import type { Station, Track, RadioState } from '../types';

interface RadioStore extends RadioState {
  setStation: (station: Station | null) => void;
  setCurrentTrack: (track: Track | null) => void;
  addToQueue: (track: Track) => void;
  removeFromQueue: (trackId: string) => void;
  clearQueue: () => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setVolume: (volume: number) => void;
  setIsLoading: (isLoading: boolean) => void;
}

export const useRadioStore = create<RadioStore>((set) => ({
  currentStation: null,
  currentTrack: null,
  queue: [],
  isPlaying: false,
  volume: 0.8,
  isLoading: false,

  setStation: (station) => set({ currentStation: station }),
  setCurrentTrack: (track) => set({ currentTrack: track }),
  addToQueue: (track) => set((state) => ({ queue: [...state.queue, track] })),
  removeFromQueue: (trackId) =>
    set((state) => ({ queue: state.queue.filter((t) => t.id !== trackId) })),
  clearQueue: () => set({ queue: [] }),
  setIsPlaying: (isPlaying) => set({ isPlaying }),
  setVolume: (volume) => set({ volume }),
  setIsLoading: (isLoading) => set({ isLoading }),
}));