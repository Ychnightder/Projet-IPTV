// Maquette « TV · Accueil » : le bandeau suit la carte sélectionnée à la télécommande,
// puis une rangée « Vos favoris » et une rangée par catégorie.
import { useMemo, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChannelCard } from '@/components/ChannelCard';
import { ProgramArt } from '@/components/ProgramArt';
import { ConnectionStatus } from '@/components/shell/Sidebar';
import { ChannelLogo } from '@/components/ui/ChannelLogo';
import { Focusable } from '@/components/ui/Focusable';
import { LiveBadge } from '@/components/ui/LiveBadge';
import { Txt } from '@/components/ui/Txt';
import { useTvScale } from '@/hooks/useLayoutKind';
import { CATEGORIES, inCategory } from '@/services/categories';
import type { Channel } from '@/services/channel.types';
import { useChannels, useFavoriteChannels } from '@/state/ChannelsProvider';
import { colors } from '@/theme';
import { playChannel } from '@/utils/navigation';
import { durationLabel, formatTime, isMainChannel, liveOf } from '@/utils/program';

export function TvHome() {
  const px = useTvScale();
  const { channels, now } = useChannels();
  const favorites = useFavoriteChannels();
  const [featuredUuid, setFeaturedUuid] = useState<string | undefined>();
  const [favIndex, setFavIndex] = useState(0);

  const featured = channels.find(c => c.uuid === featuredUuid) ?? favorites.list[0] ?? channels[0];
  const rows = useMemo(
    () =>
      CATEGORIES.map(cat => ({ cat, list: channels.filter(ch => isMainChannel(ch) && inCategory(liveOf(ch, now).current, cat.id)).slice(0, 12) })).filter(
        r => r.list.length,
      ),
    [channels, now],
  );
  const cardScale = px(160) / 100;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      {featured ? <TvHeroBackground channel={featured} /> : null}
      <ScrollView contentContainerStyle={{ paddingTop: px(130), paddingBottom: px(60) }}>
        {featured ? <TvHeroText channel={featured} /> : null}

        <RowHeader title={favorites.isSuggestion ? 'À la une' : 'Vos favoris'} right={`${favIndex + 1} / ${favorites.list.length}`} />
        <FlatList
          horizontal
          data={favorites.list}
          keyExtractor={c => c.uuid}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: px(80), gap: px(24), paddingVertical: px(8) }}
          renderItem={({ item, index }) => (
            <ChannelCard
              channel={item}
              width={px(422)}
              imageHeight={px(178)}
              scale={cardScale}
              showPlay
              hasTVPreferredFocus={index === 0}
              onFocus={() => {
                setFeaturedUuid(item.uuid);
                setFavIndex(index);
              }}
              onPress={() => playChannel(item)}
            />
          )}
        />

        {rows.map(({ cat, list }) => (
          <View key={cat.id}>
            <RowHeader title={cat.label} right={`${list.length} en direct`} />
            <FlatList
              horizontal
              data={list}
              keyExtractor={c => c.uuid}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: px(80), gap: px(24), paddingVertical: px(8) }}
              renderItem={({ item }) => <WideCard channel={item} onFocus={() => setFeaturedUuid(item.uuid)} />}
            />
          </View>
        ))}

        <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: px(80), marginTop: px(32), gap: px(28) }}>
          <ConnectionStatus size={px(16)} />
          <View style={{ flex: 1 }} />
          <Txt size={px(16)} color={colors.textSecondary}>
            ← → Parcourir
          </Txt>
          <Txt size={px(16)} color={colors.textSecondary}>
            OK Regarder
          </Txt>
        </View>
      </ScrollView>
    </View>
  );
}

function TvHeroBackground({ channel }: { channel: Channel }) {
  const px = useTvScale();
  const { now } = useChannels();
  const { current } = liveOf(channel, now);
  return (
    <View style={[StyleSheet.absoluteFill, { height: px(860) }]} pointerEvents="none">
      <ProgramArt channel={channel} program={current} blur={8} shade="hero-left" style={StyleSheet.absoluteFill}>
        <LinearGradient colors={['transparent', colors.bg]} start={{ x: 0, y: 0.45 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
      </ProgramArt>
    </View>
  );
}

function TvHeroText({ channel }: { channel: Channel }) {
  const px = useTvScale();
  const { now } = useChannels();
  const { current } = liveOf(channel, now);
  const meta = current ? [current.category, durationLabel(current)].filter(Boolean).join(' · ') : '';
  return (
    <View style={{ paddingHorizontal: px(80), gap: px(16), height: px(300), maxWidth: px(1200) }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: px(20) }}>
        <ChannelLogo channel={channel} width={px(110)} height={px(44)} />
        {current ? <LiveBadge size={px(16)} /> : null}
        {meta ? (
          <Txt size={px(20)} color={colors.textSecondary}>
            {meta}
          </Txt>
        ) : null}
      </View>
      <Txt size={px(64)} weight="semibold" numberOfLines={1} style={{ lineHeight: px(76) }}>
        {current?.title ?? channel.name}
      </Txt>
      {current?.subtitle || current?.description ? (
        <Txt size={px(22)} color={colors.textSecondary} numberOfLines={1}>
          {current.subtitle ?? current.description}
        </Txt>
      ) : null}
      {current ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: px(24) }}>
          <Txt size={px(20)}>
            {formatTime(current.start)} — {formatTime(current.end)}
          </Txt>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: px(10) }}>
            <View style={{ borderWidth: 1, borderColor: colors.textSecondary, borderRadius: px(6), paddingHorizontal: px(6), paddingVertical: px(2) }}>
              <Txt size={px(13)} weight="bold">
                OK
              </Txt>
            </View>
            <Txt size={px(20)}>pour regarder</Txt>
          </View>
        </View>
      ) : null}
    </View>
  );
}

function RowHeader({ title, right }: { title: string; right?: string }) {
  const px = useTvScale();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', paddingHorizontal: px(80), marginTop: px(32), marginBottom: px(14) }}>
      <Txt size={px(30)} weight="semibold">
        {title}
      </Txt>
      {right ? (
        <Txt size={px(18)} color={colors.textSecondary}>
          {right}
        </Txt>
      ) : null}
    </View>
  );
}

// Carte large à texte incrusté (rangées par catégorie)
function WideCard({ channel, onFocus }: { channel: Channel; onFocus: () => void }) {
  const px = useTvScale();
  const { now } = useChannels();
  const { current } = liveOf(channel, now);
  return (
    <Focusable onPress={() => playChannel(channel)} onFocus={onFocus} radius={px(16)} focusedStyle={{ transform: [{ scale: 1.03 }] }}>
      <ProgramArt channel={channel} program={current} shade="full" style={{ width: px(422), height: px(146), borderRadius: px(14) }}>
        <View style={{ flex: 1, padding: px(20), justifyContent: 'space-between' }}>
          <Txt size={px(13)} weight="bold" uppercase tracking={1}>
            En direct
          </Txt>
          <View>
            <Txt size={px(24)} weight="semibold" numberOfLines={1}>
              {current?.title ?? channel.name}
            </Txt>
            <Txt size={px(17)} color={colors.textSecondary} numberOfLines={1}>
              {channel.name}
            </Txt>
          </View>
        </View>
      </ProgramArt>
    </Focusable>
  );
}
