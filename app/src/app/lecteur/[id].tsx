// Lecteur : une mise en page par plateforme (maquettes design/* · Lecteur)
import { useLocalSearchParams } from 'expo-router';
import { EmptyState, useChannelsStatusView } from '@/components/StatusView';
import { useLayoutKind } from '@/hooks/useLayoutKind';
import { usePlayer } from '@/hooks/usePlayer';
import { MobilePlayer } from '@/screens/player/MobilePlayer';
import { TvPlayer } from '@/screens/player/TvPlayer';
import { WebPlayer } from '@/screens/player/WebPlayer';

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const layout = useLayoutKind();
  // Web : commandes toujours visibles ; mobile et TV : masquées après quelques secondes
  const player = usePlayer(id, { autoHideMs: layout === 'web' ? 0 : layout === 'tv' ? 6000 : 4000 });
  const status = useChannelsStatusView();

  if (status) return status;
  if (!player.channel) return <EmptyState title="Chaîne introuvable" hint="Elle n'est peut-être plus disponible sur la Freebox." />;
  if (layout === 'tv') return <TvPlayer player={player} />;
  if (layout === 'web') return <WebPlayer player={player} />;
  return <MobilePlayer player={player} />;
}
