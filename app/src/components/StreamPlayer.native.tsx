// Lecteur natif (iOS / Android / TV) : lit directement le flux RTSP de la Freebox avec libVLC.
import { StyleSheet } from 'react-native';
import { VLCPlayer } from 'react-native-vlc-media-player';
import type { StreamPlayerProps } from './StreamPlayer';

export default function StreamPlayer({ uri, onLog }: StreamPlayerProps) {
  return (
    <VLCPlayer
      // key : recrée le lecteur à chaque changement de flux
      key={uri}
      style={StyleSheet.absoluteFill}
      source={{ uri, initType: 2, initOptions: ['--network-caching=1000'] }}
      autoplay
      resizeMode="contain"
      onBuffering={() => onLog('Mise en mémoire tampon…')}
      onPlaying={() => onLog('▶ Lecture en cours')}
      onError={() => onLog('❌ Erreur de lecture')}
      onStopped={() => onLog('■ Arrêté')}
      onEnd={() => onLog('Fin du flux')}
    />
  );
}
