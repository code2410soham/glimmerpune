import { createContext, useContext } from 'react';

export interface ManagedEntry {
  id: string;
  video: HTMLVideoElement;
  container: HTMLElement;
  priority: boolean;
  inView: boolean;
  distanceFromCenter: number;
}

export interface VideoManagerContextValue {
  register: (entry: Omit<ManagedEntry, 'inView' | 'distanceFromCenter'>) => void;
  unregister: (id: string) => void;
  setInView: (id: string, inView: boolean) => void;
  autoplayBlocked: boolean;
  unlockAll: () => void;
  prefersReduced: boolean;
  saveData: boolean;
}

export const VideoManagerContext =
  createContext<VideoManagerContextValue | null>(null);

export function useVideoManager() {
  const ctx = useContext(VideoManagerContext);
  if (!ctx) {
    throw new Error('useVideoManager must be used within VideoManagerProvider');
  }
  return ctx;
}
