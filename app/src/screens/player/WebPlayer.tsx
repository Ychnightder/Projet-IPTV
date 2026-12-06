// Maquette « Web · Lecteur » : barre latérale, vidéo + commandes, fiche du programme, « À suivre »,
// panneau « En direct » à droite et « Ailleurs, en ce moment » en bas.
import { useMemo, useRef, useState, type ComponentRef } from 'react';
import { FlatList, ScrollView, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { ChannelCard } from '@/components/ChannelCard';
import { ChannelListItem } from '@/components/ChannelListItem';
import { PlayerVideo } from '@/components/player/PlayerVideo';
import { SettingsPanel } from '@/components/player/SettingsPanel';
import { VolumeSlider } from '@/components/player/VolumeSlider';
import { Sidebar, SIDEBAR_WIDTH } from '@/components/shell/Sidebar';
import { HOME_HREF } from '@/components/shell/nav';
import { ChannelLogo } from '@/components/ui/ChannelLogo';
import { Focusable } from '@/components/ui/Focusable';
import { Icon, type IconName } from '@/components/ui/Icon';
import { LiveBadge } from '@/components/ui/LiveBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Txt } from '@/components/ui/Txt';
import type { PlayerState } from '@/hooks/usePlayer';
import { colors } from '@/theme';
import { playChannel } from '@/utils/navigation';
import { channelNumber, durationLabel, formatRange, formatTime, isMainChannel, liveOf } from '@/utils/program';
import { supportsFullscreen, toggleFullscreen } from '@/utils/fullscreen';
import { useChannels } from '@/state/ChannelsProvider';

const PAD = 40;
const SIDE_PANEL = 306;

export function WebPlayer({ player }: { player: PlayerState }) {
  const { width } = useWindowDimensions();
  const { now } = useChannels();
  const videoBox = useRef<ComponentRef<typeof View>>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const { channel, current, next } = player;

  const contentWidth = Math.min(width - SIDEBAR_WIDTH - PAD * 2, 1400);
  const mainWidth = contentWidth - SIDE_PANEL - 24;
  const videoHeight = Math.round((mainWidth * 9) / 16);

  // « Ailleurs, en ce moment » : trois autres chaînes avec un programme illustré
  const elsewhere = useMemo(() => {
    const seen = new Set<string>([current?.title ?? '']);
    return player.channels
      .filter(c => {
        const title = liveOf(c, now).current?.imageUrl ? liveOf(c, now).current?.title : undefined;
        if (c.uuid === channel?.uuid || !isMainChannel(c) || !title || seen.has(title)) return false;
        seen.add(title);
        return true;
      })
      .slice(0, 3);
  }, [player.channels, channel?.uuid, current?.title, now]);

  if (!channel) return null;
  const meta = current ? [current.category, formatRange(current), durationLabel(current)].filter(Boolean).join(' · ') : '';

  return (
    <View style={{ flex: 1, flexDirection: 'row', backgroundColor: colors.bg }}>
      <Sidebar />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: PAD, paddingTop: 28, width: contentWidth + PAD * 2 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Focusable
            onPress={() => (router.canGoBack() ? router.back() : router.navigate(HOME_HREF))}
            radius={8}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 4 }}
          >
            <Icon name="arrowLeft" size={18} color={colors.textSecondary} />
            <Txt size={14} color={colors.textSecondary}>
              Toutes les chaînes
            </Txt>
          </Focusable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="cast" size={18} color={colors.textSecondary} />
            <Txt size={13} color={colors.textSecondary}>
              Lecture sur cet appareil
            </Txt>
          </View>
        </View>

        <View style={{ flexDirection: 'row', gap: 24, alignItems: 'flex-start' }}>
          {/* Colonne principale */}
          <View style={{ width: mainWidth }}>
            <View ref={videoBox} style={{ height: videoHeight, borderRadius: 16, overflow: 'hidden', backgroundColor: '#000' }}>
              <PlayerVideo player={player} />
              <LinearGradient
                pointerEvents="none"
                colors={['rgba(0,0,0,0.55)', 'transparent', 'transparent', 'rgba(0,0,0,0.85)']}
                locations={[0, 0.25, 0.6, 1]}
                style={{ position: 'absolute', inset: 0 } as object}
              />
              <View pointerEvents="box-none" style={{ position: 'absolute', top: 20, left: 22, right: 22, flexDirection: 'row', justifyContent: 'space-between' }}>
                <ChannelLogo channel={channel} width={80} height={32} />
                <LiveBadge size={10} />
              </View>
              <View style={{ position: 'absolute', left: 22, right: 22, bottom: 18, gap: 10 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Txt size={11.5} color={colors.textSecondary}>
                    {current ? formatTime(current.start) : ''}
                  </Txt>
                  <Txt size={11.5} color={colors.textSecondary}>
                    {current ? formatTime(current.end) : ''}
                  </Txt>
                </View>
                <ProgressBar value={player.progress} height={3} />
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
                  <CtrlButton icon={player.paused ? 'play' : 'pause'} label={player.paused ? 'Lecture' : 'Pause'} onPress={player.togglePause} size={24} />
                  <CtrlButton icon={player.muted ? 'volumeOff' : 'volume'} label={player.muted ? 'Activer le son' : 'Couper le son'} onPress={player.toggleMute} />
                  <VolumeSlider value={player.muted ? 0 : player.volume} onChange={player.setVolume} width={76} />
                  <Txt size={12} color={player.status.kind === 'error' ? colors.danger : colors.text}>
                    {player.statusLabel}
                  </Txt>
                  <View style={{ flex: 1 }} />
                  <CtrlButton icon="settings" label="Qualité" onPress={() => setSettingsOpen(o => !o)} />
                  {supportsFullscreen ? <CtrlButton icon="fullscreen" label="Plein écran" onPress={() => toggleFullscreen(videoBox.current)} /> : null}
                </View>
              </View>
              {settingsOpen ? <SettingsPanel player={player} onClose={() => setSettingsOpen(false)} /> : null}
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 22 }}>
              <Txt size={13} weight="semibold">
                {channelNumber(channel)} · {channel.name}
              </Txt>
              <Txt size={12.5} color={colors.textSecondary}>
                {meta}
              </Txt>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 20, marginTop: 10 }}>
              <Txt size={30} weight="semibold" style={{ flex: 1, lineHeight: 38 }}>
                {current?.title ?? channel.name}
              </Txt>
              <Focusable
                onPress={player.toggleFavorite}
                radius={10}
                accessibilityState={{ selected: player.isFavorite }}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: player.isFavorite ? colors.accentSoft : colors.surfaceAlt, paddingHorizontal: 18, paddingVertical: 11 }}
              >
                <Icon name={player.isFavorite ? 'heartFilled' : 'heart'} size={18} color={player.isFavorite ? colors.accent : colors.text} />
                <Txt size={14} weight="semibold">
                  Favori
                </Txt>
              </Focusable>
            </View>
            {current?.subtitle || current?.description ? (
              <Txt size={14} color={colors.textSecondary} numberOfLines={4} style={{ marginTop: 14, lineHeight: 22 }}>
                {[current.subtitle, current.description].filter(Boolean).join(' — ')}
              </Txt>
            ) : null}
            {next ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 20, backgroundColor: colors.surface, borderRadius: 10, paddingHorizontal: 16, paddingVertical: 14 }}>
                <Txt size={12.5} weight="semibold" color={colors.accent} uppercase>
                  À suivre · {formatTime(next.start)}
                </Txt>
                <Txt size={14} weight="medium" numberOfLines={1} style={{ flexShrink: 1 }}>
                  {next.title}
                </Txt>
                <Txt size={12.5} color={colors.textSecondary}>
                  {[next.category, durationLabel(next)].filter(Boolean).join(' · ')}
                </Txt>
              </View>
            ) : null}
          </View>

          {/* Panneau « En direct » */}
          <View style={{ width: SIDE_PANEL, height: videoHeight + 190, backgroundColor: colors.surface, borderRadius: 16, paddingTop: 20, paddingHorizontal: 10 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 8, marginBottom: 12 }}>
              <Txt size={20} weight="semibold">
                En direct
              </Txt>
              <Txt size={12.5} color={colors.textSecondary}>
                {player.channels.length} chaînes
              </Txt>
            </View>
            <FlatList
              data={player.channels}
              keyExtractor={c => c.uuid}
              initialScrollIndex={Math.max(0, player.index)}
              getItemLayout={(_, i) => ({ length: 84, offset: 84 * i, index: i })}
              renderItem={({ item }) => (
                <View style={{ height: 84 }}>
                  <ChannelListItem channel={item} variant="compact" active={item.uuid === channel.uuid} onPress={() => playChannel(item, true)} />
                </View>
              )}
            />
          </View>
        </View>

        {elsewhere.length ? (
          <>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 44, marginBottom: 16 }}>
              <Txt size={22} weight="semibold">
                Ailleurs, en ce moment
              </Txt>
              <Focusable onPress={() => router.navigate(HOME_HREF)} radius={6} ring={false} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Txt size={13} color={colors.textSecondary}>
                  Explorer les chaînes
                </Txt>
                <Icon name="arrowRight" size={14} color={colors.textSecondary} />
              </Focusable>
            </View>
            <View style={{ flexDirection: 'row', gap: 20 }}>
              {elsewhere.map(c => {
                const w = Math.floor((contentWidth - 40) / 3);
                return <ChannelCard key={c.uuid} channel={c} width={w} imageHeight={Math.round(w * 0.38)} onPress={() => playChannel(c, true)} />;
              })}
            </View>
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

function CtrlButton({ icon, label, onPress, size = 20 }: { icon: IconName; label: string; onPress: () => void; size?: number }) {
  return (
    <Focusable onPress={onPress} radius={8} accessibilityLabel={label} style={{ padding: 4 }}>
      <Icon name={icon} size={size} />
    </Focusable>
  );
}
