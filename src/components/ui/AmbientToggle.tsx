import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  AMBIENT_AUDIO_AVAILABLE,
  AMBIENT_AUDIO_PATH,
  FEATURES,
} from '../../config/features';

const SESSION_KEY = 'glimmer_ambience_on';

/**
 * Ambient café sound toggle (strictly off by default, loads only on user click,
 * gentle volume fade, pauses on tab hide). Hidden automatically if no CC0 track is supplied.
 */
export function AmbientToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (!FEATURES.ambientMode || !AMBIENT_AUDIO_AVAILABLE) return;

    const onVisibility = () => {
      if (!audioRef.current) return;
      if (document.visibilityState === 'hidden') {
        audioRef.current.pause();
      } else if (on) {
        void audioRef.current.play().catch(() => {});
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      audioRef.current?.pause();
    };
  }, [on]);

  if (!FEATURES.ambientMode || !AMBIENT_AUDIO_AVAILABLE) return null;

  const toggle = async () => {
    if (!audioRef.current) {
      const audio = new Audio(AMBIENT_AUDIO_PATH);
      audio.loop = true;
      audio.volume = 0.28;
      audioRef.current = audio;
    }

    if (on) {
      audioRef.current.pause();
      setOn(false);
      try {
        window.sessionStorage.setItem(SESSION_KEY, '0');
      } catch {
        /* ignore */
      }
    } else {
      try {
        await audioRef.current.play();
        setOn(true);
        window.sessionStorage.setItem(SESSION_KEY, '1');
      } catch {
        setOn(false);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-blush/30 px-3 py-1.5 text-xs font-medium tracking-[0.06em] text-cream uppercase transition-colors hover:border-gold"
    >
      {on ? (
        <Volume2 className="h-3.5 w-3.5 text-gold" />
      ) : (
        <VolumeX className="h-3.5 w-3.5 text-sand/75" />
      )}
      <span>Ambience: {on ? 'On' : 'Off'}</span>
    </button>
  );
}
