// Ligne de chaîne compacte : logo en vignette, « 07 · arte », titre du programme, avancement.
// variant "row" : liste mobile (horaires + EN DIRECT + chevron) ; "compact" : panneau latéral web et bandeau TV.
import { View } from 'react-native';
import type { Channel } from '@/services/channel.types';
import { useChannels } from '@/state/ChannelsProvider';
import { colors } from '@/theme';
import { channelNumber, formatRange, liveOf, progressOf } from '@/utils/program';
import { ChannelLogo } from './ui/ChannelLogo';
import { Focusable } from './ui/Focusable';
import { Icon } from './ui/Icon';
import { ProgressBar } from './ui/ProgressBar';
import { Txt } from './ui/Txt';

interface ChannelListItemProps {
  channel: Channel;
  variant: 'row' | 'compact';
  active?: boolean;
  scale?: number;
  onPress: () => void;
  onFocus?: () => void;
  hasTVPreferredFocus?: boolean;
  activeLabel?: string; // ex: "EN COURS" dans le bandeau TV
}

export function ChannelListItem({ channel, variant, active, scale = 1, onPress, onFocus, hasTVPreferredFocus, activeLabel }: ChannelListItemProps) {
  const { now } = useChannels();
  const { current } = liveOf(channel, now);
  const s = (n: number) => Math.round(n * scale);
  const meta = `${channelNumber(channel)} · ${channel.name}`;

  if (variant === 'row') {
    return (
      <Focusable
        onPress={onPress}
        onFocus={onFocus}
        hasTVPreferredFocus={hasTVPreferredFocus}
        radius={10}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, paddingHorizontal: 4 }}
        accessibilityLabel={`${channel.name}${current ? `, ${current.title}` : ''}`}
      >
        <ChannelLogo channel={channel} width={66} height={52} tile />
        <View style={{ flex: 1, gap: 3 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
            <Txt size={11} color={colors.textMuted} numberOfLines={1} style={{ flexShrink: 1 }}>
              {meta}
            </Txt>
            {current ? (
              <Txt size={10} weight="bold" color={colors.accent} uppercase tracking={0.5}>
                En direct
              </Txt>
            ) : null}
          </View>
          <Txt size={15} weight="medium" numberOfLines={1}>
            {current?.title ?? channel.name}
          </Txt>
          {current ? (
            <Txt size={11} color={colors.textMuted}>
              {formatRange(current)}
            </Txt>
          ) : null}
        </View>
        <Icon name="chevronRight" size={20} color={colors.textSecondary} />
      </Focusable>
    );
  }

  return (
    <Focusable
      onPress={onPress}
      onFocus={onFocus}
      hasTVPreferredFocus={hasTVPreferredFocus}
      radius={s(12)}
      style={[
        { flexDirection: 'row', alignItems: 'center', gap: s(12), padding: s(10) },
        active && { backgroundColor: colors.accentSoft, borderColor: colors.accent },
      ]}
      accessibilityLabel={`${channel.name}${current ? `, ${current.title}` : ''}`}
      accessibilityState={{ selected: !!active }}
    >
      <ChannelLogo channel={channel} width={s(66)} height={s(54)} tile />
      <View style={{ flex: 1, gap: s(4) }}>
        <Txt size={s(11)} color={active ? colors.accent : colors.textMuted} numberOfLines={1}>
          {active && activeLabel ? `${channelNumber(channel)} · ${activeLabel}` : meta}
        </Txt>
        <Txt size={s(13)} weight="medium" numberOfLines={2}>
          {current?.title ?? channel.name}
        </Txt>
        <ProgressBar value={progressOf(current, now)} height={s(3)} style={{ marginTop: s(4) }} />
      </View>
    </Focusable>
  );
}
