// Lecteur web : lit le flux HLS servi par MediaMTX (backend) avec hls.js, ou en natif sur Safari.
// Metro prend StreamPlayer.native.tsx sur iOS/Android/TV (libVLC + RTSP).
import { useEffect, useRef } from 'react';

export interface StreamPlayerProps {
  uri: string;
  onLog: (msg: string) => void;
}

export default function StreamPlayer({ uri, onLog }: StreamPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    let destroyed = false;
    let destroyHls: (() => void) | undefined;

    const start = async () => {
      // Import dynamique : hls.js n'est chargé que côté navigateur (pas pendant le rendu serveur)
      const { default: Hls } = await import('hls.js');
      if (destroyed) return;
      if (Hls.isSupported()) {
        const hls = new Hls();
        hls.on(Hls.Events.ERROR, (_event, data) => {
          if (data.fatal) onLog(`❌ Erreur HLS : ${data.details}`);
        });
        hls.loadSource(uri);
        hls.attachMedia(video);
        destroyHls = () => hls.destroy();
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = uri; // Safari / iOS : HLS natif
      } else {
        onLog('❌ HLS non supporté par ce navigateur');
        return;
      }
      // Le navigateur bloque la lecture auto avec son sans interaction préalable ; ici elle suit un clic sur une chaîne
      video.play().catch(e => onLog(`Lecture bloquée : ${e instanceof Error ? e.message : String(e)}`));
    };

    void start(); // « Mise en mémoire tampon » est loggé par onWaiting

    return () => {
      destroyed = true;
      destroyHls?.();
      video.removeAttribute('src');
      video.load();
    };
  }, [uri, onLog]);

  return (
    <video
      ref={videoRef}
      controls
      playsInline
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', backgroundColor: '#000' }}
      onPlaying={() => onLog('▶ Lecture en cours')}
      onWaiting={() => onLog('Mise en mémoire tampon…')}
      onError={() => onLog('❌ Erreur de lecture')}
    />
  );
}
