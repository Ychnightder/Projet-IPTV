// Lecteur web : lit le flux HLS servi par MediaMTX (backend) avec hls.js, ou en natif sur Safari.
// Metro prend StreamPlayer.native.tsx sur iOS/Android/TV (libVLC + RTSP).
// Pas de contrôles natifs : l'interface du lecteur (maquettes) pilote pause, son et qualité.
import { useEffect, useRef } from 'react';

export type PlayerStatus = 'buffering' | 'playing' | 'error' | 'autoplay-muted';

export interface Track {
  id: number;
  name: string;
}

export interface StreamPlayerProps {
  uri: string;
  paused: boolean;
  muted: boolean;
  volume: number; // 0 à 1
  audioTrack?: number | undefined; // natif uniquement (le flux HLS du backend n'a qu'une piste)
  textTrack?: number | undefined; // natif uniquement, -1 = désactivés
  onStatus: (status: PlayerStatus, detail?: string) => void;
  onTracks?: (tracks: { audio: Track[]; text: Track[] }) => void;
}

interface HlsLike {
  destroy: () => void;
  liveSyncPosition: number | null;
}

export default function StreamPlayer({ uri, paused, muted, volume, onStatus }: StreamPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<HlsLike | null>(null);
  const onStatusRef = useRef(onStatus);
  useEffect(() => {
    onStatusRef.current = onStatus;
  }, [onStatus]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let destroyed = false;
    const report = (s: PlayerStatus, d?: string) => onStatusRef.current(s, d);

    const start = async () => {
      // Import dynamique : hls.js n'est chargé que côté navigateur (pas pendant le rendu serveur)
      const { default: Hls } = await import('hls.js');
      if (destroyed) return;
      if (Hls.isSupported()) {
        const hls = new Hls({ liveDurationInfinity: true });
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) report('error', `Erreur HLS : ${data.details}`);
        });
        hls.loadSource(uri);
        hls.attachMedia(video);
        hlsRef.current = hls;
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = uri; // Safari / iOS : HLS natif
      } else {
        report('error', 'HLS non supporté par ce navigateur');
        return;
      }
      report('buffering');
      try {
        await video.play();
      } catch {
        // Lecture automatique avec son refusée par le navigateur : on relance sans le son
        video.muted = true;
        report('autoplay-muted');
        video.play().catch(e => report('error', `Lecture bloquée : ${e instanceof Error ? e.message : String(e)}`));
      }
    };

    void start();

    return () => {
      destroyed = true;
      hlsRef.current?.destroy();
      hlsRef.current = null;
      video.removeAttribute('src');
      video.load();
    };
  }, [uri]);

  // Pause / reprise : à la reprise on revient au direct (c'est de la TV en direct, pas du différé)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (paused) {
      video.pause();
    } else if (video.paused && video.readyState > 0) {
      const live = hlsRef.current?.liveSyncPosition;
      if (live) video.currentTime = live;
      video.play().catch(() => undefined);
    }
  }, [paused]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = muted;
    video.volume = Math.min(1, Math.max(0, volume));
  }, [muted, volume]);

  return (
    <video
      ref={videoRef}
      playsInline
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', backgroundColor: '#000', objectFit: 'contain' }}
      onPlaying={() => onStatusRef.current('playing')}
      onWaiting={() => onStatusRef.current('buffering')}
      onError={() => onStatusRef.current('error', 'Erreur de lecture')}
    />
  );
}
