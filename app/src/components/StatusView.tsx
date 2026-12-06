// Chargement / erreur / liste vide, commun à tous les écrans
import { ActivityIndicator, View } from 'react-native';
import { UNREACHABLE_HINT } from '@/services/channels';
import { useChannels } from '@/state/ChannelsProvider';
import { colors } from '@/theme';
import { Focusable } from './ui/Focusable';
import { Txt } from './ui/Txt';

// Renvoie un écran d'état si les chaînes ne sont pas prêtes, sinon null
export function useChannelsStatusView() {
  const { loading, error, channels, reload } = useChannels();
  if (loading && !channels.length) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.accent} size="large" />
      </View>
    );
  }
  if (error && !channels.length) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 }}>
        <Txt size={18} weight="semibold" align="center">
          Chaînes indisponibles
        </Txt>
        <Txt color={colors.textSecondary} align="center">
          {error}
        </Txt>
        <Txt size={13} color={colors.textMuted} align="center">
          {UNREACHABLE_HINT}
        </Txt>
        <Focusable
          onPress={() => void reload()}
          hasTVPreferredFocus
          style={{ marginTop: 8, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: colors.accent }}
        >
          <Txt weight="semibold">Réessayer</Txt>
        </Focusable>
      </View>
    );
  }
  return null;
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', padding: 40, gap: 8 }}>
      <Txt size={16} weight="semibold" align="center">
        {title}
      </Txt>
      {hint ? (
        <Txt size={13} color={colors.textMuted} align="center">
          {hint}
        </Txt>
      ) : null}
    </View>
  );
}
