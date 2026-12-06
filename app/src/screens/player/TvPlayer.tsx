// Maquette « TV · Lecteur immersif » : vidéo plein écran, bandeau (programme, commandes, « Changer de chaîne »).
// Télécommande : bandeau masqué → haut / bas zappent, toute autre touche l'affiche ; Retour masque le bandeau,
// puis quitte le lecteur.
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, FlatList, StyleSheet, useTVEventHandler, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ChannelListItem } from '@/components/ChannelListItem';
import { PlayerVideo } from '@/components/player/PlayerVideo';
import { SettingsPanel } from '@/components/player/SettingsPanel';
import { ChannelLogo } from '@/components/ui/ChannelLogo';
import { Focusable } from '@/components/ui/Focusable';
import { Icon, type IconName } from '@/components/ui/Icon';
import { LiveBadge } from '@/components/ui/LiveBadge';
import { Logo } from '@/components/ui/Logo';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Txt } from '@/components/ui/Txt';
import { useClock } from '@/hooks/useClock';
import { useTvScale } from '@/hooks/useLayoutKind';
import type { PlayerState } from '@/hooks/usePlayer';
import { colors } from '@/theme';
import { playChannel } from '@/utils/navigation';
import { channelNumber, formatRange, formatTime } from '@/utils/program';

export function TvPlayer({ player }: { player: PlayerState }) {
  const px = useTvScale();
  const clock = useClock();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { channel, current, next, chromeVisible, showChrome, hideChrome } = player;
  const visible = chromeVisible || settingsOpen;

  useTVEventHandler(evt => {
    if (!evt?.eventType || evt.eventType === 'blur' || evt.eventType === 'focus') return;
    if (!visible) {
      if (evt.eventType === 'up') return player.zapNext();
      if (evt.eventType === 'down') return player.zapPrev();
      if (evt.eventType === 'playPause') return player.togglePause();
    }
    showChrome(); // toute interaction prolonge l'affichage du bandeau
  });

  const onBack = useCallback(() => {
    if (settingsOpen) {
      setSettingsOpen(false);
      return true;
    }
    if (visible) {
      hideChrome();
      return true;
    }
    return false; // laisse la navigation revenir à l'accueil
  }, [settingsOpen, visible, hideChrome]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', onBack);
    return () => sub.remove();
  }, [onBack]);

  if (!channel) return null;
  const switcher = player.channels;
  const cardW = px(334);
  const gap = px(22);

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <PlayerVideo player={player} />

      {visible ? (
        <View style={StyleSheet.absoluteFill}>
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(0,0,0,0.6)', 'transparent', 'transparent', 'rgba(6,8,12,0.95)']}
            locations={[0, 0.2, 0.45, 0.85]}
            style={StyleSheet.absoluteFill}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: px(80), paddingTop: px(56), gap: px(24) }}>
            <ChannelLogo channel={channel} width={px(130)} height={px(48)} />
            <LiveBadge size={px(16)} />
            <View style={{ flex: 1 }} />
            <Logo size={px(30)} />
            <Txt size={px(30)} weight="medium" style={{ marginLeft: px(24) }}>
              {clock}
            </Txt>
          </View>

          <View style={{ flex: 1 }} />

          <View style={{ paddingHorizontal: px(80) }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: px(40) }}>
              <View style={{ flex: 1, gap: px(8) }}>
                <Txt size={px(20)} color={colors.textSecondary} numberOfLines={1}>
                  {[`${channelNumber(channel)} · ${channel.name}`, current?.category, current ? formatRange(current) : null].filter(Boolean).join('   /   ')}
                </Txt>
                <Txt size={px(48)} weight="semibold" numberOfLines={1} style={{ lineHeight: px(58) }}>
                  {current?.title ?? channel.name}
                </Txt>
              </View>
              {next ? (
                <View style={{ gap: px(6), maxWidth: px(440) }}>
                  <Txt size={px(17)} weight="semibold" uppercase tracking={1}>
                    À suivre · {formatTime(next.start)}
                  </Txt>
                  <Txt size={px(26)} weight="medium" numberOfLines={1}>
                    {next.title}
                  </Txt>
                </View>
              ) : null}
            </View>
            <ProgressBar value={player.progress} height={px(4)} style={{ marginTop: px(20) }} />

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: px(16), marginTop: px(18) }}>
              <TvButton icon={player.paused ? 'play' : 'pause'} label={player.paused ? 'Lecture' : 'Pause'} onPress={player.togglePause} round />
              <TvButton icon={player.muted ? 'volumeOff' : 'volume'} label={player.muted ? 'Activer le son' : 'Couper le son'} onPress={player.toggleMute} />
              <Txt size={px(20)}>{player.statusLabel}</Txt>
              <View style={{ flex: 1 }} />
              <Focusable onPress={() => setSettingsOpen(true)} radius={px(10)} style={{ flexDirection: 'row', alignItems: 'center', gap: px(14), paddingHorizontal: px(12), paddingVertical: px(8) }}>
                <Icon name="subtitles" size={px(28)} color={colors.textSecondary} />
                <Txt size={px(20)} color={colors.textSecondary}>
                  Langues et sous-titres
                </Txt>
                <Icon name="settings" size={px(26)} color={colors.textSecondary} />
              </Focusable>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: px(22), marginBottom: px(16) }}>
              <Txt size={px(24)} weight="semibold">
                Changer de chaîne
              </Txt>
              <Txt size={px(18)} color={colors.textSecondary}>
                {player.index + 1} / {switcher.length}
              </Txt>
            </View>
          </View>

          <FlatList
            horizontal
            data={switcher}
            keyExtractor={c => c.uuid}
            initialScrollIndex={Math.max(0, player.index)}
            getItemLayout={(_, i) => ({ length: cardW + gap, offset: (cardW + gap) * i, index: i })}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: px(80) }}
            renderItem={({ item }) => (
              <View style={{ width: cardW, marginRight: gap, backgroundColor: 'rgba(19,23,34,0.85)', borderRadius: px(14) }}>
                <ChannelListItem
                  channel={item}
                  variant="compact"
                  scale={px(150) / 100}
                  active={item.uuid === channel.uuid}
                  activeLabel="En cours"
                  hasTVPreferredFocus={item.uuid === channel.uuid && !settingsOpen}
                  onFocus={showChrome}
                  onPress={() => (item.uuid === channel.uuid ? hideChrome() : playChannel(item, true))}
                />
              </View>
            )}
          />

          <View style={{ flexDirection: 'row', gap: px(32), paddingHorizontal: px(80), paddingTop: px(18), paddingBottom: px(36) }}>
            <Txt size={px(17)} color={colors.textSecondary}>
              ← → Parcourir
            </Txt>
            <Txt size={px(17)} color={colors.textSecondary}>
              OK Regarder
            </Txt>
            <Txt size={px(17)} color={colors.textSecondary}>
              Retour Masquer le bandeau
            </Txt>
          </View>
        </View>
      ) : null}

      {settingsOpen ? <SettingsPanel player={player} scale={px(150) / 100} onClose={() => setSettingsOpen(false)} /> : null}
    </View>
  );
}

function TvButton({ icon, label, onPress, round }: { icon: IconName; label: string; onPress: () => void; round?: boolean }) {
  const px = useTvScale();
  return (
    <Focusable
      onPress={onPress}
      accessibilityLabel={label}
      radius={px(28)}
      style={[{ width: px(52), height: px(52), alignItems: 'center', justifyContent: 'center' }, round && { backgroundColor: 'rgba(255,255,255,0.12)' }]}
    >
      <Icon name={icon} size={px(26)} />
    </Focusable>
  );
}
