// État du lecteur commun aux trois mises en page : chaîne, zapping, pause, son, qualité, pistes, bandeau auto-masqué.
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PlayerStatus, Track } from '@/components/StreamPlayer';
import { availableQualities, pickStream } from '@/services/channel.types';
import { useChannels } from '@/state/ChannelsProvider';
import { playChannel } from '@/utils/navigation';
import { liveOf, progressOf } from '@/utils/program';

const STATUS_LABELS: Record<PlayerStatus, string> = {
  buffering: 'Chargement…',
  playing: 'Au direct',
  error: 'Erreur de lecture',
  'autoplay-muted': 'Son coupé par le navigateur',
};

export function usePlayer(uuid: string, { autoHideMs }: { autoHideMs?: number } = {}) {
  const { channels, byUuid, now, isFavorite, toggleFavorite } = useChannels();
  const channel = byUuid(uuid);

  const [quality, setQuality] = useState('auto');
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [status, setStatus] = useState<{ kind: PlayerStatus; detail?: string }>({ kind: 'buffering' });
  const [tracks, setTracks] = useState<{ audio: Track[]; text: Track[] }>({ audio: [], text: [] });
  const [audioTrack, setAudioTrack] = useState<number | undefined>();
  const [textTrack, setTextTrack] = useState<number | undefined>();

  // Nouvelle chaîne : on repart en lecture, pistes par défaut
  useEffect(() => {
    setPaused(false);
    setStatus({ kind: 'buffering' });
    setTracks({ audio: [], text: [] });
    setAudioTrack(undefined);
    setTextTrack(undefined);
  }, [uuid]);

  // Bandeau de contrôle : masqué après autoHideMs sans interaction (mobile, TV)
  const [chromeVisible, setChromeVisible] = useState(true);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const showChrome = useCallback(() => {
    setChromeVisible(true);
    clearTimeout(hideTimer.current);
    if (autoHideMs) hideTimer.current = setTimeout(() => setChromeVisible(false), autoHideMs);
  }, [autoHideMs]);
  const hideChrome = useCallback(() => {
    clearTimeout(hideTimer.current);
    setChromeVisible(false);
  }, []);
  useEffect(() => {
    showChrome();
    return () => clearTimeout(hideTimer.current);
  }, [showChrome, uuid]);

  const onStatus = useCallback((kind: PlayerStatus, detail?: string) => {
    setStatus(detail !== undefined ? { kind, detail } : { kind });
    if (kind === 'autoplay-muted') setMuted(true);
  }, []);

  const index = channels.findIndex(c => c.uuid === uuid);
  const zap = useCallback(
    (delta: number) => {
      if (!channels.length) return;
      const target = channels[(index + delta + channels.length) % channels.length];
      if (target) playChannel(target, true);
    },
    [channels, index],
  );

  const live = channel ? liveOf(channel, now) : { current: null, next: null };
  const stream = channel ? pickStream(channel.streams, quality) : undefined;

  return {
    channel,
    channels,
    index,
    stream,
    qualities: channel ? availableQualities(channel.streams) : [],
    quality: stream?.quality ?? quality,
    setQuality,
    current: live.current,
    next: live.next,
    progress: progressOf(live.current, now),
    paused,
    togglePause: () => setPaused(p => !p),
    muted,
    toggleMute: () => setMuted(m => !m),
    volume,
    setVolume: (v: number) => {
      setVolume(v);
      if (v > 0) setMuted(false);
    },
    status,
    statusLabel: status.detail ?? (paused ? 'En pause' : STATUS_LABELS[status.kind]),
    onStatus,
    tracks,
    onTracks: setTracks,
    audioTrack,
    setAudioTrack,
    textTrack,
    setTextTrack,
    zapNext: () => zap(1),
    zapPrev: () => zap(-1),
    isFavorite: channel ? isFavorite(channel.uuid) : false,
    toggleFavorite: () => channel && toggleFavorite(channel.uuid),
    chromeVisible,
    showChrome,
    hideChrome,
  };
}

export type PlayerState = ReturnType<typeof usePlayer>;
