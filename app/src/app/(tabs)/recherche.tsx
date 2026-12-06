// Recherche par nom de chaîne, numéro ou titre du programme en cours
import { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { ChannelGrid } from '@/components/ChannelGrid';
import { ScreenFrame } from '@/components/ScreenFrame';
import { EmptyState, useChannelsStatusView } from '@/components/StatusView';
import { Icon } from '@/components/ui/Icon';
import { useLayoutKind, useTvScale } from '@/hooks/useLayoutKind';
import { useChannels } from '@/state/ChannelsProvider';
import { colors, fonts } from '@/theme';
import { channelNumber, liveOf } from '@/utils/program';

// Recherche insensible à la casse et aux accents
const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

export default function SearchScreen() {
  const status = useChannelsStatusView();
  const { channels, now } = useChannels();
  const params = useLocalSearchParams<{ q?: string }>();
  const [query, setQuery] = useState(params.q ?? '');
  const layout = useLayoutKind();
  const px = useTvScale();
  const size = layout === 'tv' ? px(26) : 15;

  const results = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];
    return channels.filter(ch => {
      const title = liveOf(ch, now).current?.title ?? '';
      return normalize(ch.name).includes(q) || channelNumber(ch) === q || String(ch.number) === q || normalize(title).includes(q);
    });
  }, [channels, now, query]);

  if (status) return status;
  return (
    <ScreenFrame title="Recherche" subtitle={query ? `${results.length} résultat${results.length > 1 ? 's' : ''}` : 'Chaîne, numéro ou programme'}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.7, backgroundColor: colors.surface, borderRadius: size * 0.6, paddingHorizontal: size, marginBottom: size * 1.5, maxWidth: layout === 'mobile' ? undefined : 640 }}>
        <Icon name="search" size={size * 1.2} color={colors.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          autoFocus={layout !== 'tv'}
          placeholder="Rechercher une chaîne"
          placeholderTextColor={colors.textMuted}
          returnKeyType="search"
          autoCorrect={false}
          style={{ flex: 1, paddingVertical: size * 0.8, color: colors.text, fontFamily: fonts.regular, fontSize: size }}
        />
      </View>
      {query && !results.length ? <EmptyState title="Aucun résultat" hint="Essayez un nom de chaîne (ex : arte) ou un numéro (ex : 7)." /> : null}
      <ChannelGrid channels={results} />
    </ScreenFrame>
  );
}
