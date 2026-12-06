// Maquette « Web · Accueil » : salutation, recherche, bandeau du programme à la une, grille « En direct »
import { useMemo, useState } from 'react';
import { ScrollView, TextInput, useWindowDimensions, View } from 'react-native';
import { router } from 'expo-router';
import { CategoryChips } from '@/components/CategoryChips';
import { ChannelCard } from '@/components/ChannelCard';
import { ProgramArt } from '@/components/ProgramArt';
import { EmptyState } from '@/components/StatusView';
import { SIDEBAR_WIDTH } from '@/components/shell/Sidebar';
import { NAV } from '@/components/shell/nav';
import { ChannelLogo } from '@/components/ui/ChannelLogo';
import { Focusable } from '@/components/ui/Focusable';
import { Icon } from '@/components/ui/Icon';
import { LiveBadge } from '@/components/ui/LiveBadge';
import { Txt } from '@/components/ui/Txt';
import { useClock } from '@/hooks/useClock';
import { categoryById, inCategory } from '@/services/categories';
import { SOURCE_LABEL } from '@/services/channels';
import { useChannels, useFavoriteChannels } from '@/state/ChannelsProvider';
import { colors } from '@/theme';
import { playChannel } from '@/utils/navigation';
import { durationLabel, formatTime, greeting, isMainChannel, liveOf } from '@/utils/program';

const PAD = 40;
const GAP = 20;

interface Props {
  category: string | undefined;
  onCategoryChange: (id: string | undefined) => void;
}

export function WebHome({ category, onCategoryChange }: Props) {
  const { channels, now, profileName } = useChannels();
  const favorites = useFavoriteChannels();
  const clock = useClock();
  const { width } = useWindowDimensions();
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () => channels.filter(ch => isMainChannel(ch) && inCategory(liveOf(ch, now).current, category)),
    [channels, now, category],
  );
  // À la une : premier favori (ou suggestion) avec un programme illustré
  const featured = favorites.list.find(c => liveOf(c, now).current?.imageUrl) ?? favorites.list[0] ?? channels[0];

  const contentWidth = Math.min(width - SIDEBAR_WIDTH - PAD * 2, 1400);
  const columns = contentWidth >= 1000 ? 3 : 2;
  const cardWidth = Math.floor((contentWidth - GAP * (columns - 1)) / columns);

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: PAD, paddingTop: 32, width: contentWidth + PAD * 2 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <View style={{ gap: 6 }}>
          <Txt size={11} weight="medium" color={colors.textSecondary} uppercase tracking={2}>
            Votre télévision, chez vous
          </Txt>
          <Txt size={26} weight="semibold">
            {greeting()}
            {profileName ? `, ${profileName}` : ''}.
          </Txt>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 24 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, width: 240, backgroundColor: colors.surface, borderRadius: 8, paddingHorizontal: 14 }}>
            <Icon name="search" size={18} color={colors.textSecondary} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={() => router.navigate({ pathname: '/recherche', params: { q: query } })}
              placeholder="Rechercher une chaîne"
              placeholderTextColor={colors.textMuted}
              style={{ flex: 1, paddingVertical: 11, color: colors.text, fontFamily: 'Inter_400Regular', fontSize: 13, outlineStyle: 'none' } as object}
            />
          </View>
          <Txt size={14} color={colors.textSecondary}>
            {clock}
          </Txt>
        </View>
      </View>

      {featured ? <Hero channelUuid={featured.uuid} /> : null}

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 36, marginBottom: 16 }}>
        <Txt size={22} weight="semibold">
          {categoryById(category)?.label ?? 'En direct'}
        </Txt>
        <Txt size={12.5} color={colors.textSecondary}>
          {filtered.length} chaînes · {SOURCE_LABEL}
        </Txt>
      </View>
      <View style={{ marginBottom: 20 }}>
        <CategoryChips value={category} onChange={onCategoryChange} allLabel="Toutes les chaînes" />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, rowGap: 28 }}>
        {filtered.map(ch => (
          <ChannelCard key={ch.uuid} channel={ch} width={cardWidth} imageHeight={Math.round(cardWidth * 0.38)} onPress={() => playChannel(ch)} />
        ))}
      </View>
      {!filtered.length ? <EmptyState title="Aucune chaîne dans cette catégorie" hint="Le filtre se base sur le programme en cours." /> : null}
    </ScrollView>
  );
}

function Hero({ channelUuid }: { channelUuid: string }) {
  const { byUuid, now } = useChannels();
  const channel = byUuid(channelUuid);
  if (!channel) return null;
  const { current } = liveOf(channel, now);
  const meta = current ? [current.category, durationLabel(current)].filter(Boolean).join(' · ') : '';

  return (
    <ProgramArt channel={channel} program={current} blur={6} shade="hero-left" style={{ borderRadius: 16, height: 324 }}>
      <View style={{ flex: 1, paddingHorizontal: 32, justifyContent: 'center', gap: 16, maxWidth: 640 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <ChannelLogo channel={channel} width={70} height={30} />
          {current ? <LiveBadge size={10} /> : null}
          {meta ? (
            <Txt size={12.5} color={colors.textSecondary}>
              {meta}
            </Txt>
          ) : null}
        </View>
        <Txt size={40} weight="semibold" numberOfLines={2} style={{ lineHeight: 46 }}>
          {current?.title ?? channel.name}
        </Txt>
        {current?.subtitle || current?.description ? (
          <Txt size={13.5} color={colors.textSecondary} numberOfLines={2}>
            {current.subtitle ?? current.description}
          </Txt>
        ) : null}
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 6 }}>
          <Focusable
            onPress={() => playChannel(channel)}
            radius={8}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.accent, paddingHorizontal: 20, paddingVertical: 12 }}
          >
            <Icon name="play" size={16} />
            <Txt size={14} weight="semibold">
              Regarder le direct
            </Txt>
          </Focusable>
          <Focusable
            onPress={() => router.navigate(NAV.favorites.href)}
            radius={8}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(26,31,43,0.85)', paddingHorizontal: 20, paddingVertical: 12 }}
          >
            <Icon name="heart" size={16} />
            <Txt size={14} weight="semibold">
              Mes favoris
            </Txt>
          </Focusable>
        </View>
      </View>
      {current ? (
        <Txt size={12.5} style={{ position: 'absolute', right: 24, bottom: 24 }}>
          {formatTime(current.start)} — {formatTime(current.end)}
        </Txt>
      ) : null}
    </ProgramArt>
  );
}
