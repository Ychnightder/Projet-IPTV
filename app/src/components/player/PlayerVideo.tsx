// Branche le StreamPlayer (web : HLS, natif : RTSP) sur l'état du lecteur
import StreamPlayer from '@/components/StreamPlayer';
import type { PlayerState } from '@/hooks/usePlayer';

export function PlayerVideo({ player }: { player: PlayerState }) {
  if (!player.stream) return null;
  return (
    <StreamPlayer
      uri={player.stream.url}
      paused={player.paused}
      muted={player.muted}
      volume={player.volume}
      audioTrack={player.audioTrack}
      textTrack={player.textTrack}
      onStatus={player.onStatus}
      onTracks={player.onTracks}
    />
  );
}
