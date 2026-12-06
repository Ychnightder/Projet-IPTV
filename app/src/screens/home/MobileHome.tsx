// Maquette « Mobile · Accueil » : en-tête, carrousel des favoris, liste « En direct » filtrable
import { useMemo } from 'react';
import { FlatList, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CategoryChips } from '@/components/CategoryChips';
import { ChannelCard } from '@/components/ChannelCard';
import { ChannelListItem } from '@/components/ChannelListItem';
import { EmptyState } from '@/components/StatusView';
import { ConnectionStatus } from '@/components/shell/Sidebar';
import { NAV, initialOf } from '@/components/shell/nav';
import { Focusable } from '@/components/ui/Focusable';
import { Logo } from '@/components/ui/Logo';
import { Txt } from '@/components/ui/Txt';
import { inCategory } from '@/services/categories';
import { useChannels, useFavoriteChannels } from '@/state/ChannelsProvider';
import { colors } from '@/theme';
import { playChannel } from '@/utils/navigation';
import { isMainChannel, liveOf } from '@/utils/program';

interface Props {
  category: string | undefined;
  onCategoryChange: (id: string | undefined) => void;
}

export function MobileHome({ category, onCategoryChange }: Props) {
  const { channels, now, profileName } = useChannels();
  const favorites = useFavoriteChannels();
  const filtered = useMemo(
    () => channels.filter(ch => isMainChannel(ch) && inCategory(liveOf(ch, now).current, category)),
    [channels, now, category],
  );

  const header = (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12 }}>
        <View style={{ gap: 10 }}>
          <Logo size={30} />
          <ConnectionStatus />
        </View>
        <Focusable
          onPress={() => router.navigate(NAV.profile.href)}
          radius={24}
          accessibilityLabel="Profil"
          style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}
        >
          <Txt size={16} weight="semibold">
            {initialOf(profileName)}
          </Txt>
        </Focusable>
      </View>

      {favorites.list.length ? (
        <>
          <SectionHeader
            title={favorites.isSuggestion ? 'À la une' : 'Vos favoris'}
            action="Tout voir"
            onAction={() => router.navigate(NAV.favorites.href)}
          />
          <FlatList
            horizontal
            data={favorites.list}
            keyExtractor={c => c.uuid}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
            renderItem={({ item }) => (
              <ChannelCard channel={item} width={280} imageHeight={160} showPlay onPress={() => playChannel(item)} />
            )}
          />
        </>
      ) : null}

      <SectionHeader title="En direct" action={`${filtered.length} chaînes`} />
      <View style={{ paddingHorizontal: 20, marginBottom: 8 }}>
        <CategoryChips value={category} onChange={onCategoryChange} />
      </View>
    </View>
  );

  return (
    <SafeAreaView edges={['top']} style={{ flex: 1, backgroundColor: colors.bg }}>
      <FlatList
        data={filtered}
        keyExtractor={c => c.uuid}
        ListHeaderComponent={header}
        ListEmptyComponent={<EmptyState title="Aucune chaîne dans cette catégorie" hint="Le filtre se base sur le programme en cours." />}
        ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: colors.border, marginHorizontal: 20 }} />}
        renderItem={({ item }) => (
          <View style={{ paddingHorizontal: 16 }}>
            <ChannelListItem channel={item} variant="row" onPress={() => playChannel(item)} />
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 24 }}
      />
    </SafeAreaView>
  );
}

function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, marginTop: 28, marginBottom: 14 }}>
      <Txt size={22} weight="semibold">
        {title}
      </Txt>
      {action ? (
        onAction ? (
          <Focusable onPress={onAction} radius={6} ring={false}>
            <Txt size={13} color={colors.textSecondary}>
              {action}
            </Txt>
          </Focusable>
        ) : (
          <Txt size={13} color={colors.textSecondary}>
            {action}
          </Txt>
        )
      ) : null}
    </View>
  );
}
