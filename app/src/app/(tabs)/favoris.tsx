import { ChannelGrid } from '@/components/ChannelGrid';
import { ScreenFrame } from '@/components/ScreenFrame';
import { EmptyState, useChannelsStatusView } from '@/components/StatusView';
import { useChannels } from '@/state/ChannelsProvider';
import type { Channel } from '@/services/channel.types';

export default function FavoritesScreen() {
  const status = useChannelsStatusView();
  const { favorites, byUuid } = useChannels();
  const list = favorites.map(byUuid).filter((c): c is Channel => !!c);

  if (status) return status;
  return (
    <ScreenFrame title="Favoris" subtitle={list.length ? `${list.length} chaîne${list.length > 1 ? 's' : ''}` : undefined}>
      {list.length ? (
        <ChannelGrid channels={list} />
      ) : (
        <EmptyState title="Aucun favori pour l'instant" hint="Ajoutez une chaîne avec le cœur ♡ depuis le lecteur." />
      )}
    </ScreenFrame>
  );
}
