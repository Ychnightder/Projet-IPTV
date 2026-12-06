// Guide TV : programme en cours et suivant pour chaque chaîne (l'EPG chargé couvre l'heure en cours et la suivante)
import { FlatList, View } from 'react-native';
import { ScreenFrame } from '@/components/ScreenFrame';
import { useChannelsStatusView } from '@/components/StatusView';
import { ChannelLogo } from '@/components/ui/ChannelLogo';
import { Focusable } from '@/components/ui/Focusable';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Txt } from '@/components/ui/Txt';
import { useLayoutKind, useTvScale } from '@/hooks/useLayoutKind';
import type { Channel } from '@/services/channel.types';
import { useChannels } from '@/state/ChannelsProvider';
import { colors } from '@/theme';
import { playChannel } from '@/utils/navigation';
import { channelNumber, formatRange, formatTime, liveOf, progressOf } from '@/utils/program';

export default function GuideScreen() {
  const status = useChannelsStatusView();
  const { channels } = useChannels();
  const layout = useLayoutKind();
  const px = useTvScale();
  const k = layout === 'tv' ? px(150) / 100 : 1;

  if (status) return status;
  return (
    <ScreenFrame title="Guide TV" subtitle="Maintenant et à suivre" scroll={false}>
      <FlatList
        data={channels}
        keyExtractor={c => c.uuid}
        renderItem={({ item, index }) => <GuideRow channel={item} k={k} wide={layout !== 'mobile'} first={index === 0} />}
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: colors.border }} />}
        contentContainerStyle={{ paddingBottom: 40 }}
      />
    </ScreenFrame>
  );
}

function GuideRow({ channel, k, wide, first }: { channel: Channel; k: number; wide: boolean; first: boolean }) {
  const { now } = useChannels();
  const { current, next } = liveOf(channel, now);
  const s = (n: number) => Math.round(n * k);
  return (
    <Focusable
      onPress={() => playChannel(channel)}
      hasTVPreferredFocus={first}
      radius={s(10)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: s(16), paddingVertical: s(12), paddingHorizontal: s(6) }}
    >
      <View style={{ width: s(40) }}>
        <Txt size={s(13)} color={colors.textMuted}>
          {channelNumber(channel)}
        </Txt>
      </View>
      <ChannelLogo channel={channel} width={s(64)} height={s(50)} tile />
      <View style={{ flex: 1, gap: s(4) }}>
        <Txt size={s(15)} weight="medium" numberOfLines={1}>
          {current?.title ?? 'Programme non communiqué'}
        </Txt>
        <Txt size={s(12)} color={colors.textSecondary} numberOfLines={1}>
          {current ? [formatRange(current), current.category].filter(Boolean).join(' · ') : channel.name}
        </Txt>
        <ProgressBar value={progressOf(current, now)} height={s(3)} style={{ marginTop: s(4), maxWidth: s(360) }} />
      </View>
      {wide && next ? (
        <View style={{ flex: 1, gap: s(4) }}>
          <Txt size={s(11)} weight="semibold" color={colors.accent} uppercase tracking={0.8}>
            À suivre · {formatTime(next.start)}
          </Txt>
          <Txt size={s(14)} numberOfLines={1}>
            {next.title}
          </Txt>
        </View>
      ) : null}
    </Focusable>
  );
}
