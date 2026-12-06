// Carte « chaîne en direct » des maquettes : visuel du programme (logo, EN DIRECT, numéro),
// puis titre, horaires · catégorie et barre de progression.
import { View, type ViewStyle } from 'react-native';
import type { Channel } from '@/services/channel.types';
import { useChannels } from '@/state/ChannelsProvider';
import { colors } from '@/theme';
import { channelNumber, formatRange, liveOf, progressOf } from '@/utils/program';
import { ChannelLogo } from './ui/ChannelLogo';
import { Focusable } from './ui/Focusable';
import { Icon } from './ui/Icon';
import { LiveBadge } from './ui/LiveBadge';
import { ProgressBar } from './ui/ProgressBar';
import { Txt } from './ui/Txt';
import { ProgramArt } from './ProgramArt';

interface ChannelCardProps {
  channel: Channel;
  width: number | `${number}%`;
  imageHeight: number;
  scale?: number; // 1 = tailles de la maquette web ; TV : >1
  showPlay?: boolean;
  onPress: () => void;
  onFocus?: () => void;
  hasTVPreferredFocus?: boolean;
  style?: ViewStyle;
}

export function ChannelCard({ channel, width, imageHeight, scale = 1, showPlay, onPress, onFocus, hasTVPreferredFocus, style }: ChannelCardProps) {
  const { now } = useChannels();
  const { current } = liveOf(channel, now);
  const s = (n: number) => Math.round(n * scale);
  const radius = s(14);

  return (
    <Focusable
      onPress={onPress}
      onFocus={onFocus}
      hasTVPreferredFocus={hasTVPreferredFocus}
      radius={radius + 2}
      accessibilityLabel={`${channel.name}${current ? `, ${current.title}` : ''}`}
      style={[{ width }, style]}
      focusedStyle={{ transform: [{ scale: 1.03 }] }}
    >
      <ProgramArt channel={channel} program={current} style={{ height: imageHeight, borderRadius: radius }}>
        <View style={{ flex: 1, padding: s(12), justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <ChannelLogo channel={channel} width={s(90)} height={s(30)} />
            {current ? <LiveBadge size={s(10)} /> : null}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
            <Txt size={s(12)} weight="medium">
              {channelNumber(channel)}
            </Txt>
            {showPlay ? (
              <View style={{ width: s(34), height: s(34), borderRadius: s(17), backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="play" size={s(14)} />
              </View>
            ) : null}
          </View>
        </View>
      </ProgramArt>
      <View style={{ paddingTop: s(10), gap: s(4) }}>
        <Txt size={s(15)} weight="semibold" numberOfLines={1}>
          {current?.title ?? channel.name}
        </Txt>
        <Txt size={s(12.5)} color={colors.textSecondary} numberOfLines={1}>
          {current ? [formatRange(current), current.category].filter(Boolean).join(' · ') : 'Programme non communiqué'}
        </Txt>
        <ProgressBar value={progressOf(current, now)} height={s(3)} style={{ marginTop: s(6) }} />
      </View>
    </Focusable>
  );
}
