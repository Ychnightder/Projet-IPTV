// Maquette « Mobile · Lecteur paysage » : vidéo plein écran, commandes en surimpression masquées après 4 s.
// Un appui sur la vidéo affiche / masque les commandes.
import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { ChannelListItem } from '@/components/ChannelListItem';
import { PlayerVideo } from '@/components/player/PlayerVideo';
import { PanelFrame, SettingsPanel } from '@/components/player/SettingsPanel';
import { VolumeSlider } from '@/components/player/VolumeSlider';
import { ChannelLogo } from '@/components/ui/ChannelLogo';
import { Focusable } from '@/components/ui/Focusable';
import { Icon } from '@/components/ui/Icon';
import { LiveBadge } from '@/components/ui/LiveBadge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Txt } from '@/components/ui/Txt';
import type { PlayerState } from '@/hooks/usePlayer';
import { colors } from '@/theme';
import { playChannel } from '@/utils/navigation';
import { channelNumber, formatRange, formatTime } from '@/utils/program';

export function MobilePlayer({ player }: { player: PlayerState }) {
  const insets = useSafeAreaInsets();
  const [panel, setPanel] = useState<'channels' | 'settings' | null>(null);
  const { channel, current } = player;
  if (!channel) return null;

  const visible = player.chromeVisible || player.paused || panel !== null;
  const meta = [channelNumber(channel), current?.category, current ? formatRange(current) : null].filter(Boolean).join(' · ');
  const side = Math.max(insets.left, insets.right, 20);

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <PlayerVideo player={player} />
      <Pressable
        style={StyleSheet.absoluteFill}
        accessibilityLabel={visible ? 'Masquer les commandes' : 'Afficher les commandes'}
        onPress={() => (player.chromeVisible ? player.hideChrome() : player.showChrome())}
      />

      {visible ? (
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(0,0,0,0.7)', 'transparent', 'transparent', 'rgba(0,0,0,0.8)']}
            locations={[0, 0.3, 0.6, 1]}
            style={StyleSheet.absoluteFill}
          />

          {/* Haut : retour, chaîne, programme, EN DIRECT, favori */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingTop: Math.max(insets.top, 16), paddingHorizontal: side }}>
            <RoundButton icon="back" label="Retour" onPress={() => router.back()} />
            <ChannelLogo channel={channel} width={64} height={28} />
            <View style={{ flex: 1 }}>
              <Txt size={16} weight="semibold" numberOfLines={1}>
                {current?.title ?? channel.name}
              </Txt>
              <Txt size={11.5} color={colors.textSecondary} numberOfLines={1}>
                {meta}
              </Txt>
            </View>
            <LiveBadge size={10} />
            <IconButton icon={player.isFavorite ? 'heartFilled' : 'heart'} label="Favori" onPress={player.toggleFavorite} color={player.isFavorite ? colors.accent : colors.text} />
          </View>

          {/* Centre : chaîne précédente, pause, chaîne suivante */}
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 36 }} pointerEvents="box-none">
            <RoundButton icon="prev" label="Chaîne précédente" onPress={player.zapPrev} />
            <Focusable
              onPress={() => {
                player.togglePause();
                player.showChrome();
              }}
              radius={34}
              accessibilityLabel={player.paused ? 'Lecture' : 'Pause'}
              style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: 'rgba(242,244,248,0.92)', alignItems: 'center', justifyContent: 'center' }}
            >
              <Icon name={player.paused ? 'play' : 'pause'} size={26} color={colors.bg} />
            </Focusable>
            <RoundButton icon="next" label="Chaîne suivante" onPress={player.zapNext} />
          </View>

          {/* Bas : horaires, avancement, son, chaînes, réglages */}
          <View style={{ paddingHorizontal: side, paddingBottom: Math.max(insets.bottom, 14), gap: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Txt size={11} color={colors.textSecondary}>
                {current ? formatTime(current.start) : ''}
              </Txt>
              <Txt size={11} weight="semibold">
                {player.statusLabel}
              </Txt>
              <Txt size={11} color={colors.textSecondary}>
                {current ? formatTime(current.end) : ''}
              </Txt>
            </View>
            <ProgressBar value={player.progress} height={3} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 4 }}>
              <IconButton icon={player.muted ? 'volumeOff' : 'volume'} label={player.muted ? 'Activer le son' : 'Couper le son'} onPress={player.toggleMute} />
              <VolumeSlider value={player.muted ? 0 : player.volume} onChange={player.setVolume} width={96} />
              <View style={{ flex: 1 }} />
              <Focusable onPress={() => setPanel('channels')} radius={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 6 }}>
                <Icon name="list" size={20} />
                <Txt size={13}>Chaînes</Txt>
              </Focusable>
              <IconButton icon="subtitles" label="Langues, sous-titres et qualité" onPress={() => setPanel('settings')} />
              <IconButton icon="exitFullscreen" label="Quitter le lecteur" onPress={() => router.back()} />
            </View>
          </View>
        </View>
      ) : null}

      {panel === 'settings' ? <SettingsPanel player={player} onClose={() => setPanel(null)} /> : null}
      {panel === 'channels' ? (
        <PanelFrame title="Chaînes" onClose={() => setPanel(null)}>
          <FlatList
            data={player.channels}
            keyExtractor={c => c.uuid}
            initialScrollIndex={Math.max(0, player.index)}
            getItemLayout={(_, i) => ({ length: 78, offset: 78 * i, index: i })}
            renderItem={({ item }) => (
              <View style={{ height: 78 }}>
                <ChannelListItem
                  channel={item}
                  variant="compact"
                  active={item.uuid === channel.uuid}
                  onPress={() => {
                    setPanel(null);
                    playChannel(item, true);
                  }}
                />
              </View>
            )}
          />
        </PanelFrame>
      ) : null}
    </View>
  );
}

function RoundButton({ icon, label, onPress }: { icon: Parameters<typeof Icon>[0]['name']; label: string; onPress: () => void }) {
  return (
    <Focusable
      onPress={onPress}
      radius={24}
      accessibilityLabel={label}
      style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(20,24,34,0.6)', alignItems: 'center', justifyContent: 'center' }}
    >
      <Icon name={icon} size={22} />
    </Focusable>
  );
}

function IconButton({ icon, label, onPress, color }: { icon: Parameters<typeof Icon>[0]['name']; label: string; onPress: () => void; color?: string }) {
  return (
    <Focusable onPress={onPress} radius={8} accessibilityLabel={label} style={{ padding: 6 }}>
      <Icon name={icon} size={22} {...(color ? { color } : {})} />
    </Focusable>
  );
}
