// Lecteur natif (iOS / Android / TV) : lit directement le flux RTSP de la Freebox avec libVLC.
// Les flux Freebox portent plusieurs pistes audio (VF / VO, audiodescription) et des sous-titres DVB/télétexte.
import { StyleSheet } from 'react-native';
import { VLCPlayer } from 'react-native-vlc-media-player';
import type { StreamPlayerProps } from './StreamPlayer';

export default function StreamPlayer({ uri, paused, muted, volume, audioTrack, textTrack, onStatus, onTracks }: StreamPlayerProps) {
  return (
    <VLCPlayer
      // key : recrée le lecteur à chaque changement de flux
      key={uri}
      style={StyleSheet.absoluteFill}
      source={{ uri, initType: 2, initOptions: ['--network-caching=1000'] }}
      autoplay
      paused={paused}
      muted={muted}
      volume={Math.round(volume * 100)}
      {...(audioTrack !== undefined ? { audioTrack } : {})}
      {...(textTrack !== undefined ? { textTrack } : {})}
      resizeMode="contain"
      onLoad={info => onTracks?.({ audio: info.audioTracks ?? [], text: info.textTracks ?? [] })}
      onBuffering={() => onStatus('buffering')}
      onPlaying={() => onStatus('playing')}
      onError={() => onStatus('error', 'Erreur de lecture')}
    />
  );
}
